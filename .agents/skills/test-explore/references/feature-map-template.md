# Mẫu feature map — `qa/explore/<feature>.md`

Copy khối dưới, thay các phần `<...>`. Ví dụ đã điền: [qa/explore/login.md](../../../../qa/explore/login.md).

````markdown
# Feature map: <Tên feature>

- URL: `<path>` · Env: Dev · Ngày: <YYYY-MM-DD> · Vai trò: <Khách / Shop Manager>
- Mục đích: <1–2 câu>

## Thành phần chính
| Thành phần | Role | Locator đề xuất | Ghi chú |
|------------|------|-----------------|---------|
| <Tên> | <textbox/button/link...> | `getByRole('<role>', { name: '<name>' })` | <bắt buộc, mặc định...> |

## Luồng chính
1. <thao tác> → <kết quả quan sát>

## Luồng lỗi / giá trị biên
| Tình huống | Thao tác | Kết quả quan sát (nguyên văn thông báo) |
|------------|----------|------------------------------------------|

## Dữ liệu & quy tắc nghiệp vụ
- <ràng buộc, định dạng, giá trị mặc định>

## Rủi ro & ưu tiên test
- <Cao / Trung bình / Thấp> — <rủi ro>

## Giả định / Câu hỏi mở
- <điều chưa xác minh được>
````
