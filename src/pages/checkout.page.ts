import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

/** Trang /checkout/; tự chuyển về /cart/ khi giỏ trống. */
export class CheckoutPage extends BasePage {
  readonly path = '/checkout/';
  readonly heading: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Checkout', level: 1, exact: true });
  }
}
