import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { HeaderComponent } from './components/header.component';

/** Trang chi tiết sản phẩm /product/<slug>/. */
export class ProductPage extends BasePage {
  readonly path = '/product/';
  readonly header: HeaderComponent;
  readonly quantityInput: Locator;
  readonly addToCartButton: Locator;
  readonly addedMessage: Locator;
  readonly viewCartLink: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.quantityInput = page.getByRole('spinbutton', { name: 'Product quantity' });
    this.addToCartButton = page.getByRole('main').getByRole('button', { name: 'Add to cart', exact: true });
    this.addedMessage = page.getByRole('alert');
    this.viewCartLink = this.addedMessage.getByRole('link', { name: 'View cart' });
  }

  async gotoProduct(path: string): Promise<void> {
    await this.page.goto(path);
  }

  async addToCart(quantity?: number): Promise<void> {
    if (quantity !== undefined) await this.quantityInput.fill(String(quantity));
    await this.addToCartButton.click();
  }
}
