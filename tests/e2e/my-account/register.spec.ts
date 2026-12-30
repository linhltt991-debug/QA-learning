import { test, expect, guestState } from '../../../src/fixtures';

// Test case: TC_my-account (Google Sheets, Drive test-manual)
// Chỉ kiểm tra trường hợp bị từ chối: không tạo tài khoản, không gửi email.
test.describe('My account — form Register', () => {
  test.use(guestState);

  test.beforeEach(async ({ myAccountPage }) => {
    await myAccountPage.goto();
  });

  test('TC_037 Không gửi form khi bỏ trống Email address', { tag: '@regression' }, async ({ myAccountPage }) => {
    await myAccountPage.register('');

    expect(await myAccountPage.getValidationMessage(myAccountPage.registerEmailInput)).not.toBe('');
    await expect(myAccountPage.registerEmailInput).toBeFocused();
    await expect(myAccountPage.errorMessage).toBeHidden();
  });

  test('TC_038 Không gửi form khi Email address thiếu ký tự @', { tag: '@regression' }, async ({ myAccountPage }) => {
    await myAccountPage.register('abc');

    expect(await myAccountPage.getValidationMessage(myAccountPage.registerEmailInput)).toContain('@');
    await expect(myAccountPage.registerEmailInput).toBeFocused();
    await expect(myAccountPage.errorMessage).toBeHidden();
  });

  test('TC_039 Hiển thị lỗi khi tên miền email không hợp lệ', { tag: '@regression' }, async ({ myAccountPage }) => {
    await myAccountPage.register('qa@x');

    await expect(myAccountPage.errorMessage).toHaveText('Error: Please provide a valid email address.');
    await expect(myAccountPage.logoutLink).toBeHidden();
  });

  test('TC_040 Không đăng ký được bằng email đã có tài khoản', { tag: '@regression' }, async ({ myAccountPage, shopManagerEmail }) => {
    await myAccountPage.register(shopManagerEmail);

    await expect(myAccountPage.errorMessage).toContainText(`Error: An account is already registered with ${shopManagerEmail}`);
    await expect(myAccountPage.errorMessage).toContainText('Please log in or use a different email address.');
    await expect(myAccountPage.logoutLink).toBeHidden();
  });
});
