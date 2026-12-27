# Feature map: Đăng nhập

- URL: `/my-account/` · Env: Dev · Ngày: 2026-12-27 · Vai trò: Khách → Shop Manager
- Mục đích: đăng nhập bằng username hoặc email + mật khẩu để vào trang tài khoản.
- Trong phạm vi: đăng nhập, ghi nhớ phiên, chuyển hướng, đăng xuất. Chỉ xem lướt: quên mật khẩu. Ngoài phạm vi: Register, trang đăng nhập quản trị `/wp-login.php`.

## Thành phần chính
| Thành phần | Role | Locator đề xuất | Ghi chú |
|------------|------|-----------------|---------|
| Form Login | (không có role) | `locator('form.woocommerce-form-login')` | Khoanh vùng vì trang có cả form Register; form có `novalidate` |
| Username or email address | textbox | `getByRole('textbox', { name: 'Username or email address' })` | Bắt buộc; name thực tế "... Required"; không có `maxlength` |
| Password | textbox | `getByRole('textbox', { name: 'Password' })` | Bắt buộc; name thực tế "Password Required"; không có `maxlength` |
| Show / Hide password | button | `getByRole('button', { name: 'Show password' })` | Bấm → `type=text`, name đổi thành "Hide password"; bấm lại → `type=password` |
| Remember me | checkbox | Bấm: `getByText('Remember me')` · Kiểm tra: `getByRole('checkbox', { name: 'Remember me' })` | Mặc định không chọn. Input bị theme ẩn (0×0, opacity 0) nên `.check()` trực tiếp bị timeout |
| Log in | button | `getByRole('button', { name: 'Log in' })` | Nhấn Enter ở ô Password cũng submit |
| Lost your password? | link | `getByRole('link', { name: 'Lost your password?' })` | → `/my-account/lost-password/` |
| Thông báo lỗi | alert | `getByRole('alert')` | Mỗi lần submit lỗi hiện đúng 1 alert |
| Menu tài khoản | navigation | `getByRole('navigation', { name: 'Account pages' })` | Chỉ có khi đã đăng nhập, chứa link "Log out" |

Các locator trong form cần đặt trong phạm vi Form Login. Thứ tự Tab từ Password: Show password → Remember me → Log in.

## Luồng chính
1. Header: bấm icon "Your account" khi là khách → `/my-account/`, thấy form Login và Register.
2. Nhập username + mật khẩu đúng, bấm **Log in** → ở lại `/my-account/`, hiện "Hello linhltt991" và menu "Account pages" có **Log out**.
3. Đăng nhập bằng email của tài khoản → thành công như bước 2.
4. Khách mở `/my-account/orders/` → hiện form Login tại chính URL đó; đăng nhập xong vào thẳng trang Orders.
5. Bấm **Log out** ở menu tài khoản → về `/my-account/` dạng khách, cookie đăng nhập bị xóa. Bấm Back không còn thấy trang đã đăng nhập; mở `/wp-admin/` bị yêu cầu đăng nhập lại.

## Luồng lỗi / giá trị biên
| Tình huống | Thao tác | Kết quả quan sát (nguyên văn thông báo) |
|------------|----------|------------------------------------------|
| Bỏ trống cả hai | Bấm Log in | `Error: Username is required.` |
| Bỏ trống Username (hoặc chỉ có khoảng trắng) | Nhập Password bất kỳ | `Error: Username is required.` |
| Bỏ trống Password | Nhập username chưa đăng ký | `Error: The password field is empty.` |
| Username chưa đăng ký | `qa_not_exist_<số>` / `x` | `Error: The username qa_not_exist_<số> is not registered on this site. If you are unsure of your username, try your email address instead.` Username được giữ lại, Password bị xóa |
| Email chưa đăng ký | `qa_not_exist_<số>@example.com` / `x` | `Unknown email address. Check again or try your username.` (không có tiền tố "Error:") |
| Username chứa thẻ HTML | `<img src=x onerror=alert(1)>` / `x` | `Error: The username field is empty.` Script không chạy |
| Username viết hoa toàn bộ | Mật khẩu đúng | Đăng nhập thành công (không phân biệt hoa thường) |
| Username có khoảng trắng đầu/cuối | Mật khẩu đúng | Đăng nhập thành công (tự cắt khoảng trắng) |
| Đăng xuất bằng URL thiếu nonce | Mở `/my-account/customer-logout/` | `Are you sure you want to log out? Confirm and log out`; vẫn đang đăng nhập |
| Quên mật khẩu, bỏ trống | Bấm Reset password | Không submit; trình duyệt báo `Please fill out this field.` |
| Quên mật khẩu, username chưa đăng ký | Bấm Reset password | `Invalid username or email.` |

## Dữ liệu & quy tắc nghiệp vụ
- Không chọn Remember me: cookie đăng nhập là cookie phiên. Có chọn: hết hạn sau khoảng 14,5 ngày.
- Cookie đăng nhập có `HttpOnly`, `Secure`, `SameSite=Lax`.
- Form Login có `novalidate`: mọi kiểm tra đầu vào do server xử lý.
- Viewport 375px: không tràn ngang, nút Log in vẫn hiển thị.

## Rủi ro & ưu tiên test
- Cao — đăng nhập là cửa vào mọi luồng tài khoản và quản trị; lỗi sẽ chặn toàn bộ.
- Cao — phiên sau đăng xuất: phải mất quyền vào `/wp-admin/`.
- Trung bình — thông báo lỗi cho biết username/email có tồn tại hay không, có thể bị lợi dụng để dò tài khoản. Cần xác nhận có chấp nhận không.
- Trung bình — chuyển hướng sau đăng nhập (vào đúng trang ban đầu).

## Giả định / Câu hỏi mở
- Chưa thử sai mật khẩu với username có thật, và khóa sau nhiều lần sai (tránh khóa tài khoản dùng chung). Cần một tài khoản test riêng.
- Chưa thử với vai trò Customer: mới có tài khoản Shop Manager. Customer có bị chặn khỏi `/wp-admin/` không?
- Chưa kiểm tra email đặt lại mật khẩu (không gửi email thật trong phiên này).
- Chưa kiểm tra ngoài Chromium, và chưa kiểm tra phiên thực sự hết hạn theo thời gian.
