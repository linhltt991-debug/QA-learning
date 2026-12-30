# Quy ước code

## Đặt tên
| Loại | Quy ước | Ví dụ |
|------|---------|-------|
| Page Object | `src/pages/<kebab>.page.ts`, class `<Pascal>Page` | `my-account.page.ts` → `MyAccountPage` |
| Component | `src/pages/components/<kebab>.component.ts` | `header.component.ts` → `HeaderComponent` |
| Fixture | camelCase theo tên class | `myAccountPage` |
| Spec | `tests/e2e/<feature>/<kebab>.spec.ts` | `tests/e2e/auth/login.spec.ts` |
| Tiêu đề test | `TC_<NNN> <mô tả tiếng Việt>` | `TC_001 Đăng nhập thành công...` |
| Locator | danh từ + loại control | `loginButton`, `usernameInput`, `errorMessage` |

## Page Object
- Kế thừa `BasePage`, khai báo `path`; locator `readonly`, khởi tạo trong constructor.
- Method là hành động nghiệp vụ (`login`, `addToCart`), **không** chứa `expect`.
- Đăng ký page mới trong `src/fixtures/index.ts`.

## Spec
- Import `test`, `expect`, `guestState` từ `src/fixtures`, không import trực tiếp `@playwright/test`.
- Arrange – Act – Assert; mỗi test kiểm một mục tiêu, độc lập với test khác.
- Tag: `@smoke` = luồng chính, read-only, chạy được trên Prod · `@regression` = còn lại.
- Spec **bắt buộc** có dòng nguồn `// Test case: TC_<feature> (Google Sheets, Drive test-manual)` — `npm run tc:coverage` dựa vào dòng này.
- Test đăng nhập thật: `mode: 'default'` + `test.use({ holdProfile: true })` để không đăng nhập đồng thời (làm mất phiên).

## Test data
- Secret lấy từ `env` (`src/utils/env.ts`); dữ liệu sinh đặt trong `src/data/`.
- Dữ liệu tạo mới có tiền tố `qa_` + timestamp, dọn trong `afterEach`.
- Test sửa tên / địa chỉ tài khoản: dùng fixture `editableProfile` (khóa, sao lưu, khôi phục hồ sơ); test cần đơn hàng: `pendingOrder`.
- Test mở storefront bằng tài khoản dùng chung (hồ sơ, giỏ, thông báo lưu theo tài khoản): `test.use({ holdProfile: true })`; giỏ của tài khoản: `accountCart`; coupon: `createCoupon`.

## Locator & assertion
- Ưu tiên `getByRole` → `getByLabel` → `getByPlaceholder`/`getByText` → `getByTestId` → CSS ngắn để khoanh vùng.
- Không XPath tuyệt đối, hạn chế `nth()`/`first()`. Chi tiết và đặc thù site:
  [locator-strategy.md](../.claude/skills/test-automation/references/locator-strategy.md)
- Chỉ dùng web-first assertion: `await expect(locator).toBeVisible()`, không `expect(await ...)`.

## Kiểm tra chất lượng
`npm run check` = ESLint (chặn `page.locator()` trong spec, `waitForTimeout`, `test.only`) + `tsc` + giới hạn 40 dòng tài liệu.
