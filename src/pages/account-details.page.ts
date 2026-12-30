import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

/** Trang /my-account/edit-account/ — chỉ xem được khi đã đăng nhập. */
export class AccountDetailsPage extends BasePage {
  readonly path = '/my-account/edit-account/';
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly displayNameInput: Locator;
  readonly emailInput: Locator;
  readonly currentPasswordInput: Locator;
  readonly newPasswordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly passwordStrength: Locator;
  readonly saveButton: Locator;
  readonly errors: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.getByRole('textbox', { name: 'First name' });
    this.lastNameInput = page.getByRole('textbox', { name: 'Last name' });
    this.displayNameInput = page.getByRole('textbox', { name: 'Display name' });
    this.emailInput = page.getByRole('textbox', { name: 'Email address' });
    this.currentPasswordInput = page.getByRole('textbox', { name: /^Current password/ });
    this.newPasswordInput = page.getByRole('textbox', { name: /^New password/ });
    this.confirmPasswordInput = page.getByRole('textbox', { name: 'Confirm new password' });
    this.passwordStrength = page.locator('.woocommerce-password-strength');
    this.saveButton = page.getByRole('button', { name: 'Save changes' });
    this.errors = page.locator('.woocommerce-error li');
    this.successMessage = page.getByRole('alert').filter({ hasText: 'Account details changed successfully.' });
  }

  async getEmail(): Promise<string> {
    return this.emailInput.inputValue();
  }

  async fillNames(firstName: string, lastName: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
  }

  async fillPasswords(passwords: { current?: string; new?: string; confirm?: string }): Promise<void> {
    await this.currentPasswordInput.fill(passwords.current ?? '');
    await this.newPasswordInput.fill(passwords.new ?? '');
    await this.confirmPasswordInput.fill(passwords.confirm ?? '');
  }

  /** Gõ từng phím vì trang chỉ chấm độ mạnh khi có sự kiện bàn phím. */
  async typeNewPassword(password: string): Promise<void> {
    await this.newPasswordInput.fill('');
    await this.newPasswordInput.pressSequentially(password);
  }

  async save(): Promise<void> {
    await this.saveButton.click();
  }
}
