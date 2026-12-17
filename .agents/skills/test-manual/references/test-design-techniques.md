# Kỹ thuật thiết kế test (áp dụng cho WooCommerce)

| Kỹ thuật | Dùng khi | Ví dụ trên site |
|----------|----------|-----------------|
| Phân vùng tương đương (EP) | Input có nhóm giá trị xử lý giống nhau | Email hợp lệ / sai định dạng / bỏ trống |
| Giá trị biên (BVA) | Có min / max | Số lượng sản phẩm: 0, 1, tồn kho, tồn kho + 1 |
| Bảng quyết định | Nhiều điều kiện kết hợp | Coupon: còn hạn × đạt giá trị tối thiểu × đúng sản phẩm |
| Chuyển trạng thái | Đối tượng có vòng đời | Đơn hàng: Pending → Processing → Completed / Cancelled / Refunded |
| Use case / luồng | Nghiệp vụ nhiều bước | Tìm sản phẩm → thêm giỏ → checkout → Shop Manager xử lý đơn |
| Đoán lỗi | Dựa trên kinh nghiệm | Bấm đặt hàng 2 lần, Back sau thanh toán, ký tự đặc biệt / unicode |
| Phân quyền | Nhiều vai trò | Khách vs Customer vs Shop Manager truy cập `/wp-admin/` |

## Gợi ý độ phủ tối thiểu
- Mỗi trường input: ≥ 1 giá trị hợp lệ, ≥ 1 giá trị không hợp lệ cho mỗi nhóm, các giá trị biên.
- Mỗi luồng chính: 1 happy path `@smoke` + các nhánh lỗi `@regression`.
- Mỗi chức năng quản trị: kiểm cả quyền được phép và không được phép.

## Negative case thường gặp trên e-commerce
- Bỏ trống trường bắt buộc; sai định dạng email, số điện thoại, mã bưu chính
- Số lượng âm, 0, vượt tồn kho; coupon hết hạn, sai, dùng quá số lần
- Phiên hết hạn giữa chừng; mở 2 tab cùng thao tác trên một giỏ hàng
- Người không có quyền truy cập trực tiếp URL quản trị
- Đăng nhập sai: dùng username không tồn tại để tránh khóa tài khoản thật
