# Template Excel TEMP-ST03-03 — cách điền từng sheet

File gốc [assets/TEMP-ST03-03_Template_Testcase.xlsx](../assets/TEMP-ST03-03_Template_Testcase.xlsx) — **không sửa**.
`npm run tc:build` sao chép template và điền dữ liệu từ bản nháp YAML; upload lên Drive thành Google Sheets.

| Sheet | Nội dung | Lấy từ bản nháp |
|-------|----------|-------------|
| Cover | Thông tin tài liệu + Record of change (A: Add, D: Delete, M: Modify) | `cover`, `changes` |
| Table of content | Danh sách sheet và mô tả | tự sinh |
| Test report | Tổng hợp Round 1 / Round 2 của từng sheet Function (công thức) | tự sinh |
| Scope test | Overview, Test object → item → view point, Impacts | `scope` |
| Function <Name> | Classification I/II/III, Test subject, Priority, ID, Pre-condition, Steps, Test data, Expected | `functions[].cases` |
| Test data | Bảng dữ liệu dùng chung | `test_data` |
| Evidences | Ảnh minh chứng — tester dán khi chạy | giữ nguyên |

Template không có cột tag / automation: skill test-automation gắn tag trong spec và tính độ phủ bằng `npm run tc:coverage`.

## Lỗi của template gốc đã được script sửa trong file sinh ra
- Test report đọc lệch 1 cột (K..P thay vì J..O của sheet Function) → số liệu sai; "Blockef" → "Blocked".
- Đếm Failed / Pending / Blocked / NA của Round 1 bỏ sót dòng 12.
- Total và Round 2 chỉ đếm dòng 12–20 → nay mọi vùng đếm, dropdown, tô màu phủ dòng 12–1000.

## Round 1 / Round 2 (tester điền khi chạy thủ công)
- Test result chọn từ dropdown: Passed / Failed / Pending / Blocked / NA / Untested (tự tô màu).
- Tester, Test date (DD/MM/YYYY), Bug_ID (`BUG-<YYYYMMDD>-<NN>`), Remark. Round 2 = chạy lại sau khi fix bug.
- Evidences: ghi mã TC (VD `TC_001`, template mẫu ghi `<TC_0001>`) rồi dán ảnh bên dưới.

## Checklist review trước khi upload
- [ ] Cover đủ Project, Module, Creator, Created date, Purpose, Environment; Record of change có version mới
- [ ] Mỗi view point trong Scope test có ít nhất 1 TC; đã xét Impacts
- [ ] Mỗi TC một mục tiêu; Steps rõ ràng; Expected đo được, không viết "hoạt động bình thường"
- [ ] Có happy path, negative, giá trị biên; Priority hợp lý
- [ ] Không chứa mật khẩu / secret; dữ liệu tạo mới có tiền tố `qa_`
- [ ] Mở file build: tên sheet Function đúng, ô Classification gộp đúng, chữ không bị cắt
