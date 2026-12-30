import { test, expect, guestState } from '../../../src/fixtures';
import { REGEX_COURSE } from '../../../src/data/cart';

const { id, name } = REGEX_COURSE;

// Test case: TC_cart (Google Sheets, Drive test-manual)
test.describe('Giỏ hàng — số lượng', () => {
  test.use(guestState);

  test.describe('Nút tăng / giảm', () => {
    test('TC_012 Tăng số lượng cập nhật đúng tiền và được lưu lại', { tag: '@regression' }, async ({ cartPage }) => {
      await cartPage.seedProduct(id);
      await cartPage.goto();

      await cartPage.increaseButton(name).click();

      await expect(cartPage.estimatedTotal).toHaveText('$22.00');
      await expect(cartPage.quantityInput(name)).toHaveValue('2');
      await expect(cartPage.lineTotal(name)).toContainText('$22.00');
      await expect(cartPage.lineTotal(name)).toContainText('Save $10.00');
      await expect(cartPage.header.cartLink).toHaveText('2');
      await cartPage.reload();
      await expect(cartPage.quantityInput(name)).toHaveValue('2');
      await expect(cartPage.estimatedTotal).toHaveText('$22.00');
    });

    test('TC_013 Giảm số lượng cập nhật đúng tiền', { tag: '@regression' }, async ({ cartPage }) => {
      await cartPage.seedProduct(id, 3);
      await cartPage.goto();

      await cartPage.reduceButton(name).click();

      await expect(cartPage.estimatedTotal).toHaveText('$22.00');
      await expect(cartPage.quantityInput(name)).toHaveValue('2');
      await expect(cartPage.lineTotal(name)).toContainText('$22.00');
      await expect(cartPage.header.cartLink).toHaveText('2');
    });

    test('TC_014 Nút giảm bị khóa khi số lượng là 1', { tag: '@regression' }, async ({ cartPage }) => {
      await cartPage.seedProduct(id);
      await cartPage.goto();

      await expect(cartPage.quantityInput(name)).toHaveValue('1');
      await expect(cartPage.reduceButton(name)).toBeDisabled();
    });

    test('TC_015 Tính đúng khi bấm nút tăng nhiều lần liên tiếp', { tag: '@regression' }, async ({ cartPage }) => {
      await cartPage.seedProduct(id);
      await cartPage.goto();

      await cartPage.increaseButton(name).click({ clickCount: 4, delay: 50 });

      await expect(cartPage.estimatedTotal).toHaveText('$55.00');
      await expect(cartPage.quantityInput(name)).toHaveValue('5');
      await expect(cartPage.header.cartLink).toHaveText('5');
    });
  });

  test.describe('Nhập số lượng', () => {
    test.beforeEach(async ({ cartPage }) => {
      await cartPage.seedProduct(id, 3);
      await cartPage.goto();
      await expect(cartPage.estimatedTotal).toHaveText('$33.00');
    });

    test('TC_016 Nhập được số lượng tối đa 9999', { tag: '@regression' }, async ({ cartPage }) => {
      await cartPage.enterQuantity(name, '9999');

      await expect(cartPage.estimatedTotal).toHaveText('$109,989.00');
      await expect(cartPage.quantityInput(name)).toHaveValue('9999');
      await expect(cartPage.notices).toHaveCount(0);
      await cartPage.reload();
      await expect(cartPage.quantityInput(name)).toHaveValue('9999');
    });

    test('TC_017 Số lượng vượt 9999 tự về 9999', { tag: '@regression' }, async ({ cartPage }) => {
      await cartPage.enterQuantity(name, '10000');

      await expect(cartPage.estimatedTotal).toHaveText('$109,989.00');
      await expect(cartPage.quantityInput(name)).toHaveValue('9999');
      await expect(cartPage.notices).toHaveCount(0);
      await cartPage.reload();
      await expect(cartPage.quantityInput(name)).toHaveValue('9999');
    });

    test('TC_018 Nhập số lượng 0 tự về 1, không xóa sản phẩm', { tag: '@regression' }, async ({ cartPage }) => {
      await cartPage.enterQuantity(name, '0');

      await expect(cartPage.estimatedTotal).toHaveText('$11.00');
      await expect(cartPage.quantityInput(name)).toHaveValue('1');
      await expect(cartPage.notices).toHaveCount(0);
      await cartPage.reload();
      await expect(cartPage.quantityInput(name)).toHaveValue('1');
    });

    test('TC_019 Nhập số lượng âm tự về 1', { tag: '@regression' }, async ({ cartPage }) => {
      await cartPage.enterQuantity(name, '-1');

      await expect(cartPage.estimatedTotal).toHaveText('$11.00');
      await expect(cartPage.quantityInput(name)).toHaveValue('1');
      await expect(cartPage.notices).toHaveCount(0);
      await cartPage.reload();
      await expect(cartPage.quantityInput(name)).toHaveValue('1');
    });

    test('TC_020 Bỏ trống số lượng tự về 1', { tag: '@regression' }, async ({ cartPage }) => {
      await cartPage.enterQuantity(name, '');

      await expect(cartPage.estimatedTotal).toHaveText('$11.00');
      await expect(cartPage.quantityInput(name)).toHaveValue('1');
      await expect(cartPage.notices).toHaveCount(0);
      await cartPage.reload();
      await expect(cartPage.quantityInput(name)).toHaveValue('1');
    });

    test('TC_021 Số lượng thập phân 1.5 được làm tròn thành 2', { tag: '@regression' }, async ({ cartPage }) => {
      await cartPage.enterQuantity(name, '1.5');

      await expect(cartPage.estimatedTotal).toHaveText('$22.00');
      await expect(cartPage.quantityInput(name)).toHaveValue('2');
      await expect(cartPage.notices).toHaveCount(0);
      await cartPage.reload();
      await expect(cartPage.quantityInput(name)).toHaveValue('2');
    });
  });

  test('TC_022 Thêm 10000 sản phẩm qua URL chỉ nhận 9999', { tag: '@regression' }, async ({ cartPage }) => {
    await cartPage.gotoAddToCartUrl(id, 10_000);

    await expect(cartPage.addedMessage).toContainText(`10000 × “${name}” have been added to your cart.`);
    await cartPage.goto();
    await expect(cartPage.quantityInput(name)).toHaveValue('9999');
  });

  test('TC_023 Giữ số lượng cũ khi mất kết nối lúc tăng số lượng', { tag: '@regression' }, async ({ page, context, cartPage }) => {
    await cartPage.seedProduct(id);
    await cartPage.goto();
    await expect(cartPage.estimatedTotal).toHaveText('$11.00');

    await context.setOffline(true);
    const failedUpdate = page.waitForEvent('requestfailed', (request) => request.url().includes('/wc/store/v1/'));
    await cartPage.increaseButton(name).click();
    await failedUpdate;

    await expect(cartPage.quantityInput(name)).toHaveValue('1');
    await expect(cartPage.estimatedTotal).toHaveText('$11.00');
    await expect(cartPage.notices).toHaveCount(0);
    await context.setOffline(false);
    await cartPage.reload();
    await expect(cartPage.quantityInput(name)).toHaveValue('1');
  });
});
