# Checklist khám phá

## Bản đồ site (điểm bắt đầu, đã xác minh trên Dev)
| Khu vực | Đường dẫn | Nên chú ý |
|---------|-----------|-----------|
| Trang chủ, tìm kiếm | `/` | Ô tìm sản phẩm ở header |
| Danh sách sản phẩm | `/shop/` | Lọc, sắp xếp, phân trang |
| Chi tiết sản phẩm | `/product/<slug>/` | Biến thể, số lượng, Add to cart |
| Giỏ hàng / Thanh toán | `/cart/`, `/checkout/` | Coupon, phí ship, thuế; checkout trống → về cart |
| Tài khoản | `/my-account/` | Login, Register, đơn hàng, địa chỉ |
| Quản trị | `/wp-admin/` | WooCommerce (Orders, Customers...), Products, Analytics, Marketing |

## Với mỗi màn hình, ghi lại
- [ ] Mục đích và ai dùng (khách / customer / Shop Manager)
- [ ] Thành phần UI: field, nút, link, bảng, thông báo — kèm role và accessible name
- [ ] Trường bắt buộc, định dạng, giới hạn độ dài, giá trị mặc định
- [ ] Luồng chính (happy path) từng bước và kết quả
- [ ] Luồng lỗi: bỏ trống, sai định dạng, giá trị biên, không có quyền
- [ ] Trạng thái: rỗng, có dữ liệu, đang tải, lỗi
- [ ] Ảnh hưởng sang màn khác (VD: đặt hàng → xuất hiện trong WooCommerce > Orders)
- [ ] Nguyên văn thông báo (để dùng trong assertion)

## Heuristic SFDIPOT
- **Structure** thành phần trang · **Function** chức năng · **Data** dữ liệu vào/ra
- **Interfaces** email, thanh toán, API · **Platform** trình duyệt, kích thước màn hình
- **Operations** cách người dùng thật sử dụng · **Time** hết phiên, coupon hết hạn, thứ tự thao tác

## Kết thúc phiên explore khi
- Đã liệt kê đủ luồng chính và luồng lỗi, có locator cho mọi control quan trọng.
- Mọi điểm chưa rõ đã nằm trong mục "Giả định / Câu hỏi mở".
