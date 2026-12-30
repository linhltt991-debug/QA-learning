import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

/** Trang /my-account/edit-address/ — xem Billing và Shipping address. */
export class AddressesPage extends BasePage {
  readonly path = '/my-account/edit-address/';
  readonly billingAddress: Locator;
  readonly shippingAddress: Locator;
  readonly addBillingLink: Locator;
  readonly editBillingLink: Locator;
  readonly addShippingLink: Locator;
  readonly editShippingLink: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);
    const section = (name: string) =>
      page.locator('.woocommerce-Address').filter({ has: page.getByRole('heading', { name }) });
    this.billingAddress = section('Billing address');
    this.shippingAddress = section('Shipping address');
    this.addBillingLink = page.getByRole('link', { name: 'Add Billing address' });
    this.editBillingLink = page.getByRole('link', { name: 'Edit Billing address' });
    this.addShippingLink = page.getByRole('link', { name: 'Add Shipping address' });
    this.editShippingLink = page.getByRole('link', { name: 'Edit Shipping address' });
    this.successMessage = page.getByRole('alert').filter({ hasText: 'Address changed successfully.' });
  }
}
