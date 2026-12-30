import type { Locator, Page } from '@playwright/test';
import type { Address } from '../data/my-account';
import { BasePage } from './base.page';

/** Form /my-account/edit-address/billing/ hoặc /shipping/. */
export class AddressFormPage extends BasePage {
  readonly path: string;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly countrySelect: Locator;
  readonly stateSelect: Locator;
  readonly streetInput: Locator;
  readonly cityInput: Locator;
  readonly postcodeInput: Locator;
  readonly phoneInput: Locator;
  readonly emailInput: Locator;
  readonly stateLabel: Locator;
  readonly postcodeLabel: Locator;
  readonly saveButton: Locator;
  readonly errors: Locator;

  constructor(page: Page, type: 'billing' | 'shipping') {
    super(page);
    this.path = `/my-account/edit-address/${type}/`;
    // Tên của State, Postcode đổi theo nước và Country là select2 → dùng id ổn định của WooCommerce.
    const field = (name: string) => page.locator(`#${type}_${name}`);
    const label = (name: string) => page.locator(`label[for="${type}_${name}"]`);
    this.firstNameInput = field('first_name');
    this.lastNameInput = field('last_name');
    this.countrySelect = field('country');
    this.stateSelect = field('state');
    this.streetInput = field('address_1');
    this.cityInput = field('city');
    this.postcodeInput = field('postcode');
    this.phoneInput = field('phone');
    this.emailInput = field('email');
    this.stateLabel = label('state');
    this.postcodeLabel = label('postcode');
    this.saveButton = page.getByRole('button', { name: 'Save address' });
    this.errors = page.locator('.woocommerce-error li');
  }

  async selectCountry(code: string): Promise<void> {
    await this.countrySelect.selectOption(code);
  }

  /** Chọn nước trước vì các trường phía sau thay đổi theo nước. */
  async fillAddress(address: Address): Promise<void> {
    await this.selectCountry(address.country);
    if (address.state) await this.stateSelect.selectOption(address.state);
    await this.firstNameInput.fill(address.firstName);
    await this.lastNameInput.fill(address.lastName);
    await this.streetInput.fill(address.street);
    await this.cityInput.fill(address.city);
    if (address.postcode) await this.postcodeInput.fill(address.postcode);
  }

  async save(): Promise<void> {
    await this.saveButton.click();
  }
}
