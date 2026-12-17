# Feature map: Đăng nhập tại /my-account/

- URL: `/my-account/` · Env: Dev · Ngày: 2026-12-17 · Vai trò: Khách → Shop Manager
- Mục đích: khách đăng nhập bằng username/email + mật khẩu; cùng trang có form Register.

## Thành phần chính
| Thành phần | Role | Locator đề xuất | Ghi chú |
|------------|------|-----------------|---------|
| Form Login | form | `locator('form.woocommerce-form-login')` | Dùng để khoanh vùng, trang có thêm form Register |
| Username or email address | textbox | `getByRole('textbox', { name: 'Username or email address' })` | Name thực tế: "... Required" |
| Password | textbox | `getByRole('textbox', { name: 'Password' })` | Kèm nút "Show password" |
| Remember me | checkbox | `getByRole('checkbox', { name: 'Remember me' })` | Mặc định không chọn |
| Log in | button | `getByRole('button', { name: 'Log in' })` | |
| Lost your password? | link | `getByRole('link', { name: 'Lost your password?' })` | Ngoài phạm vi lần này |
| Thông báo lỗi | alert | `getByRole('alert')` | Mỗi lần submit lỗi hiện đúng 1 alert |
| Menu tài khoản | navigation | `getByRole('navigation', { name: 'Account pages' })` | Chỉ có khi đã đăng nhập, chứa link "Log out" |

## Luồng chính
1. Mở `/my-account/` khi chưa đăng nhập → thấy form Login và Register.
2. Nhập username `linhltt991` + mật khẩu đúng, bấm **Log in** → hiện menu "Account pages" có link **Log out**.

## Luồng lỗi / giá trị biên
| Tình huống | Thao tác | Kết quả quan sát (nguyên văn) |
|------------|----------|-------------------------------|
| Bỏ trống cả hai | Bấm Log in | `Error: Username is required.` |
| Bỏ trống Password | Nhập username, bấm Log in | `Error: The password field is empty.` |
| Username chưa đăng ký | Nhập `qa_not_exist_123` / `x` | `Error: The username qa_not_exist_123 is not registered on this site. If you are unsure of your username, try your email address instead.` |

## Rủi ro & ưu tiên test
- Cao — đăng nhập là cửa vào mọi luồng quản trị của Shop Manager.
- Trung bình — form có `novalidate`, mọi kiểm tra đầu vào do server xử lý.

## Giả định / Câu hỏi mở
- Chưa kiểm tra: sai mật khẩu với user thật (tránh khóa tài khoản), đăng nhập bằng email, khóa sau nhiều lần sai.
