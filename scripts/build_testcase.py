"""Công cụ test case theo template ST03-03. Bản gốc của test case là Google Sheets trên Drive.

build:    npm run tc:build -- <feature>
          Input  qa/build/<feature>.yaml (bản nháp tạm)
          Output qa/build/TC_<feature>_v<version>.xlsx -> upload Drive test-manual, rồi xóa nháp
coverage: npm run tc:coverage -- <feature> <tên sheet trên Drive> <values.json> [values.json ...]
          Input  kết quả get_values vùng 'Function <Name>'!D12:F1000 của Google Sheets
          Output qa/build/AUTO_<feature>.md -> upload Drive test-automation
"""
from __future__ import annotations

import json
import math
import re
import sys
from copy import copy
from datetime import datetime
from pathlib import Path

import yaml
from openpyxl import load_workbook
from openpyxl.formatting.formatting import ConditionalFormattingList
from openpyxl.styles import Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / '.claude/skills/test-manual/assets/TEMP-ST03-03_Template_Testcase.xlsx'
BUILD_DIR = ROOT / 'qa/build'
SPEC_DIR = ROOT / 'tests'

TEMPLATE_FN_SHEET = 'Function {Name}'
FIRST_CASE_ROW = 12
LAST_RANGE_ROW = 1000  # Công thức/validation phủ tới dòng này để tester thêm dòng vẫn được đếm
ID_PATTERN = re.compile(r'^TC_\d{3}$')  # Theo template: TC_001, duy nhất trong 1 feature
PRIORITIES = ('High', 'Medium', 'Low')
CHANGE_TYPES = ('A', 'D', 'M')
SCOPE_CHANGE_TYPES = ('Modify', 'Add', 'Delete', 'Hidden')
RESULTS = 'Passed,Failed,Pending,Blocked,NA,Untested'
THIN = Side(style='thin')


class SpecError(Exception):
    pass


# ---------------------------------------------------------------- validate
def text(value) -> str:
    return '' if value is None else str(value).strip()


def validate(data: dict) -> None:
    errors: list[str] = []
    for key in ('cover', 'changes', 'scope', 'functions'):
        if not data.get(key):
            errors.append(f'Thiếu mục bắt buộc "{key}"')
    if errors:
        raise SpecError('\n'.join(errors))

    for field in ('project', 'module', 'creator', 'created', 'purpose', 'environment'):
        if not text(data['cover'].get(field)):
            errors.append(f'cover.{field} đang trống')

    if len(data['changes']) > 13:
        errors.append('Record of change tối đa 13 dòng (template Cover dòng 11–23)')
    for ch in data['changes']:
        if text(ch.get('type')) not in CHANGE_TYPES:
            errors.append(f'changes: type phải là A/D/M, đang là {ch.get("type")!r}')
        if not text(ch.get('version')):
            errors.append('changes: thiếu version')

    if len(data['functions']) > 20:
        errors.append('Tối đa 20 sheet Function (Test report dòng 4–23)')
    seen: set[str] = set()
    for fn in data['functions']:
        sheet = f'Function {text(fn.get("name"))}'
        if not text(fn.get('name')) or len(sheet) > 31 or re.search(r'[\[\]:*?/\\]', sheet):
            errors.append(f'Tên function không hợp lệ (≤ 22 ký tự, không chứa []:*?/\\): {fn.get("name")!r}')
        if not fn.get('cases'):
            errors.append(f'{sheet}: chưa có test case')
        for case in fn.get('cases') or []:
            cid = text(case.get('id'))
            if not ID_PATTERN.match(cid):
                errors.append(f'ID sai định dạng TC_<NNN> (VD TC_001): {cid!r}')
            if cid in seen:
                errors.append(f'ID bị trùng: {cid}')
            seen.add(cid)
            for field in ('category', 'subject', 'steps', 'expected'):
                if not case.get(field):
                    errors.append(f'{cid}: thiếu {field}')
            if case.get('priority') not in PRIORITIES:
                errors.append(f'{cid}: priority phải là High/Medium/Low')

    for obj in (data['scope'].get('objects') or []) + (data['scope'].get('impacts') or []):
        for item in obj.get('items') or []:
            if item.get('change_type') and item['change_type'] not in SCOPE_CHANGE_TYPES:
                errors.append(f'scope "{item.get("name")}": change_type phải thuộc {SCOPE_CHANGE_TYPES}')
    if errors:
        raise SpecError('\n'.join(errors))


def check_no_secret(raw: str) -> None:
    env_file = ROOT / '.env'
    if not env_file.exists():
        return
    for line in env_file.read_text(encoding='utf-8').splitlines():
        if line.startswith('SHOP_MANAGER_PASSWORD='):
            secret = line.split('=', 1)[1].strip().strip('"\'')
            if secret and secret in raw:
                raise SpecError('File YAML chứa mật khẩu thật từ .env — thay bằng "mật khẩu trong .env".')


# ---------------------------------------------------------------- helpers
def copy_style(src, dst) -> None:
    dst._style = copy(src._style)


def unmerge_from(ws, first_row: int) -> None:
    for rng in list(ws.merged_cells.ranges):
        if rng.min_row >= first_row:
            ws.unmerge_cells(str(rng))


def estimate_height(ws, row: int, cols: str, base: float) -> None:
    lines = 1
    for col in cols:
        value = ws[f'{col}{row}'].value
        if not value or str(value).startswith('='):
            continue
        width = ws.column_dimensions[col].width or 10
        per_line = max(int(width * 1.15), 8)
        lines = max(lines, sum(max(1, math.ceil(len(part) / per_line)) for part in str(value).split('\n')))
    ws.row_dimensions[row].height = max(base, lines * 13 + 6)


def numbered(steps) -> str:
    if isinstance(steps, list):
        return '\n'.join(f'{i}. {text(step)}' for i, step in enumerate(steps, 1))
    return text(steps)


def merge_runs(ws, col: str, keys: list, first_row: int) -> None:
    """Gộp ô liên tiếp có cùng key (bỏ qua key rỗng)."""
    start = 0
    for i in range(1, len(keys) + 1):
        if i == len(keys) or keys[i] != keys[start]:
            if keys[start][-1] and i - start > 1:
                ws.merge_cells(f'{col}{first_row + start}:{col}{first_row + i - 1}')
            start = i


# ---------------------------------------------------------------- sheets
def fill_cover(ws, data: dict) -> None:
    cover = data['cover']
    for cell, key in (('C3', 'project'), ('G3', 'creator'), ('C4', 'module'), ('G4', 'created'),
                      ('C5', 'user_story'), ('G5', 'reviewer'), ('G6', 'review_date'),
                      ('C7', 'purpose'), ('C8', 'environment')):
        ws[cell] = text(cover.get(key)) or None
    for row in range(11, 24):
        for col in 'BCDEFG':
            ws[f'{col}{row}'] = None
    for i, ch in enumerate(data['changes']):
        row = 11 + i
        values = (ch.get('date'), ch.get('version'), ch.get('item'), ch.get('type'), ch.get('description'), ch.get('reference'))
        for col, value in zip('BCDEFG', values):
            ws[f'{col}{row}'] = text(value) or None


def fill_toc(ws, data: dict, fn_sheets: list[str]) -> None:
    fns = data['functions']
    entries = [(1, 'Test report', 'Tổng hợp kết quả test theo từng sheet Function'),
               (2, 'Scope test', 'Danh sách view point cần test và phần bị ảnh hưởng')]
    for i, (fn, sheet) in enumerate(zip(fns, fn_sheets), 1):
        no = 3 if len(fns) == 1 else f'3.{i}'
        entries.append((no, sheet, f'Test case của chức năng {text(fn["name"])} — {text(fn.get("screen"))}'))
    entries += [(4, 'Test data', 'Dữ liệu test dùng chung cho các test case'),
                (5, 'Evidences', 'Ảnh chụp minh chứng kết quả test')]
    for i, (no, sheet, desc) in enumerate(entries):
        row = 5 + i
        for col in 'ABC':
            if row > 9:
                copy_style(ws[f'{col}9'], ws[f'{col}{row}'])
        ws[f'A{row}'], ws[f'B{row}'], ws[f'C{row}'] = no, sheet, desc


def fill_report(ws, fn_sheets: list[str]) -> None:
    ws['S3'] = 'Blocked'  # sửa lỗi chính tả "Blockef" của template
    for row in range(4, 24):
        for col in 'BDEFGHIJKLMNOPQRSTU':
            ws[f'{col}{row}'] = None
    for i, sheet in enumerate(fn_sheets):
        r = 4 + i
        for col in 'BDEFGHIJKLMNOPQRSTU':
            copy_style(ws[f'{col}4'], ws[f'{col}{r}'])
        ws[f'B{r}'] = sheet
        ws[f'D{r}'], ws[f'E{r}'], ws[f'F{r}'] = f'=SUM(G{r}:H{r})', f'=D{r}/F{r}', f'=SUM(G{r}:L{r})'
        ws[f'M{r}'], ws[f'N{r}'], ws[f'O{r}'] = f'=SUM(P{r}:Q{r})', f'=M{r}/O{r}', f'=SUM(P{r}:U{r})'
        # Template gốc lệch 1 cột (K..P); đúng phải là J..O của sheet Function.
        for round_cols, src_row in (('GHIJKL', 3), ('PQRSTU', 5)):
            for col, src_col in zip(round_cols, 'JKLMNO'):
                ws[f'{col}{r}'] = f'=INDIRECT("\'"&$B{r}&"\'!${src_col}${src_row}")'


def write_scope_block(ws, objects: list, row: int, styles: dict, numbering_start: int) -> int:
    for o_index, obj in enumerate(objects, numbering_start):
        obj_start = row
        for i_index, item in enumerate(obj.get('items') or [{'name': '', 'points': ['']}], 1):
            item_start = row
            for point in item.get('points') or ['']:
                for col in 'BCDEFGHI':
                    copy_style(styles[col], ws[f'{col}{row}'])
                    if col in 'CDEFGHI':
                        ws[f'{col}{row}'].border = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
                ws[f'F{row}'] = text(point) or None
                ws[f'G{row}'] = item.get('change_type', 'Add')
                ws[f'H{row}'] = item.get('status')
                row += 1
            ws[f'D{item_start}'], ws[f'E{item_start}'] = i_index, text(item.get('name'))
            ws[f'I{item_start}'] = text(item.get('objective')) or None
            for col in 'DEI':
                if row - item_start > 1:
                    ws.merge_cells(f'{col}{item_start}:{col}{row - 1}')
        ws[f'B{obj_start}'], ws[f'C{obj_start}'] = o_index, text(obj.get('name'))
        for col in 'BC':
            if row - obj_start > 1:
                ws.merge_cells(f'{col}{obj_start}:{col}{row - 1}')
    return row


def fill_scope(ws, data: dict) -> None:
    scope = data['scope']
    styles = {col: copy(ws[f'{col}6']) for col in 'BCDEFGHI'}
    overview = {col: copy(ws[f'{col}5']) for col in 'BCDEFGHI'}
    impacts_header = {col: copy(ws[f'{col}38']) for col in 'BCDEFGHI'}
    blank = copy(ws['B90'])
    unmerge_from(ws, 5)
    for row in range(5, 120):
        for col in 'BCDEFGHI':
            ws[f'{col}{row}'] = None
            copy_style(blank, ws[f'{col}{row}'])
        ws.row_dimensions[row].height = 12.75

    for col in 'BCDEFGHI':
        copy_style(overview[col], ws[f'{col}5'])
    ws['B5'], ws['C5'] = 1, 'Overview'
    ws['F5'], ws['I5'] = text(scope.get('overview')), text(scope.get('objective'))
    end = write_scope_block(ws, scope.get('objects') or [], 6, styles, 2)

    header_row = end + 1
    for col in 'BCDEFGHI':
        copy_style(impacts_header[col], ws[f'{col}{header_row}'])
    ws[f'B{header_row}'] = 'Impacts'
    impacts = scope.get('impacts') or [
        {'name': 'Không có', 'items': [{'name': '—', 'change_type': None, 'points': ['Không có phần bị ảnh hưởng']}]}]
    last = write_scope_block(ws, impacts, header_row + 1, styles, 1) - 1

    ws.data_validations.dataValidation = []
    change_dv = DataValidation(type='list', formula1='"Modify,Add,Delete,Hidden"', allow_blank=True)
    status_dv = DataValidation(type='list', formula1='"Passed,Failed,Pending,Blocked,NA"', allow_blank=True)
    change_dv.add(f'G5:G{last}')
    status_dv.add(f'H5:H{last}')
    ws.add_data_validation(change_dv)
    ws.add_data_validation(status_dv)
    for row in range(5, last + 1):
        estimate_height(ws, row, 'CEFI', 12.75)


def fill_function(ws, fn: dict, cover: dict, cf_rules: list) -> None:
    ws['B2'], ws['B3'] = text(fn['name']), text(fn.get('screen')) or None
    ws['B4'], ws['B5'], ws['B6'] = text(cover['creator']), text(cover['created']), text(fn.get('reference')) or None

    rng = lambda col: f'${col}${FIRST_CASE_ROW}:${col}${LAST_RANGE_ROW}'
    for total, src, row in (('I3', 'K', 3), ('I5', 'P', 5)):
        ws[total] = f'=COUNTA({rng("F")})'
        for col in 'JKLMN':
            ws[f'{col}{row}'] = f'=COUNTIF({rng(src)},{col}$2)'
        ws[f'O{row}'] = f'=I{row}-SUM(J{row}:N{row})'
    for col in 'JKLMNO':
        ws[f'{col}6'] = f'={col}5/$I$5'

    style_src = {col: copy(ws[f'{"A" if col == "C" else col}{FIRST_CASE_ROW}']) for col in 'ABCDEFGHIJKLMNOPQRST'}
    blank = copy(ws['F21'])
    unmerge_from(ws, FIRST_CASE_ROW)
    cases = fn['cases']
    last_used = FIRST_CASE_ROW + len(cases) - 1
    for row in range(FIRST_CASE_ROW, max(last_used, 20) + 1):
        for col in 'ABCDEFGHIJKLMNOPQRST':
            cell = ws[f'{col}{row}']
            cell.value = None
            copy_style(style_src[col] if row <= last_used else blank, cell)
            if row <= last_used:
                cell.alignment = Alignment(wrap_text=True, vertical='center',
                                           horizontal=style_src[col].alignment.horizontal)
                cell.border = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
        ws.row_dimensions[row].height = 35.25 if row <= last_used else 14.25

    keys_a, keys_b, keys_c = [], [], []
    for i, case in enumerate(cases):
        row = FIRST_CASE_ROW + i
        a, b, c = text(case.get('category')), text(case.get('sub_category')), text(case.get('sub_sub_category'))
        values = {'A': a, 'B': b, 'C': c, 'D': text(case['subject']), 'E': case['priority'], 'F': case['id'],
                  'G': text(case.get('precondition')), 'H': numbered(case['steps']), 'I': text(case.get('data')),
                  'J': text(case['expected'])}
        for col, value in values.items():
            ws[f'{col}{row}'] = value or None
        keys_a.append((a,))
        keys_b.append((a, b))
        keys_c.append((a, b, c))
        estimate_height(ws, row, 'ABCDGHIJ', 35.25)
    merge_runs(ws, 'A', keys_a, FIRST_CASE_ROW)
    merge_runs(ws, 'B', keys_b, FIRST_CASE_ROW)
    merge_runs(ws, 'C', keys_c, FIRST_CASE_ROW)

    ws.data_validations.dataValidation = []
    priority_dv = DataValidation(type='list', formula1='"High,Medium,Low"', allow_blank=True)
    result_dv = DataValidation(type='list', formula1=f'"{RESULTS}"', allow_blank=True)
    priority_dv.add(f'E{FIRST_CASE_ROW}:E{LAST_RANGE_ROW}')
    result_dv.add(f'K{FIRST_CASE_ROW}:K{LAST_RANGE_ROW}')
    result_dv.add(f'P{FIRST_CASE_ROW}:P{LAST_RANGE_ROW}')
    ws.add_data_validation(priority_dv)
    ws.add_data_validation(result_dv)
    ws.conditional_formatting = ConditionalFormattingList()
    for rule in cf_rules:
        ws.conditional_formatting.add(f'K{FIRST_CASE_ROW}:K{LAST_RANGE_ROW} P{FIRST_CASE_ROW}:P{LAST_RANGE_ROW}', copy(rule))


def fill_test_data(ws, tables: list) -> None:
    styles = {'tc': copy(ws['A3']), 'name': copy(ws['A5']), 'head': copy(ws['A6']), 'cell': copy(ws['A7'])}
    blank = copy(ws['A8'])
    for row in range(3, 9):
        for col in 'ABCDEFG':
            ws[f'{col}{row}'] = None
            copy_style(blank, ws[f'{col}{row}'])
    if not tables:
        copy_style(styles['tc'], ws['A3'])
        ws['A3'] = 'Không có bảng test data riêng — xem cột Test data trong các sheet Function.'
        return
    row = 3
    for table in tables:
        copy_style(styles['tc'], ws[f'A{row}'])
        ws[f'A{row}'] = text(table.get('tc'))
        copy_style(styles['name'], ws[f'A{row + 2}'])
        ws[f'A{row + 2}'] = text(table.get('name'))
        for c, header in enumerate(table.get('columns') or []):
            cell = ws.cell(row=row + 3, column=c + 1, value=text(header))
            copy_style(styles['head'], cell)
        for r, values in enumerate(table.get('rows') or []):
            for c, value in enumerate(values):
                cell = ws.cell(row=row + 4 + r, column=c + 1, value=text(value))
                copy_style(styles['cell'], cell)
        row += 4 + len(table.get('rows') or []) + 2


# ---------------------------------------------------------------- coverage
def automated_ids(feature: str) -> tuple[dict[str, str], dict[str, str]]:
    """Quét các spec có dòng `// Test case: TC_<feature>` (mã TC_NNN chỉ duy nhất trong 1 feature).

    Trả về {mã TC: đường dẫn spec} và {mã TC: tag khai báo trong spec}.
    """
    found: dict[str, str] = {}
    tags: dict[str, str] = {}
    link = re.compile(rf'//\s*Test case:\s*TC_{re.escape(feature)}(?![\w-])')
    # Tiêu đề kết thúc ở đúng loại nháy đã mở, nên được chứa loại nháy khác (VD 'TC_008 Ảnh trong "New in store"').
    pattern = re.compile(r"""test\(\s*(?P<q>['"`])(?P<id>TC_\d{3})\b(?:(?!(?P=q)).)*(?P=q)\s*(?:,\s*\{\s*tag:\s*['"](?P<tag>@[\w-]+)['"])?""")
    for spec in sorted(SPEC_DIR.rglob('*.spec.ts')):
        content = spec.read_text(encoding='utf-8')
        if not link.search(content):
            continue
        for match in pattern.finditer(content):
            found.setdefault(match['id'], spec.relative_to(ROOT).as_posix())
            if match['tag']:
                tags.setdefault(match['id'], match['tag'])
    return found, tags


def read_sheet_cases(paths: list[str]) -> list[dict]:
    """Đọc kết quả get_values vùng 'Function <Name>'!D12:F1000 → [{id, subject, priority}]."""
    cases: list[dict] = []
    for raw_path in paths:
        path = Path(raw_path)
        if not path.exists():
            raise SpecError(f'Không tìm thấy {raw_path}')
        data = json.loads(path.read_text(encoding='utf-8'))
        data = data.get('content', data)
        if not re.search(r'!\$?D\$?12:\$?F', str(data.get('range', ''))):
            raise SpecError(f"{raw_path}: phải là kết quả get_values vùng 'Function <Name>'!D12:F1000")
        for row in data.get('values') or []:
            row = (row + ['', '', ''])[:3]
            if ID_PATTERN.match(text(row[2])):
                cases.append({'id': text(row[2]), 'subject': text(row[0]), 'priority': text(row[1])})
    if not cases:
        raise SpecError('Không đọc được test case nào từ file values.json')
    return cases


def build_coverage(feature: str, source_title: str, cases: list[dict]) -> str:
    in_specs, spec_tags = automated_ids(feature)
    rows, done = [], 0
    for case in cases:
        if case['id'] in in_specs:
            done += 1
            status, spec, tag = 'Done', f'`{in_specs[case["id"]]}`', spec_tags.get(case['id'], '—')
        else:
            status, spec, tag = 'Chưa automation', '—', '—'
        rows.append(f'| {case["id"]} | {case["subject"]} | {case["priority"]} | {status} | {tag} | {spec} |')

    orphans = sorted(i for i in in_specs if i not in {c['id'] for c in cases})
    pct = round(done * 100 / len(cases))
    lines = [
        f'# Automation coverage — {feature}',
        '',
        f'- Nguồn: Google Sheets `{source_title}` (Drive test-manual) · Sinh lúc: {datetime.now():%Y-%m-%d %H:%M}',
        f'- Tổng: {len(cases)} TC · Đã automation: {done} ({pct}%) · Chưa automation: {len(cases) - done}',
        '',
        '| TC ID | Test subject | Priority | Trạng thái | Tag | Spec |',
        '|-------|--------------|----------|------------|-----|------|',
        *rows,
    ]
    if orphans:
        warning = f'Spec tham chiếu TC không có trong Google Sheets: {", ".join(orphans)}'
        lines += ['', '## Cảnh báo', f'- {warning}']
        print(f'⚠ {warning}')
    return '\n'.join(lines) + '\n'


# ---------------------------------------------------------------- main
def cmd_build(feature: str) -> None:
    source = BUILD_DIR / f'{feature}.yaml'
    if not source.exists():
        raise SpecError(f'Không tìm thấy bản nháp {source.relative_to(ROOT).as_posix()}')
    raw = source.read_text(encoding='utf-8')
    check_no_secret(raw)
    data = yaml.safe_load(raw) or {}
    validate(data)
    version = text(data['changes'][-1]['version'])

    wb = load_workbook(TEMPLATE)
    template_fn = wb[TEMPLATE_FN_SHEET]
    cf_rules = [rule for cf in template_fn.conditional_formatting for rule in cf.rules]
    fn_sheets_ws = [template_fn] + [wb.copy_worksheet(template_fn) for _ in data['functions'][1:]]
    fn_sheets = []
    for ws, fn in zip(fn_sheets_ws, data['functions']):
        ws.title = f'Function {text(fn["name"])}'
        fn_sheets.append(ws.title)
        fill_function(ws, fn, data['cover'], cf_rules)

    fill_cover(wb['Cover'], data)
    fill_toc(wb['Table of content'], data, fn_sheets)
    fill_report(wb['Test report'], fn_sheets)
    fill_scope(wb['Scope test'], data)
    fill_test_data(wb['Test data'], data.get('test_data') or [])

    order = ['Cover', 'Table of content', 'Test report', 'Scope test', *fn_sheets, 'Test data', 'Evidences']
    wb._sheets = [wb[name] for name in order]
    wb.active = 0

    xlsx = BUILD_DIR / f'TC_{feature}_v{version}.xlsx'
    wb.save(xlsx)
    total = sum(len(fn['cases']) for fn in data['functions'])
    print(f'✓ {total} test case, {len(fn_sheets)} sheet Function')
    print(f'Excel: {xlsx.relative_to(ROOT).as_posix()}  → upload Drive test-manual, sau đó xóa bản nháp')


def cmd_coverage(feature: str, source_title: str, value_files: list[str]) -> None:
    BUILD_DIR.mkdir(parents=True, exist_ok=True)
    coverage = BUILD_DIR / f'AUTO_{feature}.md'
    coverage.write_text(build_coverage(feature, source_title, read_sheet_cases(value_files)), encoding='utf-8')
    print(f'Coverage: {coverage.relative_to(ROOT).as_posix()}  → upload Drive test-automation')


USAGE = ('Dùng: npm run tc:build -- <feature>\n'
         '      npm run tc:coverage -- <feature> <tên sheet trên Drive> <values.json> [values.json ...]')


def main() -> None:
    args = sys.argv[1:]
    if len(args) == 2 and args[0] == 'build':
        cmd_build(args[1].removesuffix('.yaml'))
    elif len(args) >= 4 and args[0] == 'coverage':
        cmd_coverage(args[1], args[2], args[3:])
    else:
        raise SpecError(USAGE)


if __name__ == '__main__':
    try:
        main()
    except SpecError as error:
        print(f'✗ {error}', file=sys.stderr)
        sys.exit(1)
