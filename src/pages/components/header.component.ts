import type { Locator, Page } from '@playwright/test';

/** Header dùng chung cho mọi trang storefront. */
export class HeaderComponent {
  readonly accountLink: Locator;
  /** Icon giỏ hàng; tên link chính là tổng số lượng sản phẩm. */
  readonly cartLink: Locator;

  constructor(page: Page) {
    this.accountLink = page.getByRole('link', { name: 'Your account' });
    this.cartLink = page.getByRole('banner').getByRole('link', { name: /^\d+$/ });
  }

  async openAccount(): Promise<void> {
    await this.accountLink.click();
  }
}
