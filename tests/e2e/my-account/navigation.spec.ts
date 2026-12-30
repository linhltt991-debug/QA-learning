import { test, expect, guestState } from '../../../src/fixtures';
import { ACCOUNT_SECTIONS } from '../../../src/data/my-account';

// Test case: TC_my-account (Google Sheets, Drive test-manual)
test.describe('My account — phân quyền khách', () => {
  test.use(guestState);

  test('TC_001 Khách không xem được các trang con của My account', { tag: '@smoke' }, async ({ myAccountPage }) => {
    for (const { path } of ACCOUNT_SECTIONS) {
      await test.step(path, async () => {
        await myAccountPage.gotoPath(path);
        await expect(myAccountPage.loginForm).toBeVisible();
        await expect(myAccountPage.accountNavigation).toBeHidden();
      });
    }
  });
});

test.describe('My account — điều hướng và trạng thái trống', () => {
  // Giữ tài khoản dùng chung: mở trang lúc test khác đang lưu sẽ lấy mất thông báo của test đó.
  test.use({ holdProfile: true });

  test('TC_002 Menu tài khoản mở đúng trang', { tag: '@regression' }, async ({ page, myAccountPage }) => {
    await myAccountPage.goto();

    for (const { menu, path, heading } of [...ACCOUNT_SECTIONS, { menu: 'Dashboard', path: myAccountPage.path, heading: 'My account' }]) {
      await test.step(menu, async () => {
        await myAccountPage.menuLink(menu).click();
        await expect(page).toHaveURL(path);
        await expect(myAccountPage.heading(heading)).toBeVisible();
        await expect(myAccountPage.currentMenuItem).toHaveText(menu);
      });
    }
  });

  test('TC_003 3 link trong nội dung Dashboard mở đúng trang', { tag: '@regression' }, async ({ page, myAccountPage }) => {
    const links = [
      { name: 'recent orders', path: '/my-account/orders/' },
      { name: 'shipping and billing addresses', path: '/my-account/edit-address/' },
      { name: 'edit your password and account details', path: '/my-account/edit-account/' },
    ];

    for (const { name, path } of links) {
      await test.step(name, async () => {
        await myAccountPage.goto();
        await myAccountPage.dashboardLink(name).click();
        await expect(page).toHaveURL(path);
      });
    }
  });

  test('TC_004 Hiển thị thông báo khi chưa có file tải về', { tag: '@regression' }, async ({ downloadsPage }) => {
    await downloadsPage.goto();

    await expect(downloadsPage.emptyMessage).toBeVisible();
    await expect(downloadsPage.browseProductsLink).toBeVisible();
  });

  test('TC_005 Hiển thị thông báo khi chưa lưu phương thức thanh toán', { tag: '@regression' }, async ({ paymentMethodsPage }) => {
    await paymentMethodsPage.goto();

    await expect(paymentMethodsPage.emptyMessage).toBeVisible();
    await expect(paymentMethodsPage.addLink).toBeVisible();
  });

  test('TC_006 Thông báo chỉ thêm được phương thức thanh toán khi checkout', { tag: '@regression' }, async ({ paymentMethodsPage }) => {
    await paymentMethodsPage.goto();

    await paymentMethodsPage.addLink.click();

    await expect(paymentMethodsPage.addUnavailableMessage).toHaveText(
      'New payment methods can only be added during checkout. Please contact us if you require assistance.',
    );
  });

  test('TC_007 Trang con không tồn tại hiển thị trang 404', { tag: '@regression' }, async ({ myAccountPage }) => {
    await myAccountPage.gotoPath('/my-account/khong-ton-tai/');

    await expect(myAccountPage.notFoundHeading).toBeVisible();
  });

  test('TC_008 Các trang My account không tràn ngang trên màn hình 375px', { tag: '@regression' }, async ({ page, myAccountPage }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    for (const path of ['/my-account/', '/my-account/orders/', '/my-account/edit-address/billing/', '/my-account/edit-account/']) {
      await test.step(path, async () => {
        await myAccountPage.gotoPath(path);
        await expect(myAccountPage.accountNavigation).toBeVisible();
        await expect.poll(() => myAccountPage.hasHorizontalScroll()).toBe(false);
      });
    }
  });
});
