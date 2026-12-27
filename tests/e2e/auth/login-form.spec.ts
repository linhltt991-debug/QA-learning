import { test, expect, guestState } from '../../../src/fixtures';
import { unregisteredUsername } from '../../../src/data/users';

// Test case: TC_login (Google Sheets, Drive test-manual)
// Các test không đăng nhập thật nên chạy song song được.
// Không test sai mật khẩu với username có thật để tránh khóa tài khoản dùng chung.
test.describe('Form Login tại /my-account/', () => {
  test.use(guestState);

  test.describe('Kiểm tra đầu vào', () => {
    test.beforeEach(async ({ myAccountPage }) => {
      await myAccountPage.goto();
    });

    test('TC_002 Hiển thị lỗi khi username chưa đăng ký', { tag: '@smoke' }, async ({ myAccountPage }) => {
      const username = unregisteredUsername();

      await myAccountPage.login(username, 'any-password');

      await expect(myAccountPage.errorMessage).toContainText(`The username ${username} is not registered`);
      await expect(myAccountPage.logoutLink).toBeHidden();
    });

    test('TC_003 Hiển thị lỗi khi bỏ trống Username', { tag: '@regression' }, async ({ myAccountPage }) => {
      await myAccountPage.login('', 'any-password');

      await expect(myAccountPage.errorMessage).toHaveText('Error: Username is required.');
      await expect(myAccountPage.logoutLink).toBeHidden();
    });

    test('TC_004 Hiển thị lỗi khi bỏ trống Password', { tag: '@regression' }, async ({ myAccountPage }) => {
      await myAccountPage.login(unregisteredUsername(), '');

      await expect(myAccountPage.errorMessage).toHaveText('Error: The password field is empty.');
      await expect(myAccountPage.logoutLink).toBeHidden();
    });

    test('TC_009 Hiển thị lỗi khi bỏ trống cả Username và Password', { tag: '@regression' }, async ({ myAccountPage }) => {
      await myAccountPage.login('', '');

      await expect(myAccountPage.errorMessage).toHaveCount(1);
      await expect(myAccountPage.errorMessage).toHaveText('Error: Username is required.');
      await expect(myAccountPage.logoutLink).toBeHidden();
    });

    test('TC_010 Hiển thị lỗi khi Username chỉ có khoảng trắng', { tag: '@regression' }, async ({ myAccountPage }) => {
      await myAccountPage.login('   ', 'any-password');

      await expect(myAccountPage.errorMessage).toHaveText('Error: Username is required.');
      await expect(myAccountPage.logoutLink).toBeHidden();
    });

    test('TC_011 Hiển thị lỗi khi email chưa đăng ký', { tag: '@regression' }, async ({ myAccountPage }) => {
      await myAccountPage.login(`${unregisteredUsername()}@example.com`, 'any-password');

      await expect(myAccountPage.errorMessage).toHaveText('Unknown email address. Check again or try your username.');
      await expect(myAccountPage.logoutLink).toBeHidden();
    });

    test('TC_012 Giữ lại Username và xóa Password sau khi đăng nhập lỗi', { tag: '@regression' }, async ({ myAccountPage }) => {
      const username = unregisteredUsername();

      await myAccountPage.login(username, 'any-password');

      await expect(myAccountPage.errorMessage).toBeVisible();
      await expect(myAccountPage.usernameInput).toHaveValue(username);
      await expect(myAccountPage.passwordInput).toHaveValue('');
    });

    test('TC_013 Không thực thi mã HTML/JavaScript nhập vào Username', { tag: '@regression' }, async ({ page, myAccountPage }) => {
      const dialogs: string[] = [];
      page.on('dialog', async (dialog) => {
        dialogs.push(dialog.message());
        await dialog.dismiss();
      });

      await myAccountPage.login('<img src=x onerror=alert(1)>', 'any-password');

      await expect(myAccountPage.errorMessage).toHaveText('Error: The username field is empty.');
      await expect(myAccountPage.logoutLink).toBeHidden();
      expect(dialogs).toEqual([]);
    });
  });

  test.describe('Hiện / ẩn mật khẩu và giao diện', () => {
    test('TC_014 Hiện và ẩn mật khẩu bằng nút trong ô Password', { tag: '@regression' }, async ({ myAccountPage }) => {
      await myAccountPage.goto();
      await myAccountPage.passwordInput.fill('any-password');

      await myAccountPage.showPasswordButton.click();
      await expect(myAccountPage.passwordInput).toHaveAttribute('type', 'text');

      await myAccountPage.hidePasswordButton.click();
      await expect(myAccountPage.passwordInput).toHaveAttribute('type', 'password');
      await expect(myAccountPage.showPasswordButton).toBeVisible();
    });

    test('TC_023 Form Login hiển thị đủ trên màn hình rộng 375px', { tag: '@regression' }, async ({ page, myAccountPage }) => {
      await page.setViewportSize({ width: 375, height: 812 });

      await myAccountPage.goto();

      await expect(myAccountPage.loginButton).toBeVisible();
      await expect.poll(() => myAccountPage.hasHorizontalScroll()).toBe(false);
    });
  });

  test.describe('Điều hướng', () => {
    test('TC_017 Mở trang đăng nhập từ icon tài khoản trên header', { tag: '@regression' }, async ({ page, homePage, myAccountPage }) => {
      await homePage.goto();

      await homePage.header.openAccount();

      await expect(page).toHaveURL(myAccountPage.path);
      await expect(myAccountPage.loginForm).toBeVisible();
    });

    test('TC_019 Link Lost your password? mở trang quên mật khẩu', { tag: '@regression' }, async ({ page, myAccountPage, lostPasswordPage }) => {
      await myAccountPage.goto();

      await myAccountPage.lostPasswordLink.click();

      await expect(page).toHaveURL(lostPasswordPage.path);
      await expect(lostPasswordPage.heading).toBeVisible();
      await expect(lostPasswordPage.resetButton).toBeVisible();
    });
  });
});
