import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

/** Trang /my-account/lost-password/ — yêu cầu link đặt lại mật khẩu. */
export class LostPasswordPage extends BasePage {
  readonly path = '/my-account/lost-password/';
  readonly heading: Locator;
  readonly resetButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Lost password', level: 1 });
    this.resetButton = page.getByRole('button', { name: 'Reset password' });
  }
}
