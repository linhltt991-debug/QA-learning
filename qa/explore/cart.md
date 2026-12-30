# Feature map: Giỏ hàng

- URL: `/cart/` · Env: Dev · Ngày: 2026-12-30 · Vai trò: Khách, Shop Manager (`linhltt991`)
- Mục đích: xem sản phẩm đã chọn, đổi số lượng, xóa, áp coupon, xem tổng tiền rồi sang Checkout.
- Ngoài phạm vi: điền form và đặt hàng ở `/checkout/`, thanh toán PayPal, trang danh sách sản phẩm.

## Thành phần chính
| Thành phần | Role | Locator đề xuất | Ghi chú |
|------------|------|-----------------|---------|
| Tiêu đề | heading | `getByRole('heading', { name: 'Cart', level: 1, exact: true })` | |
| Bảng sản phẩm | table | `getByRole('table', { name: 'Products in cart' })` | Khi đang tải có 2 dòng tạm `Loading products in cart…` |
| Dòng sản phẩm | row | `getByRole('row').filter({ hasText: '<tên>' })` | Ảnh, link tên, giá cũ, giá bán, mô tả ngắn, thành tiền, `Save $x` |
| Số lượng | spinbutton | `getByRole('spinbutton', { name: 'Quantity of <tên> in your cart.' })` | `min=1`, `max=9999`, `step=1` |
| Tăng / giảm | button | `getByRole('button', { name: 'Increase quantity of <tên>' })`, `'Reduce quantity of <tên>'` | Nút giảm bị khóa khi số lượng là 1 |
| Xóa | button | `getByRole('button', { name: 'Remove <tên> from cart' })` | Icon thùng rác, không hỏi xác nhận |
| Mở ô coupon | button | `getByRole('button', { name: 'Add coupons' })` | Mặc định đóng; áp thành công thì tự đóng lại |
| Mã coupon | textbox | `getByRole('textbox', { name: 'Enter code' })` | |
| Áp coupon | button | `getByRole('button', { name: 'Apply', exact: true })` | Bị khóa khi ô trống |
| Gỡ coupon | button | `getByRole('button', { name: 'Remove coupon "<mã>"' })` | |
| Tổng tiền | text | `.wc-block-components-totals-footer-item` | `Estimated total $81.00`; không có role riêng |
| Thanh toán | link | `getByRole('link', { name: 'Proceed to Checkout' })` | Tới `/checkout/` |
| PayPal | button | `getByRole('button', { name: 'Pay with PayPal' })` | Tải chậm hơn phần còn lại; không hiện khi tổng là $0.00 |
| Thông báo | — | `.wc-block-components-notice-banner`, `.wc-block-components-notice-snackbar` | Lỗi mã coupon: `getByRole('alert')` ngay dưới ô nhập |
| Giỏ trống | heading / link | `getByRole('heading', { name: 'Your cart is currently empty!' })`, `getByRole('link', { name: 'Browse store' })` | Kèm "New in store" gồm 4 sản phẩm |
| Icon giỏ ở header | link | `header a[href$="/cart/"]` | Tên link chỉ là số lượng, VD "2" |

## Luồng chính
1. Thêm từ trang sản phẩm → ở lại trang, `“<tên>” has been added to your cart.` + link "View cart"; thêm 3 cái: `3 × “<tên>” have been added to your cart.`
2. Mở `/cart/` → đúng sản phẩm, giá, tổng. VD $11.00 + $70.00 = $81.00; số ở header là 2 (tổng số lượng).
3. Thêm lại sản phẩm đã có → cộng dồn số lượng trên cùng một dòng.
4. Bấm + → số lượng, thành tiền, `Save`, tổng và header cùng cập nhật; tải lại trang vẫn giữ. Bấm nhanh 4 lần từ 1 → 5, tính đúng.
5. Xóa 1 sản phẩm → các sản phẩm khác giữ nguyên, tổng tính lại. Xóa sản phẩm cuối → màn hình giỏ trống, header về 0.
6. Bấm tên sản phẩm → trang chi tiết. Bấm "Proceed to Checkout" → `/checkout/`; bấm Back thì giỏ còn nguyên.
7. Giỏ trống, bấm "Browse store" → trang chủ.
8. Khách có hàng rồi đăng nhập → gộp với giỏ đã có của tài khoản. Đăng xuất → giỏ trống, nhưng giỏ của tài khoản vẫn được giữ.

## Coupon
Dev không có coupon nào; đã tạo tạm các mã `qa_*` trong wp-admin để thử rồi xóa.

| Tình huống | Kết quả quan sát (nguyên văn) |
|------------|-------------------------------|
| Mã đúng, giảm 10% trên $11.00 | `Coupon code "<mã>" has been applied to your cart.`; Subtotal $11.00, Discount -$1.10, tổng $9.90 |
| Đổi số lượng thành 2 | Tính lại: giảm $2.20, tổng $19.80 |
| Thêm mã giảm $5 | Cộng dồn: tổng $14.80 |
| Mã viết hoa | Không phân biệt hoa thường |
| Áp lại mã đang dùng | `Coupon code "<mã>" has already been applied.` |
| Gỡ mã | `Coupon code "<mã>" has been removed from your cart.`, tổng tính lại |
| Mã không tồn tại | `Coupon "<mã>" cannot be applied because it does not exist.` Mã vẫn còn trong ô |
| Mã hết hạn | `Coupon "<mã>" has expired.` |
| Chưa đủ mức tối thiểu $50 | `The minimum spend for coupon "<mã>" is $50.00.` |
| Đã áp, sau đó xóa bớt hàng dưới $50 | Tự gỡ: `The "<mã>" coupon has been removed from your cart: The minimum spend for coupon "<mã>" is $50.00.` |
| Mã "individual use" + mã khác | `"<mã 1>" has already been applied and cannot be used in conjunction with other coupons.` |
| Giảm $500 trên giỏ $11.00 | Tổng $0.00, không âm; nút PayPal biến mất |
| Chỉ nhập khoảng trắng | Vẫn bấm được Apply: `Coupon "" cannot be applied because it does not exist.` |
| Nhập `<b>x</b>` | `Coupon "x" cannot be applied because it does not exist.`, thẻ HTML bị loại bỏ |

## Luồng lỗi / giá trị biên
| Tình huống | Thao tác | Kết quả quan sát |
|------------|----------|------------------|
| Số lượng `0`, `-1`, bỏ trống (đang là 3) | Gõ rồi Tab | Tự về 1, không có thông báo; không xóa sản phẩm |
| Số lượng `1.5` | Gõ rồi Tab | Làm tròn thành 2 |
| Số lượng `9999` | Gõ rồi Tab | Nhận; tổng $109,989.00 |
| Số lượng `10000`, `99999` | Gõ rồi Tab | Tự về 9999, không có thông báo |
| Thêm 10000 qua URL | `/?add-to-cart=1221&quantity=10000` | Báo `10000 × ... have been added`, nhưng giỏ chỉ có 9999 |
| URL sản phẩm không tồn tại | `/?add-to-cart=999999` | Không thêm, không có thông báo |
| Mở `/checkout/` khi giỏ trống | Mở URL | Chuyển về `/cart/` |
| 2 tab: tab kia đã xóa sản phẩm | Bấm + ở tab cũ | `Cart item does not exist.` và `"<tên>" was removed from your cart.`; hiện giỏ trống |
| Mất kết nối khi bấm + (giả lập) | Chặn request | Số lượng quay về giá trị cũ, không có thông báo |
| Server lỗi 500 khi bấm + (giả lập) | Trả về 500 | `Please fix the following error before continuing` + nội dung lỗi; số lượng quay về giá trị cũ |

## Dữ liệu & quy tắc nghiệp vụ
- 11 sản phẩm, đều là loại simple, đang giảm giá, còn hàng, giá $11.00–$85.00 (USD); số lượng 1–9999 mỗi sản phẩm.
- Giỏ có 2 sản phẩm không hiện phí ship hay thuế.
- Dữ liệu thử: "Regular Expression cho Tester tiếng Việt" (id 1221, $11.00, giá cũ $16.00); "FullStack Automation QA với Playwright Typescript" (id 1223, $70.00, giá cũ $100.00).
- Chuẩn bị nhanh: mở `/?add-to-cart=<id>`. Giỏ của khách tách theo từng phiên trình duyệt; giỏ của tài khoản dùng chung cho mọi phiên.
- Viewport 375px: không tràn ngang; nút "Proceed to Checkout" ghim ở cuối màn hình.

## Rủi ro & ưu tiên test
- Cao — tổng tiền sai khi đổi số lượng, xóa hoặc áp coupon.
- Cao — coupon không hợp lệ vẫn được giảm, hoặc coupon không bị gỡ khi giỏ hết điều kiện.
- Cao — mất hàng hoặc gộp sai khi khách đăng nhập.
- Trung bình — số lượng bị đổi âm thầm (0 → 1, 10000 → 9999, 1.5 → 2), khách khó nhận ra.
- Trung bình — mất kết nối: không báo lỗi trên màn hình, trong khi trình đọc màn hình đọc "Quantity increased to 2.".
- Trung bình — test bằng `linhltt991` dùng chung một giỏ nên dễ ảnh hưởng nhau; nên test bằng khách.
- Thấp — thông báo thêm 10000 không khớp số thực tế trong giỏ.
- Thấp — ở "New in store", sản phẩm không có ảnh có link tên "Add to cart" nhưng bấm vào chỉ mở trang chi tiết.

## Quyết định
- 2026-12-30: hành vi hiện tại là kết quả mong đợi, gồm số lượng 0 tự về 1, tối đa 9999 mỗi sản phẩm, mất kết nối không báo lỗi.

## Giả định / Câu hỏi mở
- Chưa thử: sản phẩm hết hàng hoặc có biến thể (Dev không có), giỏ hết hạn phiên, bấm PayPal, vai trò Customer, trình duyệt ngoài Chromium.
