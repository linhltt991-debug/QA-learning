import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

/** Trang /my-account/payment-methods/. */
export class PaymentMethodsPage extends BasePage {
  readonly path = '/my-account/payment-methods/';
  readonly emptyMessage: Locator;
  readonly addLink: Locator;
  readonly addUnavailableMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.emptyMessage = page.getByRole('status').filter({ hasText: 'No saved methods found.' });
    this.addLink = page.getByRole('link', { name: 'Add payment method' });
    this.addUnavailableMessage = page.getByRole('status').filter({ hasText: 'New payment methods' });
  }
}
