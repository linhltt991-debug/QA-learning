import { test, expect } from '../../../src/fixtures';

// Test case: TC_admin-dashboard (Google Sheets, Drive test-manual)
// Spec này dùng phiên Shop Manager đã lưu bởi tests/auth.setup.ts.
test.describe('Trang quản trị cho Shop Manager', () => {
  test('TC_001 Shop Manager truy cập được Dashboard và các menu WooCommerce', { tag: '@smoke' }, async ({ adminDashboardPage }) => {
    await adminDashboardPage.goto();

    await expect(adminDashboardPage.heading).toBeVisible();
    for (const menu of ['WooCommerce', 'Products', 'Analytics', 'Marketing']) {
      await expect(adminDashboardPage.menuItem(menu)).toBeVisible();
    }
  });
});
