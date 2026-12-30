import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

/** Trang /my-account/orders/ — danh sách đơn của tài khoản. */
export class OrdersPage extends BasePage {
  readonly path = '/my-account/orders/';
  readonly emptyMessage: Locator;
  readonly browseProductsLink: Locator;

  constructor(page: Page) {
    super(page);
    this.emptyMessage = page.getByRole('status').filter({ hasText: 'No order has been made yet.' });
    this.browseProductsLink = page.getByRole('link', { name: 'Browse products' });
  }

  row(orderId: string): Locator {
    return this.page.getByRole('row').filter({ hasText: `#${orderId}` });
  }

  /** `exact` vì mã đơn cũng là link, tên "View order number <id>". */
  viewLink(orderId: string): Locator {
    return this.page.getByRole('link', { name: `View order ${orderId}`, exact: true });
  }

  payLink(orderId: string): Locator {
    return this.page.getByRole('link', { name: `Pay for order ${orderId}` });
  }

  cancelLink(orderId: string): Locator {
    return this.page.getByRole('link', { name: `Cancel order ${orderId}` });
  }
}
