import { test as setup, expect } from '../src/fixtures';
import { env } from '../src/utils/env';

/**
 * Đăng nhập một lần bằng tài khoản Shop Manager và lưu phiên vào `.auth/`.
 * Project `chromium` tái sử dụng phiên này qua `storageState`.
 */
setup('authenticate as shop manager', async ({ page, myAccountPage }) => {
  const { username, password } = env.shopManager;

  await myAccountPage.goto();
  await myAccountPage.login(username, password);
  await expect(myAccountPage.logoutLink).toBeVisible();

  await page.context().storageState({ path: env.authFile });
});
