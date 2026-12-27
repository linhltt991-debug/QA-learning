import { test as base, expect } from '@playwright/test';
import { AccountDetailsPage } from '../pages/account-details.page';
import { AdminDashboardPage } from '../pages/admin-dashboard.page';
import { HomePage } from '../pages/home.page';
import { LostPasswordPage } from '../pages/lost-password.page';
import { MyAccountPage } from '../pages/my-account.page';

/** Đăng ký mọi Page Object tại đây để spec nhận qua fixture, không tự `new`. */
type PageFixtures = {
  myAccountPage: MyAccountPage;
  adminDashboardPage: AdminDashboardPage;
  accountDetailsPage: AccountDetailsPage;
  homePage: HomePage;
  lostPasswordPage: LostPasswordPage;
};

export const test = base.extend<PageFixtures>({
  myAccountPage: async ({ page }, use) => {
    await use(new MyAccountPage(page));
  },
  adminDashboardPage: async ({ page }, use) => {
    await use(new AdminDashboardPage(page));
  },
  accountDetailsPage: async ({ page }, use) => {
    await use(new AccountDetailsPage(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  lostPasswordPage: async ({ page }, use) => {
    await use(new LostPasswordPage(page));
  },
});

export { expect };

/** Dùng trong spec cần trạng thái chưa đăng nhập: `test.use(guestState)`. */
export const guestState = { storageState: { cookies: [], origins: [] } };
