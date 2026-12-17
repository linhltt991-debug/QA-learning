/** Dữ liệu test không nhạy cảm. Secret (mật khẩu) luôn đọc từ `env`, không đặt ở đây. */

/** Tạo username chắc chắn chưa tồn tại — tránh khóa tài khoản thật khi test đăng nhập sai. */
export function unregisteredUsername(): string {
  return `qa_not_exist_${Date.now()}`;
}
