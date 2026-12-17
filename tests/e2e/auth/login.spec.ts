import { test, expect, guestState } from '../../../src/fixtures';
import { unregisteredUsername } from '../../../src/data/users';
import { env } from '../../../src/utils/env';

// Test case: TC_login (Google Sheets, Drive test-manual)
test.describe('Đăng nhập tại /my-account/', () => {
  test.use(guestState);

  test.beforeEach(async ({ myAccountPage }) => {
    await myAccountPage.goto();
  });

  test('TC_001 Đăng nhập thành công bằng tài khoản Shop Manager', { tag: '@smoke' }, async ({ myAccountPage }) => {
    const { username, password } = env.shopManager;

    await myAccountPage.login(username, password);

    await expect(myAccountPage.logoutLink).toBeVisible();
    await expect(myAccountPage.loginForm).toBeHidden();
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
});
