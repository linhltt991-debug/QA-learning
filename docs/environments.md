# Môi trường & cấu hình

| Env | URL | `TEST_ENV` | Được phép |
|-----|-----|------------|-----------|
| Dev | https://e-commerce-dev.hoctest.com/ | `dev` (mặc định) | Mọi test, kể cả tạo/sửa/xóa dữ liệu test |
| Prod | https://e-commerce.hoctest.com/ | `prod` | Chỉ test `@smoke` read-only (config tự lọc) |

## Nền tảng
- WordPress + WooCommerce. Storefront: `/`, `/shop/`, `/product/<slug>/`, `/cart/`, `/checkout/`, `/my-account/`.
- `/checkout/` tự chuyển về `/cart/` khi giỏ hàng trống.
- Quản trị: `/wp-admin/` — Shop Manager thấy menu WooCommerce, Products, Payments, Analytics, Marketing...

## Tài khoản
| Username | Quyền | Mật khẩu |
|----------|-------|----------|
| `linhltt991` | Shop Manager | biến `SHOP_MANAGER_PASSWORD` trong `.env` |

## Biến môi trường (`.env`, copy từ `.env.example`)
| Biến | Ý nghĩa |
|------|---------|
| `TEST_ENV` | `dev` hoặc `prod` |
| `BASE_URL_DEV` / `BASE_URL_PROD` | URL gốc, không có `/` cuối (thiếu thì dùng URL mặc định ở trên) |
| `SHOP_MANAGER_USERNAME` / `SHOP_MANAGER_PASSWORD` | Tài khoản Shop Manager |

Code chỉ đọc biến qua `env` trong `src/utils/env.ts`, không gọi `process.env` rải rác.

## Phiên đăng nhập
- `tests/auth.setup.ts` đăng nhập 1 lần, lưu `.auth/shop-manager-<env>.json` (gitignore).
- Project `chromium` dùng lại phiên này; spec cần trạng thái khách dùng `test.use(guestState)`.
- Phiên hết hạn hoặc đổi mật khẩu: chạy `npm run auth` để tạo lại.

## Lưu ý an toàn
- Test đăng nhập sai: dùng username không tồn tại (`unregisteredUsername()`), tránh khóa tài khoản thật.
- Trên Prod: không đặt hàng, không đổi cài đặt cửa hàng, không sửa sản phẩm/đơn hàng.
