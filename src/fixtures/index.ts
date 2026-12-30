import { test as base, expect } from '@playwright/test';
import { ORDER_PRODUCT } from '../data/my-account';
import { AccountDetailsPage } from '../pages/account-details.page';
import { AddressFormPage } from '../pages/address-form.page';
import { AddressesPage } from '../pages/addresses.page';
import { AdminDashboardPage } from '../pages/admin-dashboard.page';
import { AdminOrderPage, type TestOrder } from '../pages/admin-order.page';
import { AdminProfilePage } from '../pages/admin-profile.page';
import { DownloadsPage } from '../pages/downloads.page';
import { HomePage } from '../pages/home.page';
import { LostPasswordPage } from '../pages/lost-password.page';
import { MyAccountPage } from '../pages/my-account.page';
import { OrdersPage } from '../pages/orders.page';
import { PayOrderPage } from '../pages/pay-order.page';
import { PaymentMethodsPage } from '../pages/payment-methods.page';
import { ViewOrderPage } from '../pages/view-order.page';
import { env } from '../utils/env';
import { withProfileLock } from '../utils/profile-lock';

/** Đăng ký mọi Page Object tại đây để spec nhận qua fixture, không tự `new`. */
type PageFixtures = {
  myAccountPage: MyAccountPage;
  adminDashboardPage: AdminDashboardPage;
  accountDetailsPage: AccountDetailsPage;
  homePage: HomePage;
  lostPasswordPage: LostPasswordPage;
  ordersPage: OrdersPage;
  viewOrderPage: ViewOrderPage;
  payOrderPage: PayOrderPage;
  downloadsPage: DownloadsPage;
  paymentMethodsPage: PaymentMethodsPage;
  addressesPage: AddressesPage;
  billingFormPage: AddressFormPage;
  shippingFormPage: AddressFormPage;
};

type DataFixtures = {
  /** `test.use({ holdProfile: true })`: test chỉ đọc nhưng cần hồ sơ tài khoản không đổi trong lúc chạy. */
  holdProfile: boolean;
  profileHold: void;
  /** Hồ sơ đã xóa trắng địa chỉ để test ghi vào; tự khôi phục giá trị gốc sau test. Chỉ chạy trên Dev. */
  editableProfile: AdminProfilePage;
  /** Đơn Pending payment của tài khoản test; tự chuyển vào Trash sau test. Chỉ chạy trên Dev. */
  pendingOrder: TestOrder;
  /** Email của tài khoản Shop Manager, đọc từ site để không ghi vào code. */
  shopManagerEmail: string;
};

const LOCK_TIMEOUT = 180_000;

function assertDev(fixture: string): void {
  if (env.isProd) throw new Error(`Fixture "${fixture}" changes data and must not run on Prod.`);
}

export const test = base.extend<PageFixtures & DataFixtures>({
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
  ordersPage: async ({ page }, use) => {
    await use(new OrdersPage(page));
  },
  viewOrderPage: async ({ page }, use) => {
    await use(new ViewOrderPage(page));
  },
  payOrderPage: async ({ page }, use) => {
    await use(new PayOrderPage(page));
  },
  downloadsPage: async ({ page }, use) => {
    await use(new DownloadsPage(page));
  },
  paymentMethodsPage: async ({ page }, use) => {
    await use(new PaymentMethodsPage(page));
  },
  addressesPage: async ({ page }, use) => {
    await use(new AddressesPage(page));
  },
  billingFormPage: async ({ page }, use) => {
    await use(new AddressFormPage(page, 'billing'));
  },
  shippingFormPage: async ({ page }, use) => {
    await use(new AddressFormPage(page, 'shipping'));
  },

  holdProfile: [false, { option: true }],
  profileHold: [
    async ({ holdProfile }, use) => {
      if (holdProfile) await withProfileLock(() => use());
      else await use();
    },
    { auto: true, timeout: LOCK_TIMEOUT },
  ],
  editableProfile: [
    async ({ context }, use) => {
      assertDev('editableProfile');
      await withProfileLock(async () => {
        const page = await context.newPage();
        const profile = new AdminProfilePage(page);
        await profile.goto();
        const original = await profile.readFields();
        // WooCommerce tự điền email tài khoản vào billing_email nên không tính là đã có địa chỉ.
        const filled = Object.keys(original).filter(
          (name) => /^(billing|shipping)_/.test(name) && name !== 'billing_email' && original[name],
        );
        try {
          if (filled.length > 0) await profile.updateFields(Object.fromEntries(filled.map((name) => [name, ''])));
          await use(profile);
        } finally {
          await profile.goto();
          await profile.updateFields(original);
          expect(await profile.readFields(), 'Hồ sơ phải được khôi phục').toEqual(original);
          await page.close();
        }
      });
    },
    { timeout: LOCK_TIMEOUT },
  ],
  pendingOrder: [
    async ({ context }, use) => {
      assertDev('pendingOrder');
      const page = await context.newPage();
      const profile = new AdminProfilePage(page);
      await profile.goto();
      const customerId = await profile.getUserId();
      const adminOrder = new AdminOrderPage(page);
      const id = await adminOrder.createPendingOrder(customerId, ORDER_PRODUCT);
      try {
        await use(await adminOrder.readOrder(id));
      } finally {
        await adminOrder.moveToTrash(id);
        await page.close();
      }
    },
    { timeout: 90_000 },
  ],
  shopManagerEmail: async ({ browser, baseURL }, use) => {
    const context = await browser.newContext({ baseURL, storageState: env.authFile });
    const accountDetails = new AccountDetailsPage(await context.newPage());
    await accountDetails.goto();
    const email = await accountDetails.getEmail();
    await context.close();
    await use(email);
  },
});

export { expect };

/** Dùng trong spec cần trạng thái chưa đăng nhập: `test.use(guestState)`. */
export const guestState = { storageState: { cookies: [], origins: [] } };
