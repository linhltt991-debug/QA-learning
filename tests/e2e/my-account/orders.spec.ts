import { test, expect, guestState } from '../../../src/fixtures';
import { NON_EXISTENT_ORDER_ID, ORDER_PRODUCT, OTHER_CUSTOMER_ORDER_ID } from '../../../src/data/my-account';

// Test case: TC_my-account (Google Sheets, Drive test-manual)
// TC_015 (hủy đơn) chạy thủ công: mỗi lần hủy hệ thống gửi một email "Cancelled order".
// Chạy tuần tự: TC_011 cần tài khoản không có đơn, các test khác tạo đơn cho cùng tài khoản.
test.describe.configure({ mode: 'default' });
// Giữ tài khoản dùng chung: phiên khác mở trang cùng lúc sẽ lấy mất thông báo của test này.
test.use({ holdProfile: true });

test.describe('My account — đơn hàng', () => {
  test('TC_009 Danh sách đơn hiển thị đúng thông tin đơn của tài khoản', { tag: '@regression' }, async ({ ordersPage, pendingOrder }) => {
    await ordersPage.goto();

    const row = ordersPage.row(pendingOrder.id);
    await expect(row).toContainText(pendingOrder.date);
    await expect(row).toContainText('Pending payment');
    await expect(row).toContainText(`${pendingOrder.total} for 1 item`);
    await expect(ordersPage.payLink(pendingOrder.id)).toBeVisible();
    await expect(ordersPage.viewLink(pendingOrder.id)).toBeVisible();
    await expect(ordersPage.cancelLink(pendingOrder.id)).toBeVisible();
  });

  test('TC_010 Chi tiết đơn hiển thị đúng sản phẩm, tổng tiền, trạng thái', { tag: '@regression' }, async ({ page, ordersPage, viewOrderPage, pendingOrder }) => {
    await ordersPage.goto();

    await ordersPage.viewLink(pendingOrder.id).click();

    await expect(page).toHaveURL(viewOrderPage.pathOf(pendingOrder.id));
    await expect(viewOrderPage.heading(pendingOrder.id)).toBeVisible();
    await expect(viewOrderPage.summary).toContainText('is currently Pending payment');
    await expect(viewOrderPage.productRow(ORDER_PRODUCT)).toContainText(/×\s*1/);
    await expect(viewOrderPage.subtotalRow).toContainText(pendingOrder.total);
    await expect(viewOrderPage.totalRow).toContainText(pendingOrder.total);
  });

  test('TC_011 Hiển thị thông báo khi chưa có đơn hàng', { tag: '@regression' }, async ({ ordersPage }) => {
    await ordersPage.goto();

    await expect(ordersPage.emptyMessage).toBeVisible();
    await expect(ordersPage.browseProductsLink).toBeVisible();
  });

  test('TC_012 Không xem được đơn hàng của người khác', { tag: '@regression' }, async ({ viewOrderPage }) => {
    await viewOrderPage.gotoOrder(OTHER_CUSTOMER_ORDER_ID);

    await expect(viewOrderPage.invalidOrderMessage).toBeVisible();
    await expect(viewOrderPage.detailsHeading).toBeHidden();
    await expect(viewOrderPage.totalRow).toBeHidden();
    await expect(viewOrderPage.billingHeading).toBeHidden();
  });

  test('TC_014 Hiển thị lỗi khi mã đơn không tồn tại', { tag: '@regression' }, async ({ viewOrderPage }) => {
    await viewOrderPage.gotoOrder(NON_EXISTENT_ORDER_ID);

    await expect(viewOrderPage.invalidOrderMessage).toBeVisible();
    await expect(viewOrderPage.backToAccountLink).toBeVisible();
  });

  test('TC_016 Nút Pay mở trang thanh toán của đúng đơn', { tag: '@regression' }, async ({ page, ordersPage, payOrderPage, pendingOrder }) => {
    await ordersPage.goto();

    await ordersPage.payLink(pendingOrder.id).click();

    await expect(page).toHaveURL(new RegExp(`${payOrderPage.path}${pendingOrder.id}/`));
    await expect(payOrderPage.heading).toBeVisible();
    await expect(payOrderPage.productRow(ORDER_PRODUCT)).toBeVisible();
    await expect(payOrderPage.totalRow).toContainText(pendingOrder.total);
    for (const method of ['PayPal', 'Direct bank transfer', 'Cash on delivery']) {
      await expect(payOrderPage.paymentMethods).toContainText(method);
    }
  });
});

test.describe('My account — đơn hàng khi là khách', () => {
  test.use(guestState);

  test('TC_013 Khách không xem được chi tiết đơn hàng qua URL', { tag: '@regression' }, async ({ myAccountPage, viewOrderPage }) => {
    await viewOrderPage.gotoOrder(OTHER_CUSTOMER_ORDER_ID);

    await expect(myAccountPage.loginForm).toBeVisible();
    await expect(viewOrderPage.detailsHeading).toBeHidden();
  });
});
