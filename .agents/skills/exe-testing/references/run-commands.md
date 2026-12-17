# Lệnh chạy test

Danh sách đầy đủ: [docs/commands.md](../../../../docs/commands.md).

| Mục đích | Lệnh |
|----------|------|
| Toàn bộ trên Dev | `npm run test:dev` |
| Smoke trên Pro | `npm run test:prod` |
| Theo folder / file | `npx playwright test tests/e2e/auth` |
| Theo mã TC (kèm file spec vì TC_NNN lặp giữa các feature) | `npx playwright test tests/e2e/auth/login.spec.ts -g "TC_001"` |
| Theo tag | `npx playwright test --grep @regression` |
| Chỉ chạy lại test lỗi lần trước | `npx playwright test --last-failed` |
| Kiểm tra flaky | `npx playwright test <spec> --repeat-each=3 --workers=1` |
| Xem trình duyệt khi chạy | thêm `--headed` |
| Tạo lại phiên đăng nhập | `npm run auth` |

## Đọc kết quả
- Console (reporter `list`): `ok` / `x` / `flaky` kèm vị trí lỗi và đường dẫn artefact.
- HTML report: `npm run report` (thư mục `playwright-report/`).
- Artefact của test lỗi trong `test-results/<tên-test>/`:
  - `error-context.md` — ARIA snapshot của trang lúc lỗi (đọc được bằng text, nên xem đầu tiên)
  - `test-failed-1.png`, `video.webm` — trạng thái UI
  - `trace.zip` — network, console, từng bước: `npx playwright show-trace <file>`

## Lưu ý
- `test:dev` / `test:prod` dùng `cross-env` nên chạy được trên PowerShell, CMD và Git Bash.
- Mỗi env có file phiên riêng `.auth/shop-manager-<env>.json`, tự tạo ở project `setup`.
- `test-results/` bị xóa khi chạy lần sau → lưu bằng chứng cần giữ trước khi chạy lại.
