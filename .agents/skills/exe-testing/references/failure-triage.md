# Phân loại lỗi khi test fail

| Loại | Dấu hiệu | Hành động |
|------|----------|-----------|
| Bug sản phẩm | Tái hiện được bằng tay; UI / dữ liệu sai so với Expected của TC | Viết bug report, `test.fail()` kèm mã BUG |
| Lỗi script | Locator không khớp do UI đổi hợp lệ, strict mode, assertion sai | Sửa Page Object / spec (skill test-automation) |
| Môi trường | Timeout điều hướng, lỗi 5xx, site chậm / bảo trì, phiên hết hạn | Kiểm tra site bằng tay, `npm run auth`, chạy lại |
| Dữ liệu | Dữ liệu bị sửa / xóa, thiếu sản phẩm hoặc coupon mẫu | Chuẩn bị lại dữ liệu, cải thiện bước Arrange |
| Flaky | Lúc pass lúc fail khi `--repeat-each` | Tìm nguyên nhân (race, animation, dữ liệu dùng chung); không thêm sleep |

## Trình tự điều tra
1. Đọc message lỗi và dòng code lỗi trong console.
2. Mở `test-results/<test>/error-context.md`: trang đang ở đâu, phần tử mong đợi có trong ARIA snapshot không?
3. Xem `test-failed-1.png` hoặc video để thấy trạng thái UI.
4. Cần network / console log → `npx playwright show-trace <trace.zip>`.
5. Tái hiện thủ công trên cùng môi trường theo các bước của TC.
6. Kết luận loại lỗi kèm bằng chứng; ghi vào báo cáo test run.

## Dấu hiệu thường gặp trên site này
- Bị chuyển về `/my-account/` hoặc `wp-login.php` → phiên hết hạn → `npm run auth`.
- `strict mode violation` → locator quá rộng, xem
  [locator-strategy](../../test-automation/references/locator-strategy.md).
- Nội dung thông báo WooCommerce (`role="alert"`) có thể đổi khi nâng cấp plugin → so với UI thật trước khi kết luận bug.
- `Missing env variable ...` → chưa tạo `.env` từ `.env.example`.
