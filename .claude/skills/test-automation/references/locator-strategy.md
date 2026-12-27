# Chiến lược locator

## Thứ tự ưu tiên
1. `getByRole(role, { name })` — role và name xem trong file `.aria.yml` của snapshot
2. `getByLabel` / `getByPlaceholder` — field của form
3. `getByText` — nội dung tĩnh, không phải control
4. `getByTestId` — nếu dev đã thêm `data-testid`
5. CSS ngắn, ổn định (id, class nghiệp vụ như `form.woocommerce-form-login`) — chủ yếu để **khoanh vùng**

Không dùng: XPath tuyệt đối, class sinh tự động, `nth()` khi có cách khác, text chứa số thay đổi.

## Đặc thù site này (đã xác minh trên Dev)
- Field bắt buộc của WooCommerce có accessible name dạng `"<Label> Required"` → dùng `name`
  không `exact` (khớp chuỗi con): `getByRole('textbox', { name: 'Password' })`.
- Ô password hiện role `textbox`; `getByLabel('Password', { exact: true })` **không** khớp.
- `/my-account/` có cả form Login và Register → khoanh vùng:
  `page.locator('form.woocommerce-form-login').getByRole(...)`.
- Thông báo lỗi WooCommerce có `role="alert"` → `page.getByRole('alert')`.
- Menu trái wp-admin có link trùng tên ở cấp con (Analytics > Products) → lấy menu cấp 1 bằng
  `.and(page.locator('a.menu-top'))`.
- Menu có số đếm thay đổi (VD `Orders 11`) → dùng regex: `{ name: /^Orders/ }`.

## Xử lý strict mode violation
Locator khớp nhiều phần tử → khoanh vùng theo container (`navigation`, `form`, `row`), thêm
`exact: true`, `.filter({ hasText })` hoặc `.and(...)`. Không dùng `.first()` để chữa cháy.

## Lấy locator nhanh
- `npm run snapshot -- <path>` → đọc `qa/explore/snapshots/<env>-<path>.aria.yml`.
- `npx playwright codegen <url>` → chỉ để tham khảo, viết lại theo thứ tự ưu tiên ở trên.
- Khi test lỗi, `test-results/<test>/error-context.md` chứa ARIA snapshot của trang lúc lỗi.
