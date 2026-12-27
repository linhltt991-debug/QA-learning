# Lệnh thường dùng

## Cài đặt lần đầu
```bash
npm ci
npx playwright install chromium
npm run tc:setup            # tạo .venv (Python 3.9+; chưa có: winget install Python.Python.3.12)
cp .env.example .env        # rồi điền SHOP_MANAGER_PASSWORD
```

## Chạy test
| Lệnh | Mô tả |
|------|-------|
| `npm test` | Toàn bộ test trên env trong `.env` (mặc định Dev) |
| `npm run test:dev` / `npm run test:prod` | Ép chạy trên Dev / Prod (Prod chỉ chạy `@smoke`) |
| `npm run test:smoke` / `npx playwright test --grep @regression` | Chỉ test `@smoke` / `@regression` |
| `npx playwright test tests/e2e/auth` | Chạy một folder hoặc một file |
| `npx playwright test tests/e2e/auth/login.spec.ts -g "TC_001"` | Chạy 1 test case (mã lặp giữa các feature → kèm file spec) |
| `npx playwright test --last-failed` | Chạy lại các test lỗi ở lần trước |
| `npx playwright test <spec> --repeat-each=3 --workers=1` | Kiểm tra flaky |
| `npm run test:headed` / `npm run test:ui` | Xem trình duyệt / chế độ UI |
| `npx playwright test <spec> --debug` | Debug từng bước bằng Inspector |
| `npm run auth` | Tạo lại phiên đăng nhập trong `.auth/` |

## Báo cáo & debug
| Lệnh | Mô tả |
|------|-------|
| `npm run report` | Mở HTML report (`playwright-report/`) |
| `npx playwright show-trace <trace.zip>` | Xem trace của test lỗi (trong `test-results/`) |

## Explore, test case & chất lượng
| Lệnh | Mô tả |
|------|-------|
| `npm run tc:build -- <feature>` | Nháp `qa/build/<feature>.yaml` → `qa/build/TC_<feature>_v<version>.xlsx` |
| `npm run tc:coverage -- <feature> <tên Sheets> <values.json>...` | `get_values` của Sheets + spec → `qa/build/AUTO_<feature>.md` |
| `npm run snapshot -- <path> [--guest]` | ARIA snapshot + screenshot → `qa/explore/snapshots/` |
| `npx playwright codegen https://e-commerce-dev.hoctest.com/` | Ghi thao tác để tham khảo locator |
| `npm run check` | Lint + typecheck + kiểm tra độ dài tài liệu |

`<path>` của snapshot viết không cần `/` đầu (VD `wp-admin/`) vì Git Bash tự đổi `/abc` thành đường dẫn Windows.
