import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

/** Trang /my-account/downloads/. */
export class DownloadsPage extends BasePage {
  readonly path = '/my-account/downloads/';
  readonly emptyMessage: Locator;
  readonly browseProductsLink: Locator;

  constructor(page: Page) {
    super(page);
    this.emptyMessage = page.getByRole('status').filter({ hasText: 'No downloads available yet.' });
    this.browseProductsLink = page.getByRole('link', { name: 'Browse products' });
  }
}
