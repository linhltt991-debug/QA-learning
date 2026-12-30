import type { CouponData } from '../api/coupon.api';

/** Dữ liệu test cho giỏ hàng (sheet Test data của TC_cart). Sản phẩm có sẵn trên Dev. */

/** SP1: $11.00, giá cũ $16.00. */
export const REGEX_COURSE = {
  id: 1221,
  name: 'Regular Expression cho Tester tiếng Việt',
  path: '/product/regular-expression-cho-tester-tieng-viet/',
};

/** SP2: $70.00, giá cũ $100.00. */
export const FULLSTACK_COURSE = {
  id: 1223,
  name: 'FullStack Automation QA với Playwright Typescript',
};

/** Sản phẩm trong mục "New in store" của giỏ trống. */
export const NEW_IN_STORE_COURSE = {
  name: 'TienThanh_K25',
  path: '/product/tienthanh_k25-full-stack-automation-qa-voi-playwright-typescript/',
};

export const NON_EXISTENT_PRODUCT_ID = 999999;
export const NON_EXISTENT_COUPON = 'qa_khong_co';

export const PERCENT_10: CouponData = { discount_type: 'percent', amount: '10' };
export const FIXED_5: CouponData = { discount_type: 'fixed_cart', amount: '5' };
export const FIXED_500: CouponData = { discount_type: 'fixed_cart', amount: '500' };
export const EXPIRED: CouponData = { ...PERCENT_10, date_expires: '2026-01-01' };
export const MIN_SPEND_50: CouponData = { ...PERCENT_10, minimum_amount: '50' };
export const INDIVIDUAL_USE_20: CouponData = { discount_type: 'percent', amount: '20', individual_use: true };
