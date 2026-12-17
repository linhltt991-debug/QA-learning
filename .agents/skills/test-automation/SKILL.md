---
name: test-automation
description: Viết hoặc sửa script automation Playwright + TypeScript theo Page Object Model từ test case trên Google Sheets (Drive folder test-manual), rồi phát hành báo cáo độ phủ automation lên Drive folder test-automation. Dùng khi được yêu cầu "automation", "viết script", "viết spec", "tự động hóa TC_...", hoặc cần thêm / sửa Page Object, fixture.
---

# Skill: test-automation

## Input
- Google Sheets `TC_<feature>_v<version>` mới nhất trên Drive test-manual: đọc bằng Sheets `get_values`
  vùng `'Function <Name>'!A12:J1000` (kèm feature map `qa/explore/<feature>.md`).
- Thiếu locator → `npm run snapshot -- <path>` (xem skill [test-explore](../test-explore/SKILL.md)).

## Các bước
1. Đọc TC; xác định trang liên quan, dữ liệu cần chuẩn bị và dọn dẹp, cần đăng nhập hay khách.
2. Tìm Page Object có sẵn trong `src/pages/`; tái sử dụng trước khi tạo mới.
3. Tạo / cập nhật Page Object theo [references/page-object-guide.md](references/page-object-guide.md),
   chọn locator theo [references/locator-strategy.md](references/locator-strategy.md).
4. Đăng ký page mới vào `src/fixtures/index.ts`.
5. Viết spec tại `tests/e2e/<feature>/` theo [references/spec-guide.md](references/spec-guide.md).
6. Chạy đến khi xanh và ổn định:
   `npx playwright test <spec>` → `npx playwright test <spec> --repeat-each=3 --workers=1`.
7. `npm run check`, rồi tính độ phủ theo [references/coverage-report.md](references/coverage-report.md):
   `qa/build/AUTO_<feature>.md` phải báo TC vừa viết là `Done`.
8. Upload lên Drive folder **test-automation** (tên `AUTO_<feature>_<YYYYMMDD>`) theo
   [docs/google-drive.md](../../../docs/google-drive.md), rồi xóa file tạm trong `qa/build/`.

## Quy tắc
- Spec **bắt buộc** có dòng `// Test case: TC_<feature> (Google Sheets, Drive test-manual)` (dùng tính độ phủ).
- Mỗi `test()` ứng với một TC: tiêu đề `TC_<NNN> <mô tả>` đúng mã trên Sheets; tag `@smoke` / `@regression`.
- Trạng thái `Done` tự tính từ tiêu đề test chứa mã TC; không sửa Google Sheets để đánh dấu Done.
- Spec không chứa selector (ESLint chặn `page.locator`); không `waitForTimeout`.
- Không hard-code URL đầy đủ hay mật khẩu: dùng `baseURL` và `env` từ `src/utils/env.ts`.
- Test thay đổi dữ liệu: dữ liệu tiền tố `qa_`, dọn trong `afterEach`, không gắn `@smoke`.
- Test lỗi do sản phẩm → **không** sửa assertion cho pass; chuyển skill [exe-testing](../exe-testing/SKILL.md)
  viết bug report, đánh dấu `test.fail()` kèm mã BUG.
- Không sửa `playwright.config.ts`, `src/utils/env.ts` nếu task không yêu cầu.

## Output
Page Object + spec pass trên Dev (git) + báo cáo độ phủ `AUTO_<feature>_<YYYYMMDD>` (Drive test-automation).
Ví dụ: `src/pages/my-account.page.ts` + `tests/e2e/auth/login.spec.ts`.
