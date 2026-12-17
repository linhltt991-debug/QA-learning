---
name: test-explore
description: Khám phá site e-commerce (storefront + wp-admin) để ghi lại chức năng, luồng nghiệp vụ, locator và rủi ro vào qa/explore/. Dùng khi cần tìm hiểu một trang/feature mới trước khi viết test case hoặc automation, hoặc khi được yêu cầu "explore", "khám phá", "phân tích màn hình".
---

# Skill: test-explore

## Mục tiêu
Hiểu một feature đủ sâu để viết test case và automation: chức năng, luồng, dữ liệu, locator, rủi ro.

## Input
- Feature hoặc URL cần khám phá (VD: giỏ hàng `/cart/`, quản lý đơn trong `/wp-admin/`).
- Môi trường: luôn khám phá trên **Dev**, trừ khi được yêu cầu khác.

## Các bước
1. Đọc [AGENTS.md](../../../AGENTS.md) và [docs/environments.md](../../../docs/environments.md).
2. Có phiên đăng nhập chưa? Nếu chưa có `.auth/shop-manager-dev.json` → `npm run auth`.
3. Chụp từng màn hình: `npm run snapshot -- <path>` (thêm `--guest` cho trạng thái khách).
   Đọc file `.aria.yml` để lấy role/name; xem file `.png` để hiểu bố cục.
4. Đi qua checklist: [references/exploration-checklist.md](references/exploration-checklist.md).
5. Thử luồng chính và luồng lỗi trên Dev (browser tool nếu có, hoặc script Playwright tạm trong scratchpad).
6. Ghi kết quả theo [references/feature-map-template.md](references/feature-map-template.md)
   vào `qa/explore/<feature>.md`.
7. Upload lên Drive folder **test-explore** (tên `EXP_<feature>_<YYYYMMDD>`) theo [docs/google-drive.md](../../../docs/google-drive.md).
8. Báo lại: tóm tắt feature, rủi ro chính, câu hỏi mở, đề xuất phạm vi test, link Google Docs.

## Quy tắc
- Chỉ ghi điều **quan sát được**; suy đoán phải ghi rõ ở mục "Giả định / Câu hỏi mở".
- Không thao tác thay đổi dữ liệu trên Pro; trên Dev, dữ liệu tạo ra có tiền tố `qa_`.
- Locator đề xuất theo [locator-strategy](../test-automation/references/locator-strategy.md).
- Không lưu mật khẩu, token, cookie vào file explore.
- `qa/explore/snapshots/` là file tạm (gitignore); thông tin cần giữ phải chép vào feature map.

## Output
`qa/explore/<feature>.md` (git) + Google Docs trên Drive — đầu vào cho skill [test-manual](../test-manual/SKILL.md).
Ví dụ: [qa/explore/login.md](../../../qa/explore/login.md).
