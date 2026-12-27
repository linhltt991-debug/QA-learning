---
name: exe-testing
description: Chạy test automation theo spec, tag, mã TC hoặc môi trường; đọc kết quả, report, trace; phân loại lỗi và viết bug report + báo cáo test run vào qa/. Dùng khi được yêu cầu "chạy test", "run smoke", "kiểm tra trên Prod", "phân tích lỗi", "viết bug report".
---

# Skill: exe-testing

## Input
Phạm vi (toàn bộ / folder / spec / tag / mã TC trong một spec) và môi trường (mặc định Dev).

## Các bước
1. Chuẩn bị: `.env` đã có mật khẩu; phiên cũ lỗi → `npm run auth`.
2. Chạy đúng phạm vi, lệnh tra trong [docs/commands.md](../../../docs/commands.md).
   Trên Prod **chỉ** dùng `npm run test:prod` (config tự lọc `@smoke`).
3. Ghi nhận số pass / fail / flaky / skipped, thời gian chạy theo [references/reading-results.md](references/reading-results.md).
4. Mỗi test lỗi: đọc message, `error-context.md`, screenshot, trace → phân loại theo
   [references/failure-triage.md](references/failure-triage.md).
5. Nghi flaky hoặc lỗi môi trường → chạy lại riêng test đó (`--repeat-each=3`) trước khi kết luận.
6. Bug sản phẩm → tìm trùng trong `qa/bug-reports/`, rồi viết theo
   [references/bug-report-template.md](references/bug-report-template.md).
7. Lỗi script → sửa theo skill [test-automation](../test-automation/SKILL.md) nếu được yêu cầu, nếu không thì ghi vào báo cáo.
8. Viết `qa/test-runs/<YYYYMMDD>-<env>.md` theo
   [references/test-run-report-template.md](references/test-run-report-template.md).
9. Upload báo cáo (`RUN_<YYYYMMDD>-<env>`) và bug report mới (`BUG-...`) lên Drive folder **exe-testing**
   theo [docs/google-drive.md](../../../docs/google-drive.md); tóm tắt kết quả kèm link cho người dùng.

## Quy tắc
- Báo cáo trung thực: không bỏ sót test lỗi, không sửa assertion để test pass.
- Chỉ kết luận "bug sản phẩm" khi đã tái hiện bằng tay hoặc lỗi lặp lại ở ≥ 2 lần chạy.
- Bằng chứng tham chiếu theo đường dẫn; ảnh cần giữ lâu thì copy vào `qa/bug-reports/assets/`
  (`test-results/` bị xóa ở lần chạy sau).
- Không đưa `.env`, `.auth/`, cookie, mật khẩu vào báo cáo.
- Không chạy test thay đổi dữ liệu trên Prod; yêu cầu chưa rõ môi trường → chạy Dev hoặc hỏi lại.

## Output
Báo cáo test run + bug report (nếu có) trong `qa/` (git) và trên Drive folder exe-testing, kèm tóm tắt kết quả.
