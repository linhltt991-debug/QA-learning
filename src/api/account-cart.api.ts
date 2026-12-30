import type { APIRequestContext } from '@playwright/test';
import { getRestNonce } from './rest-nonce';

export type CartItem = { id: number; quantity: number };

/** Giỏ hàng của tài khoản đang đăng nhập, qua WooCommerce Store API. */
export class AccountCartApi {
  constructor(private readonly request: APIRequestContext) {}

  async getItems(): Promise<CartItem[]> {
    return (await this.load()).items;
  }

  /** Thay toàn bộ giỏ bằng `items`. */
  async setItems(items: CartItem[]): Promise<void> {
    const { headers } = await this.load();
    const cleared = await this.request.delete('/wp-json/wc/store/v1/cart/items', { headers });
    if (!cleared.ok()) throw new Error(`Cannot clear cart: HTTP ${cleared.status()}`);
    for (const { id, quantity } of items) {
      const added = await this.request.post('/wp-json/wc/store/v1/cart/add-item', { headers, data: { id, quantity } });
      if (!added.ok()) throw new Error(`Cannot add product ${id}: HTTP ${added.status()}`);
    }
  }

  private async load(): Promise<{ items: CartItem[]; headers: Record<string, string> }> {
    const restNonce = await getRestNonce(this.request);
    const response = await this.request.get('/wp-json/wc/store/v1/cart', { headers: { 'X-WP-Nonce': restNonce } });
    if (!response.ok()) throw new Error(`Cannot read cart: HTTP ${response.status()}`);
    const { items } = (await response.json()) as { items: CartItem[] };
    return {
      items: items.map(({ id, quantity }) => ({ id, quantity })),
      headers: { 'X-WP-Nonce': restNonce, Nonce: response.headers()['nonce'] ?? '' },
    };
  }
}
