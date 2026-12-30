# Feature map: My account

- URL: `/my-account/` và các trang con · Env: Dev · Ngày: 2026-12-30 · Vai trò: Khách, Shop Manager (`linhltt991`)
- Mục đích: người dùng đã đăng nhập xem đơn hàng, file tải về, quản lý địa chỉ, thông tin cá nhân và mật khẩu.
- Ngoài phạm vi: đăng nhập, đăng xuất, Remember me (xem [login.md](login.md)). Register chỉ kiểm tra đầu vào, không tạo tài khoản.

## Các trang
| Menu | Đường dẫn | Tiêu đề (h1) | Trạng thái quan sát |
|------|-----------|--------------|---------------------|
| Dashboard | `/my-account/` | My account | "Hello `<display name>`" + 3 link tới Orders, Addresses, Account details |
| Orders | `/my-account/orders/` | Orders | Rỗng: `No order has been made yet.` + link "Browse products" (về trang chủ); có thông báo mời xác nhận email. Có đơn: bảng Order, Date, Status, Total, Actions |
| Downloads | `/my-account/downloads/` | Downloads | Rỗng: `No downloads available yet.` + link "Browse products" |
| Addresses | `/my-account/edit-address/` | Addresses | Billing và Shipping; chưa có thì ghi `You have not set up this type of address yet.` |
| Payment methods | `/my-account/payment-methods/` | Payment methods | Rỗng: `No saved methods found.` + link "Add payment method" |
| Account details | `/my-account/edit-account/` | Account details | Form tên, email, đổi mật khẩu |

Mục đang mở trong menu có `aria-current`.

## Thành phần chính
| Thành phần | Role | Locator đề xuất | Ghi chú |
|------------|------|-----------------|---------|
| Menu tài khoản | navigation | `getByRole('navigation', { name: 'Account pages' })` | Lấy link con bằng `getByRole('link', { name: '<Menu>', exact: true })` |
| Tiêu đề trang | heading | `getByRole('heading', { name: '<h1>', level: 1 })` | |
| Trạng thái rỗng | status | `getByRole('status').filter({ hasText: '<nội dung>' })` | Orders có 2 status nên cần filter |
| Dòng đơn hàng | row | `getByRole('row').filter({ hasText: '#<id>' })` | VD `$11.00 for 1 item`, đơn mới nhất ở trên |
| Xem đơn | link | `getByRole('link', { name: 'View order <id>', exact: true })` | Mã đơn cũng là link, tên "View order number `<id>`" → bắt buộc `exact` |
| Thanh toán / hủy đơn | link | `getByRole('link', { name: 'Pay for order <id>' })`, `'Cancel order <id>'` | Thấy ở đơn Pending payment; không còn khi đã Cancelled |
| Thông báo lưu thành công, lỗi | alert | `getByRole('alert')` | Nhiều lỗi nằm chung trong 1 danh sách |
| Thêm / sửa địa chỉ | link | `getByRole('link', { name: 'Add Billing address' })` | Đã có địa chỉ thì đổi thành "Edit Billing address"; tương tự với Shipping |
| Form địa chỉ: ô nhập | textbox | `getByRole('textbox', { name: 'First name' })`... | Last name, Street address, Town / City, ZIP Code, Phone (optional), Email address (chỉ Billing) |
| Country / Region, State | combobox | `getByRole('combobox', { name: 'Country / Region' })` | Dạng select2; đã thử chọn được bằng `selectOption` trên `#billing_country`, `#billing_state` |
| Lưu địa chỉ | button | `getByRole('button', { name: 'Save address' })` | Form có `novalidate`, server kiểm tra |
| Thông tin cá nhân | textbox | `getByRole('textbox', { name: 'First name' })`, `Last name`, `Display name`, `Email address` | Bắt buộc cả 4 |
| Đổi mật khẩu | textbox | `getByRole('textbox', { name: /^Current password/ })`, `/^New password/`, `Confirm new password` | Không bắt buộc; mỗi ô có nút "Show password" |
| Lưu thông tin | button | `getByRole('button', { name: 'Save changes' })` | Bị khóa khi mật khẩu mới quá yếu |
| Register | textbox / button | `getByRole('textbox', { name: 'Email address' })`, `getByRole('button', { name: 'Register' })` | Chỉ có khi là khách, chỉ hỏi email; khoanh vùng `form.woocommerce-form-register` |

## Luồng chính
1. Bấm từng mục menu → đúng đường dẫn và tiêu đề ở bảng trên. 3 link trong Dashboard cũng tới đúng trang.
2. Thêm Billing address (US, CA) → về trang Addresses, `Address changed successfully.`, địa chỉ hiện đúng, link đổi thành "Edit Billing address". Mở lại form thấy dữ liệu đã lưu.
3. Thêm Shipping address (Vietnam) → như trên, không cần State và Postcode.
4. Sửa địa chỉ đã có → hiện giá trị mới. Billing và Shipping độc lập nhau.
5. Sửa First name, Last name, Display name → ở lại Account details, `Account details changed successfully.`; Dashboard chào theo Display name mới.
6. Có đơn Pending payment → trang Orders hiện đơn với 3 nút Pay, View, Cancel.
7. Bấm View → `/my-account/view-order/<id>/`, tiêu đề `Order #<id>`, câu `Order #<id> was placed on <ngày> and is currently Pending payment.`, bảng sản phẩm, Subtotal, Total, nút Pay và Cancel, Billing address (`N/A` khi trống).
8. Bấm Pay → `/checkout/order-pay/<id>/`, tiêu đề "Pay for order", có PayPal, Direct bank transfer, Cash on delivery (chưa thanh toán thử).
9. Bấm Cancel → không hỏi xác nhận, về Dashboard, `Your order was cancelled.`; trong Orders đơn chuyển thành Cancelled, chỉ còn nút View.

## Luồng lỗi / giá trị biên
| Tình huống | Thao tác | Kết quả quan sát (nguyên văn thông báo) |
|------------|----------|------------------------------------------|
| Khách mở trang con | Orders, Downloads, Addresses, Payment methods, Account details, `view-order/<id>` (đơn có thật) | Giữ nguyên URL, hiện form Login, không có menu tài khoản |
| Xem đơn của người khác | `/my-account/view-order/1300/` (đơn có thật) | `Invalid order.`, không có chi tiết đơn; tiêu đề trang vẫn là `Order #1300` |
| Xem đơn không tồn tại | `/my-account/view-order/1/`, `999999`, `abc` | `Invalid order.` + link "My account"; tiêu đề là `My account` |
| Trang con không tồn tại | `/my-account/khong-ton-tai/` | 404, `Oops! That page can’t be found.` |
| Thêm phương thức thanh toán | Bấm "Add payment method" | `New payment methods can only be added during checkout. Please contact us if you require assistance.` |
| Billing bỏ trống hết (chưa chọn nước) | Save address | 8 lỗi `<Trường> is a required field.`: First name, Last name, Country / Region, Street address, Town / City, State, ZIP Code, Email address |
| Shipping bỏ trống hết | Save address | 7 lỗi như trên, không có Email address |
| ZIP sai (US, `abc`) | Save address | `Please enter a valid postcode / ZIP.` |
| Phone sai (`abc`) | Save address | `Phone is not a valid phone number.` |
| Email sai ở Billing (`abc`) | Save address | `Email address is not a valid email address.` Dữ liệu đã nhập được giữ lại |
| First name chứa thẻ HTML | `<b>qa</b>` | Lưu được, thẻ bị loại bỏ, chỉ hiện `qa` |
| Account details bỏ trống hết | Save changes | 4 lỗi: First name, Last name, Display name, Email address `is a required field.` |
| Email sai ở Account details (`abc`) | Save changes | Không submit; trình duyệt báo thiếu `@` |
| Display name là email | `qa_x@example.com` | `Display name cannot be changed to email address due to privacy concern.` Giữ tên cũ |
| Display name chỉ có khoảng trắng | Save changes | Báo `Account details changed successfully.`, tên hiển thị tự đổi về username |
| Chỉ nhập mật khẩu mới | New + Confirm | `Please enter your current password.` |
| Chỉ nhập mật khẩu hiện tại | Current | `Please fill out all password fields.` |
| Mật khẩu xác nhận không khớp | New khác Confirm | `New passwords do not match.` |
| Sai mật khẩu hiện tại | Điền đủ 3 ô | `Your current password is incorrect.` |
| Mật khẩu mới yếu | `abc`, `abcd1234` | `Very weak - Please enter a stronger password.` kèm gợi ý; nút Save changes bị khóa. `qa_New#12345xyz` → `Strong` |
| Register bỏ trống hoặc `abc` | Bấm Register | Không submit, trình duyệt chặn |
| Register `qa@x` | Bấm Register | `Error: Please provide a valid email address.` |
| Register email đã có | Bấm Register | `Error: An account is already registered with <email> Please log in or use a different email address.` |

## Dữ liệu & quy tắc nghiệp vụ
- Trường địa chỉ đổi theo nước. US: State và ZIP Code bắt buộc. VN: không có State, "Postcode / ZIP" không bắt buộc. GB: "County" không bắt buộc, "Postcode" bắt buộc.
- Có 250 nước để chọn; tài khoản mới chưa chọn sẵn nước nào.
- Lưu địa chỉ không làm thay đổi First name, Last name trong Account details.
- Tạo đơn test: `/wp-admin/admin.php?page=wc-orders&action=new`, chọn customer `linhltt991`, trạng thái mặc định Pending payment. Dọn: "Move to Trash"; đơn trong Trash không hiện ở Orders.
- Khách hủy đơn → hệ thống gửi email "Cancelled order" (thấy trong Order notes). Test tự động cần tính đến việc này.
- Viewport 375px: Dashboard, Orders, chi tiết đơn, form Billing, Account details không tràn ngang.
- Không xóa trắng được địa chỉ và First/Last name từ trang này. Dọn dữ liệu test qua `/wp-admin/profile.php` (đã thử, trả lại được đúng giá trị gốc).

## Rủi ro & ưu tiên test
- Cao — phân quyền: khách không xem được trang con; không xem được đơn của người khác.
- Trung bình — nút Cancel hủy đơn ngay, không hỏi lại; người dùng dễ bấm nhầm.
- Thấp — tiêu đề trang cho biết mã đơn nào có thật (`Order #1300` so với `My account`).
- Cao — lưu địa chỉ sai sẽ ảnh hưởng checkout.
- Cao — đổi mật khẩu: các trường hợp phải bị từ chối.
- Trung bình — trường bắt buộc đổi theo nước, dễ sót lỗi.
- Trung bình — test dùng chung `linhltt991`: đổi Display name sẽ làm hỏng test login đang kiểm tra "Hello linhltt991" (TC_005, TC_007, TC_008) nếu chạy cùng lúc.
- Trung bình — Register cho biết email nào đã có tài khoản, có thể bị lợi dụng để dò.
- Thấp — Display name chỉ có khoảng trắng vẫn báo lưu thành công dù là trường bắt buộc.

## Giả định / Câu hỏi mở
- Chưa thấy phân trang Orders, đơn ở trạng thái Processing / Completed, nút Order again và Downloads có file. Chưa thanh toán thử.
- Hủy đơn không cần xác nhận: có đúng yêu cầu không?
- Chưa đổi mật khẩu và email thành công (tài khoản dùng chung). Cần tài khoản test riêng.
- Chưa bấm "Confirm email address" và chưa đăng ký thành công (tránh gửi email thật, tạo tài khoản không dọn được).
- Display name chỉ có khoảng trắng: là hành vi mong muốn hay lỗi?
- Chưa kiểm tra với vai trò Customer và ngoài Chromium.
