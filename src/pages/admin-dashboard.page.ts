import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

/** Trang quản trị /wp-admin/ (WordPress Dashboard) dành cho Shop Manager. */
export class AdminDashboardPage extends BasePage {
  readonly path = '/wp-admin/';

  readonly heading: Locator;
  readonly mainMenu: Locator;
  readonly toolbar: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Dashboard', level: 1 });
    this.mainMenu = page.getByRole('navigation', { name: 'Main menu' });
    this.toolbar = page.getByRole('navigation', { name: 'Toolbar' });
  }

  /**
   * Link cấp 1 trong menu trái, ví dụ "WooCommerce", "Products".
   * Kết hợp class `menu-top` để không trùng submenu cùng tên (Analytics > Products).
   */
  menuItem(name: string): Locator {
    return this.mainMenu.getByRole('link', { name, exact: true }).and(this.page.locator('a.menu-top'));
  }
}
