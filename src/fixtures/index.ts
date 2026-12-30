import { test as base, expect } from '@playwright/test';
import { AccountCartApi } from '../api/account-cart.api';
import { CouponApi, type CouponData } from '../api/coupon.api';
import { ORDER_PRODUCT } from '../data/my-account';
import { AccountDetailsPage } from '../pages/account-details.page';
import { AddressFormPage } from '../pages/address-form.page';
import { AddressesPage } from '../pages/addresses.page';
import { AdminDashboardPage } from '../pages/admin-dashboard.page';
import { AdminOrderPage, type TestOrder } from '../pages/admin-order.page';
import { AdminProfilePage } from '../pages/admin-profile.page';
import { CartPage } from '../pages/cart.page';
import { CheckoutPage } from '../pages/checkout.page';
import { DownloadsPage } from '../pages/downloads.page';
import { HomePage } from '../pages/home.page';
import { LostPasswordPage } from '../pages/lost-password.page';
import { MyAccountPage } from '../pages/my-account.page';
import { OrdersPage } from '../pages/orders.page';
import { PayOrderPage } from '../pages/pay-order.page';
import { PaymentMethodsPage } from '../pages/payment-methods.page';
import { ProductPage } from '../pages/product.page';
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
  cartPage: CartPage;
  /** Trang giỏ hàng ở tab thứ hai của cùng phiên trình duyệt. */
  otherTabCartPage: CartPage;
  productPage: ProductPage;
  checkoutPage: CheckoutPage;
};

type AccountCart = {
  /** Giỏ hàng mở bằng phiên đăng nhập riêng, không phụ thuộc phiên của `page`. */
  cartPage: CartPage;
  setItems: AccountCartApi['setItems'];
};

type DataFixtures = {
  /**
   * `test.use({ holdProfile: true })`: giữ tài khoản dùng chung cho riêng test này.
   * Cần cho mọi test đăng nhập thật hoặc mở trang storefront bằng tài khoản này: hồ sơ, giỏ hàng và cả
   * thông báo ("Address changed successfully.") đều lưu theo tài khoản, phiên khác mở trang sẽ lấy mất.
   */
  holdProfile: boolean;
  profileHold: void;
  /** Hồ sơ đã xóa trắng địa chỉ để test ghi vào; tự khôi phục giá trị gốc sau test. Chỉ chạy trên Dev. */
  editableProfile: AdminProfilePage;
  /** Đơn Pending payment của tài khoản test; tự chuyển vào Trash sau test. Chỉ chạy trên Dev. */
  pendingOrder: TestOrder;
  /** Email của tài khoản Shop Manager, đọc từ site để không ghi vào code. */
  shopManagerEmail: string;
  /** Tạo coupon tạm, trả về mã; tự xóa sau test. Chỉ chạy trên Dev. */
  createCoupon: (data: CouponData) => Promise<string>;
  /** Giỏ của tài khoản, đã làm trống; tự trả lại như cũ sau test. Dùng cùng `holdProfile`. Chỉ chạy trên Dev. */
  accountCart: AccountCart;
};

const LOCK_TIMEOUT = 180_000;

function assertDev(fixture: string): void {
  if (env.isProd) throw new Error(`Fixture "${fixture}" changes data and must not run on Prod.`);
}

/** Khóa tài khoản dùng chung, trừ khi test đã giữ khóa qua `holdProfile`. */
async function withAccount(alreadyHeld: boolean, action: () => Promise<void>): Promise<void> {
  if (alreadyHeld) await action();
  else await withProfileLock(action);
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
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  otherTabCartPage: async ({ context }, use) => {
    await use(new CartPage(await context.newPage()));
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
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
    async ({ context, holdProfile }, use) => {
      assertDev('editableProfile');
      await withAccount(holdProfile, async () => {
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
  shopManagerEmail: [
    async ({ browser, baseURL, holdProfile }, use) => {
      let email = '';
      await withAccount(holdProfile, async () => {
        const context = await browser.newContext({ baseURL, storageState: env.authFile });
        const accountDetails = new AccountDetailsPage(await context.newPage());
        await accountDetails.goto();
        email = await accountDetails.getEmail();
        await context.close();
      });
      await use(email);
    },
    { timeout: LOCK_TIMEOUT },
  ],
  createCoupon: async ({ playwright, baseURL }, use) => {
    assertDev('createCoupon');
    const request = await playwright.request.newContext({ baseURL, storageState: env.authFile });
    const coupons = new CouponApi(request);
    try {
      await use((data) => coupons.create(data));
    } finally {
      await coupons.deleteCreated();
      await request.dispose();
    }
  },
  accountCart: async ({ browser, baseURL }, use) => {
    assertDev('accountCart');
    const context = await browser.newContext({ baseURL, storageState: env.authFile });
    const api = new AccountCartApi(context.request);
    const original = await api.getItems();
    try {
      await api.setItems([]);
      await use({ cartPage: new CartPage(await context.newPage()), setItems: (items) => api.setItems(items) });
    } finally {
      await api.setItems(original);
      expect(await api.getItems(), 'Giỏ của tài khoản phải được khôi phục').toEqual(original);
      await context.close();
    }
  },
});

export { expect };

/** Dùng trong spec cần trạng thái chưa đăng nhập: `test.use(guestState)`. */
export const guestState = { storageState: { cookies: [], origins: [] } };
