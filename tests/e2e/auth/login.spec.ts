import { test, expect, guestState } from '../../../src/fixtures';
import { env } from '../../../src/utils/env';

// Test case: TC_login (Google Sheets, Drive test-manual)
// Các test đăng nhập thật bằng tài khoản Shop Manager. Test không cần đăng nhập thật: login-form.spec.ts.
// Chạy tuần tự: WordPress làm mất phiên khi cùng một tài khoản đăng nhập nhiều nơi cùng lúc.
test.describe.configure({ mode: 'default' });

test.describe('Đăng nhập và đăng xuất tại /my-account/', () => {
  // Mỗi test tự đăng nhập phiên riêng, không đăng xuất phiên dùng chung trong .auth/.
  test.use(guestState);

  test.describe('Đăng nhập hợp lệ', () => {
    // Các test này kiểm tra "Hello <username>": không chạy khi test khác đang đổi Display name.
    test.use({ holdProfile: true });

    test.beforeEach(async ({ myAccountPage }) => {
      await myAccountPage.goto();
    });

    test('TC_001 Đăng nhập thành công bằng tài khoản Shop Manager', { tag: '@smoke' }, async ({ myAccountPage }) => {
      const { username, password } = env.shopManager;

      await myAccountPage.login(username, password);

      await expect(myAccountPage.logoutLink).toBeVisible();
      await expect(myAccountPage.loginForm).toBeHidden();
    });

    test('TC_005 Đăng nhập thành công bằng email của tài khoản', { tag: '@smoke' }, async ({ context, myAccountPage, accountDetailsPage }) => {
      const { username, password } = env.shopManager;
      // Lấy email từ chính tài khoản để không ghi email vào code, rồi trở lại trạng thái khách.
      await myAccountPage.login(username, password);
      await expect(myAccountPage.logoutLink).toBeVisible();
      await accountDetailsPage.goto();
      const email = await accountDetailsPage.getEmail();
      expect(email).toContain('@');
      await context.clearCookies();
      await myAccountPage.goto();

      await myAccountPage.login(email, password);

      await expect(myAccountPage.greeting).toContainText(`Hello ${username}`);
      await expect(myAccountPage.logoutLink).toBeVisible();
    });

    test('TC_006 Đăng nhập bằng phím Enter', { tag: '@regression' }, async ({ myAccountPage }) => {
      const { username, password } = env.shopManager;

      await myAccountPage.loginWithEnter(username, password);

      await expect(myAccountPage.logoutLink).toBeVisible();
    });

    test('TC_007 Username không phân biệt chữ hoa, chữ thường', { tag: '@regression' }, async ({ myAccountPage }) => {
      const { username, password } = env.shopManager;

      await myAccountPage.login(username.toUpperCase(), password);

      await expect(myAccountPage.greeting).toContainText(`Hello ${username}`);
    });

    test('TC_008 Tự cắt khoảng trắng ở đầu và cuối Username', { tag: '@regression' }, async ({ myAccountPage }) => {
      const { username, password } = env.shopManager;

      await myAccountPage.login(`  ${username}  `, password);

      await expect(myAccountPage.greeting).toContainText(`Hello ${username}`);
    });
  });

  test.describe('Remember me', () => {
    test('TC_015 Không chọn Remember me thì phiên chỉ tồn tại đến khi đóng trình duyệt', { tag: '@regression' }, async ({ myAccountPage }) => {
      const { username, password } = env.shopManager;
      await myAccountPage.goto();
      await expect(myAccountPage.rememberMeCheckbox).not.toBeChecked();

      await myAccountPage.login(username, password);
      await expect(myAccountPage.logoutLink).toBeVisible();

      const cookie = await myAccountPage.getLoginCookie();
      expect(cookie?.expires).toBe(-1);
    });

    test('TC_016 Chọn Remember me thì phiên được giữ khoảng 14 ngày', { tag: '@regression' }, async ({ myAccountPage }) => {
      const { username, password } = env.shopManager;
      await myAccountPage.goto();
      await myAccountPage.toggleRememberMe();
      await expect(myAccountPage.rememberMeCheckbox).toBeChecked();

      await myAccountPage.login(username, password);
      await expect(myAccountPage.logoutLink).toBeVisible();

      const cookie = await myAccountPage.getLoginCookie();
      const daysLeft = ((cookie?.expires ?? 0) - Date.now() / 1000) / 86_400;
      expect(daysLeft).toBeGreaterThan(14);
      expect(daysLeft).toBeLessThan(15);
    });
  });

  test.describe('Chuyển hướng', () => {
    test('TC_018 Vào đúng trang Orders sau khi đăng nhập', { tag: '@regression' }, async ({ page, myAccountPage }) => {
      const { username, password } = env.shopManager;
      await myAccountPage.gotoOrders();
      await expect(myAccountPage.loginForm).toBeVisible();

      await myAccountPage.login(username, password);

      await expect(myAccountPage.ordersHeading).toBeVisible();
      await expect(page).toHaveURL(myAccountPage.ordersPath);
    });
  });

  test.describe('Đăng xuất', () => {
    test.beforeEach(async ({ myAccountPage }) => {
      const { username, password } = env.shopManager;
      await myAccountPage.goto();
      await myAccountPage.login(username, password);
      await expect(myAccountPage.logoutLink).toBeVisible();
    });

    test('TC_020 Đăng xuất từ menu tài khoản', { tag: '@smoke' }, async ({ page, myAccountPage }) => {
      await myAccountPage.logout();

      await expect(myAccountPage.loginForm).toBeVisible();
      await expect(myAccountPage.accountNavigation).toBeHidden();
      await expect(page).toHaveURL(myAccountPage.path);
    });

    test('TC_021 Không vào lại được trang cần đăng nhập sau khi đăng xuất', { tag: '@smoke' }, async ({ page, myAccountPage, adminDashboardPage }) => {
      await myAccountPage.logout();
      await expect(myAccountPage.loginForm).toBeVisible();

      await page.goBack();
      await expect(myAccountPage.logoutLink).toBeHidden();

      await adminDashboardPage.goto();
      await expect(page).toHaveURL(/\/wp-login\.php\?redirect_to=/);
      await expect(adminDashboardPage.heading).toBeHidden();
    });

    test('TC_022 Đăng xuất bằng URL thiếu mã xác nhận phải hỏi lại', { tag: '@regression' }, async ({ myAccountPage }) => {
      await myAccountPage.gotoLogoutWithoutNonce();

      await expect(myAccountPage.logoutConfirmation).toHaveText('Are you sure you want to log out? Confirm and log out');
      await expect(myAccountPage.logoutLink).toBeVisible();
    });
  });
});
