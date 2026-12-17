# Báo cáo độ phủ automation — `npm run tc:coverage`

Danh sách TC lấy trực tiếp từ Google Sheets trên Drive test-manual; spec được quét trong `tests/`.

## Các bước
1. Tìm file `TC_<feature>_v<version>` mới nhất (Drive `search_files`, ID folder ở
   [docs/google-drive.md](../../../../docs/google-drive.md)) và tên các sheet `Function <Name>`
   (Sheets `get_spreadsheet`, fields `sheets.properties.title`).
2. Với mỗi sheet Function: Sheets `get_values` vùng `'Function <Name>'!D12:F1000`
   (D Test subject · E Priority · F Test case ID). Ghi nguyên kết quả JSON vào
   `qa/build/<feature>.values.json` (nhiều sheet → `<feature>-<n>.values.json`).
3. Chạy:
   ```bash
   npm run tc:coverage -- <feature> TC_<feature>_v<version> qa/build/<feature>.values.json
   ```
   → `qa/build/AUTO_<feature>.md`: tổng số TC, % đã automation, bảng TC | Trạng thái | Tag | Spec.
4. Xem phần **Cảnh báo** (nếu có): spec dùng mã TC không có trên Sheets → sửa tiêu đề test
   hoặc báo skill test-manual bổ sung TC.
5. Upload `.md` lên Drive test-automation (`text/markdown` → Google Docs), rồi xóa
   `AUTO_<feature>.md` và `*.values.json` trong `qa/build/`.

## Cách script tính `Done`
- Chỉ quét spec có dòng `// Test case: TC_<feature> ...` (VD `TC_login`, `TC_admin-dashboard`).
- Trong spec đó, `test('TC_<NNN> ...')` có mã trùng mã trên Sheets → `Done`; tag đọc từ `{ tag: '...' }`.
- Mã `TC_<NNN>` chỉ duy nhất trong 1 feature → không gộp spec của feature khác vào cùng dòng header.
