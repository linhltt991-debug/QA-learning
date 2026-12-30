import { test, expect, guestState } from '../../../src/fixtures';
import { FULLSTACK_COURSE, NEW_IN_STORE_COURSE, NON_EXISTENT_PRODUCT_ID, REGEX_COURSE } from '../../../src/data/cart';

// Test case: TC_cart (Google Sheets, Drive test-manual)
test.describe('Giỏ hàng — sản phẩm', () => {
  test.use(guestState);

  test.describe('Thêm sản phẩm', () => {
    test('TC_001 Thêm sản phẩm vào giỏ từ trang chi tiết', { tag: '@regression' }, async ({ page, productPage, cartPage }) => {
      await productPage.gotoProduct(REGEX_COURSE.path);
      await productPage.addToCart();

      await expect(productPage.addedMessage).toContainText(`“${REGEX_COURSE.name}” has been added to your cart.`);
      await expect(productPage.header.cartLink).toHaveText('1');
      await productPage.viewCartLink.click();
      await expect(page).toHaveURL(cartPage.path);
      await expect(cartPage.productRows).toHaveCount(1);
      await expect(cartPage.quantityInput(REGEX_COURSE.name)).toHaveValue('1');
    });

    test('TC_002 Thêm nhiều sản phẩm cùng loại với số lượng tự nhập', { tag: '@regression' }, async ({ productPage, cartPage }) => {
      await productPage.gotoProduct(REGEX_COURSE.path);
      await productPage.addToCart(3);

      await expect(productPage.addedMessage).toContainText(`3 × “${REGEX_COURSE.name}” have been added to your cart.`);
      await cartPage.goto();
      await expect(cartPage.quantityInput(REGEX_COURSE.name)).toHaveValue('3');
      await expect(cartPage.estimatedTotal).toHaveText('$33.00');
    });

    test('TC_003 Cộng dồn số lượng khi thêm lại sản phẩm đã có trong giỏ', { tag: '@regression' }, async ({ productPage, cartPage }) => {
      await cartPage.seedProduct(REGEX_COURSE.id);

      await productPage.gotoProduct(REGEX_COURSE.path);
      await productPage.addToCart();
      await expect(productPage.addedMessage).toBeVisible();

      await cartPage.goto();
      await expect(cartPage.productRows).toHaveCount(1);
      await expect(cartPage.quantityInput(REGEX_COURSE.name)).toHaveValue('2');
      await expect(cartPage.estimatedTotal).toHaveText('$22.00');
    });

    test('TC_004 Không thêm gì khi mã sản phẩm trên URL không tồn tại', { tag: '@regression' }, async ({ cartPage }) => {
      await cartPage.gotoAddToCartUrl(NON_EXISTENT_PRODUCT_ID);
      await cartPage.goto();

      await expect(cartPage.emptyHeading).toBeVisible();
    });
  });

  test.describe('Hiển thị giỏ', () => {
    test('TC_005 Hiển thị đúng thông tin sản phẩm và tổng tiền', { tag: '@regression' }, async ({ cartPage }) => {
      await cartPage.seedProduct(REGEX_COURSE.id);
      await cartPage.seedProduct(FULLSTACK_COURSE.id);
      await cartPage.goto();

      await expect(cartPage.productRows).toHaveCount(2);
      for (const { name, oldPrice, price, saving } of [
        { name: REGEX_COURSE.name, oldPrice: '$16.00', price: '$11.00', saving: 'Save $5.00' },
        { name: FULLSTACK_COURSE.name, oldPrice: '$100.00', price: '$70.00', saving: 'Save $30.00' },
      ]) {
        await test.step(name, async () => {
          await expect(cartPage.row(name)).toContainText(oldPrice);
          await expect(cartPage.row(name)).toContainText(price);
          await expect(cartPage.quantityInput(name)).toHaveValue('1');
          await expect(cartPage.lineTotal(name)).toContainText(price);
          await expect(cartPage.lineTotal(name)).toContainText(saving);
        });
      }

      await expect(cartPage.estimatedTotal).toHaveText('$81.00');
      await expect(cartPage.header.cartLink).toHaveText('2');
    });

    test('TC_006 Bấm tên sản phẩm trong giỏ mở đúng trang chi tiết', { tag: '@regression' }, async ({ page, cartPage }) => {
      await cartPage.seedProduct(REGEX_COURSE.id);
      await cartPage.goto();

      await cartPage.productLink(REGEX_COURSE.name).click();

      await expect(page).toHaveURL(REGEX_COURSE.path);
    });

    test('TC_007 Hiển thị trạng thái giỏ trống', { tag: '@regression' }, async ({ page, cartPage }) => {
      await cartPage.goto();

      await expect(cartPage.emptyHeading).toBeVisible();
      await expect(cartPage.newInStoreProducts).toHaveCount(4);
      await cartPage.browseStoreLink.click();
      await expect(page).toHaveURL('/');
    });

    test('TC_008 Ảnh sản phẩm trong "New in store" mở trang chi tiết, không thêm vào giỏ', { tag: '@regression' }, async ({ page, cartPage }) => {
      await cartPage.goto();

      await cartPage.newInStoreImageLink(NEW_IN_STORE_COURSE.name).click();

      await expect(page).toHaveURL(NEW_IN_STORE_COURSE.path);
      await expect(cartPage.header.cartLink).toHaveText('0');
    });

    test('TC_009 Trang giỏ hàng không tràn ngang trên màn hình 375px', { tag: '@regression' }, async ({ page, cartPage }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await cartPage.seedProduct(REGEX_COURSE.id);
      await cartPage.seedProduct(FULLSTACK_COURSE.id);
      await cartPage.goto();

      await expect(cartPage.productRows).toHaveCount(2);
      await expect.poll(() => cartPage.hasHorizontalScroll()).toBe(false);
      await expect(cartPage.checkoutLink).toBeInViewport();
    });
  });

  test.describe('Xóa sản phẩm', () => {
    test('TC_010 Xóa 1 sản phẩm không ảnh hưởng sản phẩm còn lại', { tag: '@regression' }, async ({ cartPage }) => {
      await cartPage.seedProduct(REGEX_COURSE.id);
      await cartPage.seedProduct(FULLSTACK_COURSE.id);
      await cartPage.goto();

      await cartPage.removeButton(REGEX_COURSE.name).click();

      await expect(cartPage.row(REGEX_COURSE.name)).toBeHidden();
      await expect(cartPage.quantityInput(FULLSTACK_COURSE.name)).toHaveValue('1');
      await expect(cartPage.estimatedTotal).toHaveText('$70.00');
      await expect(cartPage.header.cartLink).toHaveText('1');
    });

    test('TC_011 Hiển thị giỏ trống khi xóa sản phẩm cuối cùng', { tag: '@regression' }, async ({ cartPage }) => {
      await cartPage.seedProduct(REGEX_COURSE.id);
      await cartPage.goto();

      await cartPage.removeButton(REGEX_COURSE.name).click();

      await expect(cartPage.emptyHeading).toBeVisible();
      await expect(cartPage.header.cartLink).toHaveText('0');
    });
  });
});
