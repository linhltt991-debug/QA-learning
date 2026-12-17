# Trường của một test case — `functions[].cases[]`

Thuộc schema [yaml-schema.md](yaml-schema.md). Mỗi phần tử là một dòng (từ dòng 12) trong sheet `Function <Name>`.

| Trường | Bắt buộc | Ghi chú → cột Google Sheets |
|--------|----------|-----------------------------|
| `id` | Có | `TC_<NNN>` theo template (VD `TC_001`), tăng dần, duy nhất trong feature → F: Test case ID |
| `category`, `sub_category`, `sub_sub_category` | `category` | A / B / C: Classification I / II / III; các dòng liền nhau cùng giá trị được gộp ô |
| `subject` | Có | D: Test subject — điều được kiểm |
| `priority` | Có | E: `High` / `Medium` / `Low` |
| `precondition`, `data` | Nên có | G: Pre-condition · I: Test data |
| `steps` | Có | H: danh sách → tự đánh số `1. 2. 3.`; hoặc chuỗi đã đánh số (giữ nguyên) |
| `expected` | Có | J: kết quả đo được → Expected result |

Tag `@smoke` / `@regression` và trạng thái automation **không** nằm trong test case:
skill test-automation gắn tag trong spec và tính độ phủ bằng `npm run tc:coverage`.

## Ví dụ
```yaml
- id: TC_003
  category: Form Login
  sub_category: Kiểm tra đầu vào
  subject: Hiển thị lỗi khi bỏ trống Username
  priority: Medium
  precondition: Chưa đăng nhập
  steps: [Mở /my-account/, "Để trống Username, nhập Password", Bấm "Log in"]
  data: "Username: (rỗng) · Password: any-password"
  expected: 'Thông báo "Error: Username is required."; vẫn chưa đăng nhập'
```

## Lưu ý cú pháp YAML
- Đặt trong nháy chuỗi có `: `, có dấu phẩy trong danh sách `[...]`, hoặc bắt đầu bằng `@` / `"`.
- `version` luôn là chuỗi (`"1.10"`, không phải `1.1`). Chuỗi nhiều dòng: dùng `"...\n..."` hoặc `|`.
