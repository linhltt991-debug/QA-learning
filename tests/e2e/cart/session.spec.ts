import { test, expect, guestState } from '../../../src/fixtures';
import { FULLSTACK_COURSE, REGEX_COURSE } from '../../../src/data/cart';
import { env } from '../../../src/utils/env';

// Test case: TC_cart (Google Sheets, Drive test-manual)
test.describe('Giỏ hàng — Checkout và nhiều tab', () => {
  test.use(guestState);

  test('TC_038 Bấm "Proceed to Checkout" mở trang Checkout', { tag: '@regression' }, async ({ page, cartPage, checkoutPage }) => {
    await cartPage.seedProduct(REGEX_COURSE.id);
    await cartPage.goto();

    await cartPage.checkoutLink.click();

    await expect(checkoutPage.heading).toBeVisible();
    await expect(page).toHaveURL(checkoutPage.path);
  });

  test('TC_039 Giỏ còn nguyên khi quay lại từ Checkout', { tag: '@regression' }, async ({ page, cartPage, checkoutPage }) => {
    await cartPage.seedProduct(REGEX_COURSE.id);
    await cartPage.goto();
    await cartPage.checkoutLink.click();
    await expect(checkoutPage.heading).toBeVisible();

    await page.goBack();

    await expect(page).toHaveURL(cartPage.path);
    await expect(cartPage.quantityInput(REGEX_COURSE.name)).toHaveValue('1');
    await expect(cartPage.estimatedTotal).toHaveText('$11.00');
  });

  test('TC_040 Mở /checkout/ khi giỏ trống bị chuyển về /cart/', { tag: '@smoke' }, async ({ page, cartPage, checkoutPage }) => {
    await checkoutPage.goto();

    await expect(page).toHaveURL(cartPage.path);
    await expect(cartPage.emptyHeading).toBeVisible();
  });

  test('TC_043 Hiển thị lỗi khi tăng số lượng sản phẩm đã bị xóa ở tab khác', { tag: '@regression' }, async ({ cartPage, otherTabCartPage }) => {
    await cartPage.seedProduct(REGEX_COURSE.id);
    await cartPage.goto();
    await expect(cartPage.quantityInput(REGEX_COURSE.name)).toHaveValue('1');
    await otherTabCartPage.goto();
    await otherTabCartPage.removeButton(REGEX_COURSE.name).click();
    await expect(otherTabCartPage.emptyHeading).toBeVisible();

    await cartPage.increaseButton(REGEX_COURSE.name).click();

    await expect(cartPage.notices.filter({ hasText: 'Cart item does not exist.' })).toBeVisible();
    await expect(cartPage.notices.filter({ hasText: `"${REGEX_COURSE.name}" was removed from your cart.` })).toBeVisible();
    await expect(cartPage.emptyHeading).toBeVisible();
  });
});

test.describe('Giỏ hàng — đăng nhập và đăng xuất', () => {
  // Chạy tuần tự và giữ tài khoản: hai test đăng nhập thật và cùng dùng một giỏ của tài khoản.
  test.describe.configure({ mode: 'default' });
  test.use(guestState);
  test.use({ holdProfile: true });

  test.beforeEach(async ({ accountCart }) => {
    await accountCart.setItems([{ id: REGEX_COURSE.id, quantity: 1 }]);
  });

  test('TC_041 Giỏ của khách được gộp với giỏ của tài khoản khi đăng nhập', { tag: '@regression' }, async ({ cartPage, myAccountPage }) => {
    await cartPage.seedProduct(FULLSTACK_COURSE.id);
    await myAccountPage.goto();
    await myAccountPage.login(env.shopManager.username, env.shopManager.password);
    await expect(myAccountPage.logoutLink).toBeVisible();

    await cartPage.goto();

    await expect(cartPage.productRows).toHaveCount(2);
    await expect(cartPage.quantityInput(REGEX_COURSE.name)).toHaveValue('1');
    await expect(cartPage.quantityInput(FULLSTACK_COURSE.name)).toHaveValue('1');
    await expect(cartPage.estimatedTotal).toHaveText('$81.00');
  });

  test('TC_042 Đăng xuất thì giỏ trống, giỏ của tài khoản vẫn được giữ', { tag: '@regression' }, async ({ cartPage, myAccountPage, accountCart }) => {
    await myAccountPage.goto();
    await myAccountPage.login(env.shopManager.username, env.shopManager.password);
    await expect(myAccountPage.logoutLink).toBeVisible();
    await cartPage.goto();
    await expect(cartPage.quantityInput(REGEX_COURSE.name)).toHaveValue('1');

    await myAccountPage.goto();
    await myAccountPage.logout();
    await expect(myAccountPage.loginForm).toBeVisible();

    await cartPage.goto();
    await expect(cartPage.emptyHeading).toBeVisible();
    await accountCart.cartPage.goto();
    await expect(accountCart.cartPage.quantityInput(REGEX_COURSE.name)).toHaveValue('1');
  });
});
