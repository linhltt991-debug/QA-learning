# Đọc kết quả test

Lệnh chạy test: [docs/commands.md](../../../../docs/commands.md).

## Nơi xem kết quả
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
