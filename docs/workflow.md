# Quy trình làm việc QA

```text
test-explore  →  test-manual  →  test-automation  →  exe-testing
qa/explore/      Drive (Sheets)   tests/e2e/          qa/test-runs/ + qa/bug-reports/
```

| Bước | Skill | Input | Output trong git | Output trên Drive |
|------|-------|-------|------------------|-------------------|
| 1. Khám phá | test-explore | URL / feature | `qa/explore/<feature>.md` | `EXP_<feature>_<YYYYMMDD>` |
| 2. Thiết kế TC | test-manual | feature map, yêu cầu | — (chỉ nháp tạm trong `qa/build/`) | `TC_<feature>_v<version>` (Sheets, bản gốc) |
| 3. Automation | test-automation | TC trên Google Sheets | `src/pages/*`, `tests/e2e/<feature>/*.spec.ts` | `AUTO_<feature>_<YYYYMMDD>` |
| 4. Thực thi | exe-testing | spec / tag / mã TC / env | `qa/test-runs/*.md`, `qa/bug-reports/*.md` | `RUN_<YYYYMMDD>-<env>`, `BUG-*` |

Có thể bắt đầu từ bước bất kỳ nếu input của bước đó đã có. Thiếu input → chạy bước trước.
Folder Drive và cách upload: [google-drive.md](google-drive.md).

## Mã định danh & truy vết
- Test case: `TC_<NNN>` theo template (VD `TC_001`), tăng dần, duy nhất trong 1 feature → gọi đầy đủ `login · TC_001`.
- Priority test case: `High` / `Medium` / `Low` (theo template TEMP-ST03-03).
- Bug: `BUG-<YYYYMMDD>-<NN>` · Test run: `<YYYYMMDD>-<env>.md`.
- Mã TC xuất hiện ở Google Sheets, tiêu đề spec và bug report → truy vết hai chiều.
- Trạng thái automation tự tính khi `npm run tc:coverage`: spec có dòng `// Test case: TC_<feature> ...` và tiêu đề chứa mã TC → `Done`.

## Git
- Branch: `feature/<feature>`, `fix/<mô-tả>`, `docs/<mô-tả>`.
- Commit theo Conventional Commits: `test(login): add TC_005`, `fix(pages): ...`, `docs: ...`.
- Không commit `.env`, `.auth/`, report, snapshot, `qa/build/`. Chỉ commit/push khi được yêu cầu.

## Định nghĩa hoàn thành (DoD)
- [ ] Output đặt đúng thư mục, đúng template của skill
- [ ] `npm run check` pass; test liên quan pass trên Dev (automation)
- [ ] Không chứa secret; mọi file `.md` cho agent ≤ 40 dòng
- [ ] Đã upload lên đúng folder Drive; tóm tắt kết quả + link + vấn đề còn mở cho người dùng
