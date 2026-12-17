import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

/** Trang /my-account/ của storefront: form đăng nhập và dashboard tài khoản. */
export class MyAccountPage extends BasePage {
  readonly path = '/my-account/';

  readonly loginForm: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly accountNavigation: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    super(page);
    this.loginForm = page.locator('form.woocommerce-form-login');
    // Accessible name thực tế: "Username or email address Required" / "Password Required".
    this.usernameInput = this.loginForm.getByRole('textbox', { name: 'Username or email address' });
    this.passwordInput = this.loginForm.getByRole('textbox', { name: 'Password' });
    this.rememberMeCheckbox = this.loginForm.getByRole('checkbox', { name: 'Remember me' });
    this.loginButton = this.loginForm.getByRole('button', { name: 'Log in' });
    this.errorMessage = page.getByRole('alert');
    this.accountNavigation = page.getByRole('navigation', { name: 'Account pages' });
    this.logoutLink = this.accountNavigation.getByRole('link', { name: 'Log out' });
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
