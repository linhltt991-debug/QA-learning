import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

/** Trang /my-account/view-order/<id>/ — chi tiết một đơn. */
export class ViewOrderPage extends BasePage {
  readonly path = '/my-account/view-order/';
  readonly summary: Locator;
  readonly detailsHeading: Locator;
  readonly billingHeading: Locator;
  readonly subtotalRow: Locator;
  readonly totalRow: Locator;
  readonly invalidOrderMessage: Locator;
  readonly backToAccountLink: Locator;

  constructor(page: Page) {
    super(page);
    this.summary = page.getByRole('paragraph').filter({ hasText: 'was placed on' });
    this.detailsHeading = page.getByRole('heading', { name: 'Order details' });
    this.billingHeading = page.getByRole('heading', { name: 'Billing address' });
    this.subtotalRow = page.getByRole('row', { name: /^Subtotal:/ });
    this.totalRow = page.getByRole('row', { name: /^Total:/ });
    this.invalidOrderMessage = page.getByRole('alert').filter({ hasText: 'Invalid order.' });
    this.backToAccountLink = this.invalidOrderMessage.getByRole('link', { name: 'My account' });
  }

  pathOf(orderId: string): string {
    return `${this.path}${orderId}/`;
  }

  async gotoOrder(orderId: string): Promise<void> {
    await this.page.goto(this.pathOf(orderId));
  }

  heading(orderId: string): Locator {
    return this.page.getByRole('heading', { name: `Order #${orderId}`, level: 1 });
  }

  productRow(product: string): Locator {
    return this.page.getByRole('row').filter({ hasText: product });
  }
}
