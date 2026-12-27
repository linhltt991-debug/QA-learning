import type { Locator, Page } from '@playwright/test';

/** Header dùng chung cho mọi trang storefront. */
export class HeaderComponent {
  readonly accountLink: Locator;

  constructor(page: Page) {
    this.accountLink = page.getByRole('link', { name: 'Your account' });
  }

  async openAccount(): Promise<void> {
    await this.accountLink.click();
  }
}
