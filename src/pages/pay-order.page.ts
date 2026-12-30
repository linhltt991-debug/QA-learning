import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

/** Trang /checkout/order-pay/<id>/ — thanh toán một đơn đã có. */
export class PayOrderPage extends BasePage {
  readonly path = '/checkout/order-pay/';
  readonly heading: Locator;
  readonly totalRow: Locator;
  readonly paymentMethods: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Pay for order', level: 1 });
    this.totalRow = page.getByRole('row', { name: /^Total:/ });
    this.paymentMethods = page.locator('#payment');
  }

  productRow(product: string): Locator {
    return this.page.getByRole('row').filter({ hasText: product });
  }
}
