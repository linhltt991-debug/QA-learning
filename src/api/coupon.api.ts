import { randomUUID } from 'node:crypto';
import type { APIRequestContext } from '@playwright/test';
import { getRestNonce } from './rest-nonce';

export type CouponData = {
  discount_type: 'percent' | 'fixed_cart';
  amount: string;
  date_expires?: string;
  minimum_amount?: string;
  individual_use?: boolean;
};

/** Tạo và xóa coupon qua WooCommerce REST API bằng phiên Shop Manager. */
export class CouponApi {
  private readonly createdIds: number[] = [];

  constructor(private readonly request: APIRequestContext) {}

  /** Tạo coupon với mã `qa_` duy nhất, trả về mã. */
  async create(data: CouponData): Promise<string> {
    const code = `qa_${Date.now()}_${randomUUID().slice(0, 4)}`;
    const response = await this.request.post('/wp-json/wc/v3/coupons', {
      headers: { 'X-WP-Nonce': await getRestNonce(this.request) },
      data: { code, ...data },
    });
    if (!response.ok()) throw new Error(`Cannot create coupon: HTTP ${response.status()}`);
    this.createdIds.push(((await response.json()) as { id: number }).id);
    return code;
  }

  /** Xóa hẳn các coupon do chính đối tượng này tạo. */
  async deleteCreated(): Promise<void> {
    if (this.createdIds.length === 0) return;
    const headers = { 'X-WP-Nonce': await getRestNonce(this.request) };
    for (const id of this.createdIds) {
      const response = await this.request.delete(`/wp-json/wc/v3/coupons/${id}?force=true`, { headers });
      if (!response.ok()) throw new Error(`Cannot delete coupon ${id}: HTTP ${response.status()}`);
    }
  }
}
