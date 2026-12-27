import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

/** Trang /my-account/edit-account/ — chỉ xem được khi đã đăng nhập. */
export class AccountDetailsPage extends BasePage {
  readonly path = '/my-account/edit-account/';
  readonly emailInput: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByRole('textbox', { name: 'Email address' });
  }

  async getEmail(): Promise<string> {
    return this.emailInput.inputValue();
  }
}
