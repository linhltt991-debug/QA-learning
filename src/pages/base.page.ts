import type { Locator, Page } from '@playwright/test';

/**
 * Lớp cha cho mọi Page Object.
 * Mỗi page con khai báo `path` (tương đối so với baseURL) và các locator của riêng nó.
 */
export abstract class BasePage {
  abstract readonly path: string;

  constructor(protected readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  /** Trang có bị tràn ngang so với viewport không. */
  async hasHorizontalScroll(): Promise<boolean> {
    return this.page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  }

  /** Thông báo của trình duyệt khi ô nhập không hợp lệ; chuỗi rỗng nếu hợp lệ. */
  async getValidationMessage(input: Locator): Promise<string> {
    return input.evaluate((element) => (element as HTMLInputElement).validationMessage);
  }
}
