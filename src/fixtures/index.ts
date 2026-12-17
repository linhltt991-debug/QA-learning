import { test as base, expect } from '@playwright/test';
import { AdminDashboardPage } from '../pages/admin-dashboard.page';
import { MyAccountPage } from '../pages/my-account.page';

/** Đăng ký mọi Page Object tại đây để spec nhận qua fixture, không tự `new`. */
type PageFixtures = {
  myAccountPage: MyAccountPage;
  adminDashboardPage: AdminDashboardPage;
};

export const test = base.extend<PageFixtures>({
  myAccountPage: async ({ page }, use) => {
    await use(new MyAccountPage(page));
  },
  adminDashboardPage: async ({ page }, use) => {
    await use(new AdminDashboardPage(page));
  },
});

export { expect };

/** Dùng trong spec cần trạng thái chưa đăng nhập: `test.use(guestState)`. */
export const guestState = { storageState: { cookies: [], origins: [] } };
