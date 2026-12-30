import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

/** Đơn vừa tạo, giá trị đọc từ wp-admin để đối chiếu với storefront. */
export type TestOrder = { id: string; date: string; total: string };

/** Trang tạo / sửa đơn trong wp-admin (WooCommerce > Orders). */
export class AdminOrderPage extends BasePage {
  readonly path = '/wp-admin/admin.php?page=wc-orders&action=new';
  readonly customerSelect: Locator;
  readonly dateInput: Locator;
  readonly orderTotal: Locator;
  readonly lineItems: Locator;
  readonly trashedMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.customerSelect = page.locator('#customer_user');
    this.dateInput = page.locator('input[name="order_date"]');
    this.orderTotal = page.locator('.wc-order-totals tr').filter({ hasText: 'Order Total' }).locator('.total');
    this.lineItems = page.locator('#order_line_items tr.item');
    this.trashedMessage = page.getByText('1 order moved to the Trash.');
  }

  /** Tạo đơn Pending payment (trạng thái mặc định): không trừ kho, không gửi email. */
  async createPendingOrder(customerId: string, product: string): Promise<string> {
    await this.goto();
    await this.customerSelect.evaluate((select, id) => {
      (select as HTMLSelectElement).add(new Option(id, id, true, true));
    }, customerId);
    await this.page.locator('button.add-line-item').click();
    await this.page.locator('button.add-order-item').click();
    const dialog = this.page.locator('.wc-backbone-modal-content');
    await dialog.locator('.select2-selection').first().click();
    await this.page.locator('.select2-search__field').last().pressSequentially(product);
    await this.page.locator('.select2-results__option').filter({ hasText: product }).click();
    await dialog.locator('#btn-ok').click();
    await this.lineItems.filter({ hasText: product }).waitFor();
    await this.page.locator('button.save_order').first().click();
    await this.page.waitForURL(/action=edit/);
    const id = new URL(this.page.url()).searchParams.get('id');
    if (!id) throw new Error('Created order has no id in URL');
    return id;
  }

  /** Đọc đơn đang mở; ngày theo định dạng storefront, VD "December 30, 2026". */
  async readOrder(id: string): Promise<TestOrder> {
    const date = new Date(`${await this.dateInput.inputValue()}T00:00:00Z`);
    return {
      id,
      date: date.toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' }),
      total: (await this.orderTotal.innerText()).trim(),
    };
  }

  async moveToTrash(id: string): Promise<void> {
    await this.page.goto(`/wp-admin/admin.php?page=wc-orders&action=edit&id=${id}`);
    await this.page.getByRole('link', { name: 'Move to Trash' }).click();
    await this.trashedMessage.waitFor();
  }
}
