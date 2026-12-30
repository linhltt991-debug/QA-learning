import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { HeaderComponent } from './components/header.component';

/** Trang /cart/ (WooCommerce Cart block). */
export class CartPage extends BasePage {
  readonly path = '/cart/';
  readonly header: HeaderComponent;

  readonly productRows: Locator;
  readonly estimatedTotal: Locator;
  readonly checkoutLink: Locator;
  readonly payPalButton: Locator;

  readonly addCouponsButton: Locator;
  readonly couponInput: Locator;
  readonly applyCouponButton: Locator;
  readonly couponError: Locator;

  /** Thông báo trong trang, gồm cả thông báo nổi ở góc. */
  readonly notices: Locator;
  /** Thông báo sau khi thêm sản phẩm bằng URL `?add-to-cart=`. */
  readonly addedMessage: Locator;

  readonly emptyHeading: Locator;
  readonly browseStoreLink: Locator;
  readonly newInStoreProducts: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    // Lúc đang tải, bảng có các dòng giả không có ô số lượng.
    this.productRows = page
      .getByRole('table', { name: 'Products in cart' })
      .getByRole('row')
      .filter({ has: page.getByRole('spinbutton') });
    this.estimatedTotal = page.locator('.wc-block-components-totals-footer-item .wc-block-components-totals-item__value');
    this.checkoutLink = page.getByRole('link', { name: 'Proceed to Checkout' });
    this.payPalButton = page.getByRole('button', { name: 'Pay with PayPal' });
    this.addCouponsButton = page.getByRole('button', { name: 'Add coupons' });
    this.couponInput = page.getByRole('textbox', { name: 'Enter code' });
    this.applyCouponButton = page.getByRole('button', { name: 'Apply', exact: true });
    this.couponError = page.locator('.wp-block-woocommerce-cart-totals-block').getByRole('alert');
    this.notices = page.locator('.wc-block-components-notice-banner, .wc-block-components-notice-snackbar');
    this.addedMessage = page.getByRole('alert');
    this.emptyHeading = page.getByRole('heading', { name: 'Your cart is currently empty!' });
    this.browseStoreLink = page.getByRole('link', { name: 'Browse store' });
    this.newInStoreProducts = page.getByRole('main').locator('.wc-block-grid__product');
  }

  row(product: string): Locator {
    return this.productRows.filter({ hasText: product });
  }

  lineTotal(product: string): Locator {
    return this.row(product).locator('.wc-block-cart-item__total');
  }

  productLink(product: string): Locator {
    return this.row(product).getByRole('link', { name: product });
  }

  quantityInput(product: string): Locator {
    return this.page.getByRole('spinbutton', { name: `Quantity of ${product} in your cart.` });
  }

  increaseButton(product: string): Locator {
    return this.page.getByRole('button', { name: `Increase quantity of ${product}` });
  }

  reduceButton(product: string): Locator {
    return this.page.getByRole('button', { name: `Reduce quantity of ${product}` });
  }

  removeButton(product: string): Locator {
    return this.page.getByRole('button', { name: `Remove ${product} from cart` });
  }

  /** Dòng "Subtotal" hoặc "Discount" — chỉ có khi đang áp coupon. */
  totalsValue(label: 'Subtotal' | 'Discount'): Locator {
    return this.page
      .locator('.wc-block-components-totals-item')
      .filter({ has: this.page.getByText(label, { exact: true }) })
      .locator('.wc-block-components-totals-item__value');
  }

  removeCouponButton(code: string): Locator {
    return this.page.getByRole('button', { name: `Remove coupon "${code}"` });
  }

  newInStoreImageLink(product: string): Locator {
    return this.newInStoreProducts.filter({ hasText: product }).getByRole('link').filter({ has: this.page.locator('.wc-block-grid__product-image') });
  }

  /** Mở URL thêm sản phẩm vào giỏ, như khi bấm link quảng cáo. */
  async gotoAddToCartUrl(productId: number, quantity = 1): Promise<void> {
    await this.page.goto(`/?add-to-cart=${productId}&quantity=${quantity}`);
  }

  /** Chuẩn bị dữ liệu: thêm sản phẩm vào giỏ của phiên hiện tại mà không mở trang. */
  async seedProduct(productId: number, quantity = 1): Promise<void> {
    const response = await this.page.request.get(`/?add-to-cart=${productId}&quantity=${quantity}`);
    if (!response.ok()) throw new Error(`Cannot add product ${productId}: HTTP ${response.status()}`);
  }

  /** Nhập số lượng rồi rời khỏi ô để trang nhận giá trị. */
  async enterQuantity(product: string, quantity: string): Promise<void> {
    await this.quantityInput(product).fill(quantity);
    await this.quantityInput(product).press('Tab');
  }

  async openCouponForm(): Promise<void> {
    await this.addCouponsButton.click();
    await this.couponInput.waitFor();
  }

  /** Form coupon tự đóng sau khi áp thành công nên mỗi lần áp đều mở lại. */
  async applyCoupon(code: string): Promise<void> {
    await this.openCouponForm();
    await this.couponInput.fill(code);
    await this.applyCouponButton.click();
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }
}
