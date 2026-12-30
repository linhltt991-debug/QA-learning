import { test, expect, guestState } from '../../../src/fixtures';
import {
  EXPIRED, FIXED_5, FIXED_500, FULLSTACK_COURSE, INDIVIDUAL_USE_20, MIN_SPEND_50, NON_EXISTENT_COUPON, PERCENT_10, REGEX_COURSE,
} from '../../../src/data/cart';

// Test case: TC_cart (Google Sheets, Drive test-manual)
// Mỗi test tạo coupon riêng bằng `createCoupon`; fixture tự xóa sau test.
test.describe('Giỏ hàng — coupon', () => {
  test.use(guestState);

  test.beforeEach(async ({ cartPage }) => {
    await cartPage.seedProduct(REGEX_COURSE.id);
  });

  test.describe('Áp và gỡ coupon', () => {
    test('TC_024 Áp coupon giảm 10% thành công', { tag: '@regression' }, async ({ cartPage, createCoupon }) => {
      const code = await createCoupon(PERCENT_10);
      await cartPage.goto();

      await cartPage.applyCoupon(code);

      await expect(cartPage.notices).toHaveText(`Coupon code "${code}" has been applied to your cart.`);
      await expect(cartPage.totalsValue('Subtotal')).toHaveText('$11.00');
      await expect(cartPage.totalsValue('Discount')).toHaveText('-$1.10');
      await expect(cartPage.estimatedTotal).toHaveText('$9.90');
    });

    test('TC_025 Tính lại tiền giảm khi đổi số lượng', { tag: '@regression' }, async ({ cartPage, createCoupon }) => {
      const code = await createCoupon(PERCENT_10);
      await cartPage.goto();
      await cartPage.applyCoupon(code);
      await expect(cartPage.estimatedTotal).toHaveText('$9.90');

      await cartPage.increaseButton(REGEX_COURSE.name).click();

      await expect(cartPage.estimatedTotal).toHaveText('$19.80');
      await expect(cartPage.totalsValue('Subtotal')).toHaveText('$22.00');
      await expect(cartPage.totalsValue('Discount')).toHaveText('-$2.20');
    });

    test('TC_026 Cộng dồn 2 coupon', { tag: '@regression' }, async ({ cartPage, createCoupon }) => {
      await cartPage.seedProduct(REGEX_COURSE.id, 2);
      const percent = await createCoupon(PERCENT_10);
      const fixed = await createCoupon(FIXED_5);
      await cartPage.goto();

      await cartPage.applyCoupon(percent);
      await expect(cartPage.estimatedTotal).toHaveText('$29.70');
      await cartPage.applyCoupon(fixed);

      await expect(cartPage.estimatedTotal).toHaveText('$24.70');
      await expect(cartPage.totalsValue('Subtotal')).toHaveText('$33.00');
      await expect(cartPage.totalsValue('Discount')).toHaveText('-$8.30');
      await expect(cartPage.removeCouponButton(percent)).toBeVisible();
      await expect(cartPage.removeCouponButton(fixed)).toBeVisible();
    });

    test('TC_027 Mã coupon không phân biệt chữ hoa, chữ thường', { tag: '@regression' }, async ({ cartPage, createCoupon }) => {
      const code = await createCoupon(PERCENT_10);
      await cartPage.goto();

      await cartPage.applyCoupon(code.toUpperCase());

      await expect(cartPage.removeCouponButton(code)).toBeVisible();
      await expect(cartPage.estimatedTotal).toHaveText('$9.90');
    });

    test('TC_028 Tổng tiền là $0.00, không âm, khi coupon lớn hơn giá trị giỏ', { tag: '@regression' }, async ({ cartPage, createCoupon }) => {
      const code = await createCoupon(FIXED_500);
      await cartPage.goto();
      // Nút PayPal tải sau trang: chờ hiện ra để việc biến mất sau khi áp coupon có ý nghĩa.
      await expect(cartPage.payPalButton).toBeVisible({ timeout: 20_000 });

      await cartPage.applyCoupon(code);

      await expect(cartPage.estimatedTotal).toHaveText('$0.00');
      await expect(cartPage.totalsValue('Discount')).toHaveText('-$11.00');
      await expect(cartPage.payPalButton).toBeHidden();
      await expect(cartPage.checkoutLink).toBeVisible();
    });

    test('TC_029 Gỡ coupon thì tổng tiền về như cũ', { tag: '@regression' }, async ({ cartPage, createCoupon }) => {
      const code = await createCoupon(PERCENT_10);
      await cartPage.goto();
      await cartPage.applyCoupon(code);
      await expect(cartPage.estimatedTotal).toHaveText('$9.90');

      await cartPage.removeCouponButton(code).click();

      await expect(cartPage.notices.filter({ hasText: `Coupon code "${code}" has been removed from your cart.` })).toBeVisible();
      await expect(cartPage.removeCouponButton(code)).toBeHidden();
      await expect(cartPage.estimatedTotal).toHaveText('$11.00');
    });

    test('TC_030 Coupon tự bị gỡ khi giỏ không còn đủ mức tối thiểu', { tag: '@regression' }, async ({ cartPage, createCoupon }) => {
      await cartPage.seedProduct(FULLSTACK_COURSE.id);
      const code = await createCoupon(MIN_SPEND_50);
      await cartPage.goto();
      await cartPage.applyCoupon(code);
      await expect(cartPage.estimatedTotal).toHaveText('$72.90');

      await cartPage.removeButton(FULLSTACK_COURSE.name).click();

      await expect(
        cartPage.notices.filter({
          hasText: `The "${code}" coupon has been removed from your cart: The minimum spend for coupon "${code}" is $50.00.`,
        }),
      ).toBeVisible();
      await expect(cartPage.removeCouponButton(code)).toBeHidden();
      await expect(cartPage.estimatedTotal).toHaveText('$11.00');
    });
  });

  test.describe('Từ chối coupon', () => {
    test('TC_031 Hiển thị lỗi khi mã coupon không tồn tại', { tag: '@regression' }, async ({ cartPage }) => {
      await cartPage.goto();

      await cartPage.applyCoupon(NON_EXISTENT_COUPON);

      await expect(cartPage.couponError).toHaveText(`Coupon "${NON_EXISTENT_COUPON}" cannot be applied because it does not exist.`);
      await expect(cartPage.couponInput).toHaveValue(NON_EXISTENT_COUPON);
      await expect(cartPage.estimatedTotal).toHaveText('$11.00');
    });

    test('TC_032 Hiển thị lỗi khi coupon đã hết hạn', { tag: '@regression' }, async ({ cartPage, createCoupon }) => {
      const code = await createCoupon(EXPIRED);
      await cartPage.goto();

      await cartPage.applyCoupon(code);

      await expect(cartPage.couponError).toHaveText(`Coupon "${code}" has expired.`);
      await expect(cartPage.estimatedTotal).toHaveText('$11.00');
    });

    test('TC_033 Hiển thị lỗi khi giỏ chưa đủ mức tối thiểu của coupon', { tag: '@regression' }, async ({ cartPage, createCoupon }) => {
      const code = await createCoupon(MIN_SPEND_50);
      await cartPage.goto();

      await cartPage.applyCoupon(code);

      await expect(cartPage.couponError).toHaveText(`The minimum spend for coupon "${code}" is $50.00.`);
      await expect(cartPage.estimatedTotal).toHaveText('$11.00');
    });

    test('TC_034 Hiển thị lỗi khi áp lại coupon đang dùng', { tag: '@regression' }, async ({ cartPage, createCoupon }) => {
      const code = await createCoupon(PERCENT_10);
      await cartPage.goto();
      await cartPage.applyCoupon(code);
      await expect(cartPage.estimatedTotal).toHaveText('$9.90');

      await cartPage.applyCoupon(code);

      await expect(cartPage.couponError).toHaveText(`Coupon code "${code}" has already been applied.`);
      await expect(cartPage.estimatedTotal).toHaveText('$9.90');
    });

    test('TC_035 Coupon "Individual use only" không dùng chung với coupon khác', { tag: '@regression' }, async ({ cartPage, createCoupon }) => {
      const individual = await createCoupon(INDIVIDUAL_USE_20);
      const percent = await createCoupon(PERCENT_10);
      await cartPage.goto();
      await cartPage.applyCoupon(individual);
      await expect(cartPage.estimatedTotal).toHaveText('$8.80');

      await cartPage.applyCoupon(percent);

      await expect(cartPage.couponError).toHaveText(
        `"${individual}" has already been applied and cannot be used in conjunction with other coupons.`,
      );
      await expect(cartPage.removeCouponButton(individual)).toBeVisible();
      await expect(cartPage.removeCouponButton(percent)).toBeHidden();
      await expect(cartPage.estimatedTotal).toHaveText('$8.80');
    });

    test('TC_036 Nút Apply bị khóa khi chưa nhập mã', { tag: '@regression' }, async ({ cartPage }) => {
      await cartPage.goto();

      await cartPage.openCouponForm();

      await expect(cartPage.couponInput).toHaveValue('');
      await expect(cartPage.applyCouponButton).toBeDisabled();
    });

    test('TC_037 Thẻ HTML trong mã coupon bị loại bỏ khi hiện lỗi', { tag: '@regression' }, async ({ cartPage }) => {
      await cartPage.goto();

      await cartPage.applyCoupon('<b>x</b>');

      await expect(cartPage.couponError).toHaveText('Coupon "x" cannot be applied because it does not exist.');
    });
  });
});
