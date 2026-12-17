# Hướng dẫn Page Object

## Quy tắc (ví dụ thật: `src/pages/my-account.page.ts`, `src/pages/admin-dashboard.page.ts`)
- File `src/pages/<kebab>.page.ts`, class `<Pascal>Page` kế thừa `BasePage`, khai báo `path`.
- Locator `readonly`, khởi tạo trong constructor; locator phụ thuộc tham số → method trả `Locator`.
- Method là hành động nghiệp vụ, trả `Promise<void>` hoặc dữ liệu; **không** chứa `expect`.
- Phần dùng chung nhiều trang (header, mini-cart) → `src/pages/components/<kebab>.component.ts`.

## Khung mẫu — chỉ minh họa cấu trúc, role/name phải lấy từ snapshot thật
```ts
import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ProductListPage extends BasePage {
  readonly path = '/shop/';
  readonly searchInput: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByRole('searchbox', { name: '<accessible name từ snapshot>' });
  }

  /** Locator động theo tham số. */
  productLink(name: string): Locator {
    return this.page.getByRole('link', { name, exact: true });
  }

  /** Hành động nghiệp vụ — không assert ở đây. */
  async search(keyword: string): Promise<void> {
    await this.searchInput.fill(keyword);
    await this.searchInput.press('Enter');
  }
}
```

## Đăng ký fixture (`src/fixtures/index.ts`)
```ts
type PageFixtures = { /* ... */ productListPage: ProductListPage };
productListPage: async ({ page }, use) => { await use(new ProductListPage(page)); },
```
