# Mẫu bug report — `qa/bug-reports/BUG-<YYYYMMDD>-<NN>.md`

````markdown
# BUG-<YYYYMMDD>-<NN>: <Tóm tắt: hành động + kết quả sai>

| Trường | Giá trị |
|--------|---------|
| Môi trường | Dev / Prod — <URL trang lỗi> |
| Trình duyệt | Chromium (Playwright <version>) |
| Vai trò | Khách / Shop Manager (`linhltt991`) |
| Severity | Critical / Major / Minor / Trivial |
| Priority | P1 / P2 / P3 |
| Test case | `<feature>` · TC_<NNN> · spec `tests/e2e/<...>.spec.ts` |
| Trạng thái | New |

## Các bước tái hiện
1. <bước>

## Kết quả thực tế
<mô tả + nguyên văn thông báo lỗi>

## Kết quả mong đợi
<theo test case / yêu cầu>

## Bằng chứng
- Ảnh / trace: `qa/bug-reports/assets/<BUG-ID>-<n>.png`
- Tỉ lệ tái hiện: <x / y lần>

## Ghi chú
<workaround, phạm vi ảnh hưởng, nghi ngờ nguyên nhân>
````

## Hướng dẫn Severity
- **Critical**: không mua hàng / không đăng nhập được / mất dữ liệu
- **Major**: chức năng chính sai, có cách làm khác
- **Minor**: chức năng phụ sai, hiển thị sai · **Trivial**: chính tả, căn lề
