import type { Cookie, Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

/** Trang /my-account/ của storefront: form đăng nhập và dashboard tài khoản. */
export class MyAccountPage extends BasePage {
  readonly path = '/my-account/';
  readonly ordersPath = '/my-account/orders/';

  readonly loginForm: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly showPasswordButton: Locator;
  readonly hidePasswordButton: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly rememberMeLabel: Locator;
  readonly loginButton: Locator;
  readonly lostPasswordLink: Locator;
  readonly errorMessage: Locator;
  readonly logoutConfirmation: Locator;
  readonly greeting: Locator;
  readonly ordersHeading: Locator;
  readonly accountNavigation: Locator;
  readonly logoutLink: Locator;
  readonly currentMenuItem: Locator;
  readonly notFoundHeading: Locator;
  readonly registerForm: Locator;
  readonly registerEmailInput: Locator;
  readonly registerButton: Locator;

  constructor(page: Page) {
    super(page);
    this.loginForm = page.locator('form.woocommerce-form-login');
    // Accessible name thực tế: "Username or email address Required" / "Password Required".
    this.usernameInput = this.loginForm.getByRole('textbox', { name: 'Username or email address' });
    this.passwordInput = this.loginForm.getByRole('textbox', { name: 'Password' });
    this.showPasswordButton = this.loginForm.getByRole('button', { name: 'Show password' });
    this.hidePasswordButton = this.loginForm.getByRole('button', { name: 'Hide password' });
    // Theme ẩn input thật (0x0, opacity 0): dùng checkbox để kiểm tra trạng thái, bấm qua label.
    this.rememberMeCheckbox = this.loginForm.getByRole('checkbox', { name: 'Remember me' });
    this.rememberMeLabel = this.loginForm.getByText('Remember me');
    this.loginButton = this.loginForm.getByRole('button', { name: 'Log in' });
    this.lostPasswordLink = this.loginForm.getByRole('link', { name: 'Lost your password?' });
    this.errorMessage = page.getByRole('alert');
    this.logoutConfirmation = page.getByRole('alert').filter({ hasText: 'log out' });
    this.greeting = page.getByRole('paragraph').filter({ hasText: /^\s*Hello/ });
    this.ordersHeading = page.getByRole('heading', { name: 'Orders', level: 1 });
    this.accountNavigation = page.getByRole('navigation', { name: 'Account pages' });
    this.logoutLink = this.accountNavigation.getByRole('link', { name: 'Log out' });
    this.currentMenuItem = this.accountNavigation.locator('[aria-current="page"]');
    this.notFoundHeading = page.getByRole('heading', { name: 'Oops! That page can’t be found.' });
    this.registerForm = page.locator('form.woocommerce-form-register');
    this.registerEmailInput = this.registerForm.getByRole('textbox', { name: 'Email address' });
    this.registerButton = this.registerForm.getByRole('button', { name: 'Register' });
  }

  menuLink(name: string): Locator {
    return this.accountNavigation.getByRole('link', { name, exact: true });
  }

  /** Link trong nội dung Dashboard, VD "recent orders". */
  dashboardLink(name: string): Locator {
    return this.page.getByRole('main').getByRole('link', { name, exact: true });
  }

  heading(name: string): Locator {
    return this.page.getByRole('heading', { name, level: 1, exact: true });
  }

  async gotoPath(path: string): Promise<void> {
    await this.page.goto(path);
  }

  async register(email: string): Promise<void> {
    await this.registerEmailInput.fill(email);
    await this.registerButton.click();
  }

  async gotoOrders(): Promise<void> {
    await this.page.goto(this.ordersPath);
  }

  async fillCredentials(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
  }

  async login(username: string, password: string): Promise<void> {
    await this.fillCredentials(username, password);
    await this.loginButton.click();
  }

  async loginWithEnter(username: string, password: string): Promise<void> {
    await this.fillCredentials(username, password);
    await this.passwordInput.press('Enter');
  }

  async toggleRememberMe(): Promise<void> {
    await this.rememberMeLabel.click();
  }

  async logout(): Promise<void> {
    await this.logoutLink.click();
  }

  /** Mở URL đăng xuất không có `_wpnonce`, giống link giả mạo từ bên ngoài. */
  async gotoLogoutWithoutNonce(): Promise<void> {
    await this.page.goto('/my-account/customer-logout/');
  }

  /** Cookie phiên đăng nhập của WordPress; `expires` = -1 nghĩa là hết khi đóng trình duyệt. */
  async getLoginCookie(): Promise<Cookie | undefined> {
    const cookies = await this.page.context().cookies();
    return cookies.find(({ name }) => name.startsWith('wordpress_logged_in_'));
  }
}
