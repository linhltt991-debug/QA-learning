---
name: test-manual
description: Thiết kế test case thủ công cho site e-commerce theo template công ty TEMP-ST03-03 và đưa thẳng Google Sheets lên Drive folder test-manual (bản gốc nằm trên Drive, không lưu YAML trong repo). Dùng khi được yêu cầu "viết test case", "thiết kế test", "test scenario", "tạo / sửa file testcase", hoặc sau khi có feature map từ skill test-explore.
---

# Skill: test-manual

## Mục tiêu
Bộ test case rõ ràng, độc lập, truy vết được, đúng template [TEMP-ST03-03](assets/TEMP-ST03-03_Template_Testcase.xlsx).
**Bản gốc là Google Sheets `TC_<feature>_v<version>` trên Drive**; local chỉ có bản nháp tạm trong `qa/build/`.

## Input
- Feature map `qa/explore/<feature>.md`; chưa có → chạy skill [test-explore](../test-explore/SKILL.md) trước.
- Yêu cầu, user story, ticket từ người dùng (nếu có).
- Sửa bộ đã có → đọc bản mới nhất trên Drive theo [references/update-from-drive.md](references/update-from-drive.md).

## Các bước
1. Xác định phạm vi: trong / ngoài phạm vi, vai trò, môi trường, phần bị ảnh hưởng (Impacts).
2. Liệt kê view point cho sheet Scope test từ luồng chính, luồng lỗi, quy tắc nghiệp vụ.
3. Chọn kỹ thuật thiết kế: [references/test-design-techniques.md](references/test-design-techniques.md).
4. Viết bản nháp `qa/build/<feature>.yaml` theo [references/yaml-schema.md](references/yaml-schema.md).
5. Build: `npm run tc:build -- <feature>` → `qa/build/TC_<feature>_v<version>.xlsx` (script tự kiểm tra quy tắc).
6. Tự review theo [references/excel-template.md](references/excel-template.md) (cách điền từng sheet + checklist).
7. Upload xlsx lên Drive folder **test-manual** (tự thành Google Sheets) theo [docs/google-drive.md](../../../docs/google-drive.md).
8. Kiểm tra sheet vừa tạo bằng `get_values`, rồi **xóa** bản nháp `.yaml` và file `.xlsx` trong `qa/build/`.
9. Báo lại: số TC theo Priority, các TC nên automation, link Google Sheets.

## Quy tắc
- Agent không sửa nội dung Google Sheets tại chỗ: mọi thay đổi thiết kế → version mới (file mới), không ghi đè.
- Người dùng có thể sửa tay trên Sheets → luôn đọc bản mới nhất trên Drive trước khi làm version tiếp theo.
- Mã `TC_<NNN>` theo template, duy nhất trong 1 feature: không đổi, không tái sử dụng; TC bị bỏ ghi `changes` type `D`.
- Mỗi version mới thêm 1 dòng `changes` (A/D/M); giữ nguyên các dòng cũ.
- Priority: `High` (chặn luồng chính) / `Medium` / `Low`.
- Mỗi TC kiểm một mục tiêu; Expected đo được, nguyên văn thông báo; dữ liệu cụ thể, không ghi mật khẩu thật.
- Cột Round 1 / Round 2 (kết quả chạy) để trống — tester điền trên Google Sheets khi chạy thủ công.
- Viết tiếng Việt; tên control giữ nguyên tiếng Anh như trên UI.

## Output
Google Sheets `TC_<feature>_v<version>` trên Drive test-manual (VD `TC_login_v1.1`). Repo không giữ YAML / xlsx.
