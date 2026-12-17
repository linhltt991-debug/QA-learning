# Sửa bộ test case đã có — đọc từ Google Sheets trên Drive

Repo không giữ YAML: bản gốc là file `TC_<feature>_v<version>` mới nhất trong Drive folder test-manual
(ID ở [docs/google-drive.md](../../../../docs/google-drive.md)), kể cả phần người dùng đã sửa tay.

## 1. Tìm file và tên sheet
- Drive `search_files`: `parentId = '<folder test-manual>' and title contains 'TC_<feature>_v'` → lấy version cao nhất.
- Sheets `get_spreadsheet` (fields `sheets.properties.title`) → tên các sheet `Function <Name>`.

## 2. Đọc bằng Sheets `get_values` rồi dựng bản nháp `qa/build/<feature>.yaml`
| Vùng | Ô → trường YAML |
|------|-----------------|
| `Cover!B3:G23` | C3 project · G3 creator · C4 module · G4 created · C5 user_story · G5 reviewer · G6 review_date · C7 purpose · C8 environment · dòng 11–23 cột B–G: `changes` (date, version, item, type, description, reference) |
| `'Scope test'!B5:I200` | dòng 5: F overview, I objective · sau đó C test object, E item, F view point, G change_type, I objective item · từ dòng B = "Impacts" là `impacts` ("Không có" → `[]`) |
| `'Function <Name>'!A2:J1000` | B2 name · B3 screen · B6 reference · từ dòng 12: A–C category, D subject, E priority, F id, G precondition, H steps, I data, J expected |
| `'Test data'!A3:G200` | mỗi bảng: ô A = `tc`, 2 dòng dưới = `name`, dòng kế = `columns`, các dòng sau = `rows` |

- Ô gộp chỉ có giá trị ở dòng đầu → điền tiếp giá trị đó cho các dòng trống bên dưới (Classification, Scope).
- `steps`: dán nguyên chuỗi đã đánh số `1. ...\n2. ...`; script giữ nguyên.
- Dòng trống / chữ mẫu của template (VD `<TC_0001>`) → bỏ qua.

## 3. Sửa và phát hành version mới
1. Sửa theo yêu cầu: TC mới lấy mã kế tiếp; TC bỏ → xóa khỏi `cases`, ghi `changes` type `D`.
2. Giữ mọi dòng `changes` cũ, thêm 1 dòng với `version` tăng (VD `1.1` → `1.2`) và mô tả thay đổi.
3. Làm tiếp bước 5–9 của [SKILL.md](../SKILL.md): build → review → upload → kiểm tra → xóa nháp.
4. Kết quả Round 1 / Round 2 đã điền ở version cũ vẫn nằm trong file cũ → nhắc người dùng nếu cần chép sang.
