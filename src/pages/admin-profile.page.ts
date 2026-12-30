import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export type ProfileFields = Record<string, string>;

/**
 * Trang /wp-admin/profile.php — dùng để chuẩn bị và khôi phục hồ sơ của tài khoản test,
 * vì storefront không cho xóa trắng địa chỉ và First/Last name.
 */
export class AdminProfilePage extends BasePage {
  readonly path = '/wp-admin/profile.php';
  readonly form: Locator;
  readonly userIdInput: Locator;
  readonly updateButton: Locator;
  readonly updatedMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.form = page.locator('#your-profile');
    this.userIdInput = page.locator('#user_id');
    this.updateButton = page.getByRole('button', { name: 'Update Profile' });
    this.updatedMessage = page.locator('#message').filter({ hasText: 'Profile updated.' });
  }

  async getUserId(): Promise<string> {
    return this.userIdInput.inputValue();
  }

  /** Tên, Display name và mọi trường địa chỉ; không gồm email đăng nhập, mật khẩu. */
  async readFields(): Promise<ProfileFields> {
    return this.form.evaluate((form) => {
      const fields = [...(form as HTMLFormElement).elements] as HTMLInputElement[];
      return Object.fromEntries(
        fields
          .filter(({ name }) => /^(first_name|last_name|display_name|billing_|shipping_)/.test(name))
          .map(({ name, value }) => [name, value]),
      );
    });
  }

  /** Gán thẳng giá trị vì Country/State trong wp-admin là widget do script dựng. */
  async updateFields(values: ProfileFields): Promise<void> {
    await this.form.evaluate((form, entries) => {
      for (const [name, value] of entries) {
        const field = (form as HTMLFormElement).elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | null;
        if (!field) throw new Error(`Profile field not found: ${name}`);
        if (field instanceof HTMLSelectElement && ![...field.options].some((option) => option.value === value)) {
          field.add(new Option(value, value));
        }
        field.value = value;
      }
    }, Object.entries(values));
    await this.updateButton.click();
    await this.updatedMessage.waitFor();
  }
}
