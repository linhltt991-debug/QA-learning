import { test, expect } from '../../../src/fixtures';
import { env } from '../../../src/utils/env';

// Test case: TC_my-account (Google Sheets, Drive test-manual)
// Chỉ dùng mật khẩu giả: không bao giờ gửi mật khẩu thật kèm mật khẩu mới hợp lệ.
// Chạy tuần tự vì TC_028 đổi tên, các test khác kiểm tra tên không đổi.
test.describe.configure({ mode: 'default' });
// Giữ tài khoản dùng chung: phiên khác mở trang cùng lúc sẽ lấy mất thông báo của test này.
test.use({ holdProfile: true });

const NEW_PASSWORD = 'qa_New#12345';

test.describe('My account — thông tin cá nhân', () => {
  test('TC_028 Đổi First name, Last name, Display name thành công', { tag: '@regression' }, async ({ accountDetailsPage, myAccountPage, editableProfile }) => {
    expect(editableProfile).toBeDefined(); // Fixture khôi phục tên cũ sau test.
    await accountDetailsPage.goto();
    await accountDetailsPage.fillNames('qa_first', 'qa_last');
    await accountDetailsPage.displayNameInput.fill('qa_display');
    await accountDetailsPage.save();

    await expect(accountDetailsPage.successMessage).toBeVisible();
    await expect(accountDetailsPage.firstNameInput).toHaveValue('qa_first');
    await expect(accountDetailsPage.lastNameInput).toHaveValue('qa_last');
    await myAccountPage.goto();
    await expect(myAccountPage.greeting).toContainText('Hello qa_display');
  });

  test('TC_029 Hiển thị lỗi khi bỏ trống các trường bắt buộc', { tag: '@regression' }, async ({ accountDetailsPage }) => {
    await accountDetailsPage.goto();
    const email = await accountDetailsPage.getEmail();
    await accountDetailsPage.fillNames('', '');
    await accountDetailsPage.displayNameInput.fill('');
    await accountDetailsPage.emailInput.fill('');
    await accountDetailsPage.save();

    await expect(accountDetailsPage.errors).toHaveText([
      'First name is a required field.',
      'Last name is a required field.',
      'Display name is a required field.',
      'Email address is a required field.',
    ]);
    await accountDetailsPage.goto();
    await expect(accountDetailsPage.emailInput).toHaveValue(email);
    await expect(accountDetailsPage.displayNameInput).toHaveValue(env.shopManager.username);
  });

  test('TC_030 Không gửi form khi Email address sai định dạng', { tag: '@regression' }, async ({ accountDetailsPage }) => {
    await accountDetailsPage.goto();
    const email = await accountDetailsPage.getEmail();
    await accountDetailsPage.fillNames('qa_first', 'qa_last');
    await accountDetailsPage.emailInput.fill('abc');
    await accountDetailsPage.save();

    expect(await accountDetailsPage.getValidationMessage(accountDetailsPage.emailInput)).toContain('@');
    await expect(accountDetailsPage.emailInput).toHaveValue('abc');
    await accountDetailsPage.goto();
    await expect(accountDetailsPage.emailInput).toHaveValue(email);
  });

  test('TC_031 Không cho dùng email làm Display name', { tag: '@regression' }, async ({ accountDetailsPage }) => {
    await accountDetailsPage.goto();
    await accountDetailsPage.fillNames('qa_first', 'qa_last');
    await accountDetailsPage.displayNameInput.fill('qa_x@example.com');
    await accountDetailsPage.save();

    await expect(accountDetailsPage.errors).toHaveText(['Display name cannot be changed to email address due to privacy concern.']);
    await accountDetailsPage.goto();
    await expect(accountDetailsPage.displayNameInput).toHaveValue(env.shopManager.username);
  });
});

test.describe('My account — từ chối đổi mật khẩu', () => {
  test.beforeEach(async ({ accountDetailsPage }) => {
    await accountDetailsPage.goto();
    await accountDetailsPage.fillNames('qa_first', 'qa_last');
  });

  test('TC_032 Từ chối đổi mật khẩu khi Current password sai', { tag: '@regression' }, async ({ accountDetailsPage }) => {
    await accountDetailsPage.fillPasswords({ current: 'wrong-x', new: NEW_PASSWORD, confirm: NEW_PASSWORD });
    await accountDetailsPage.save();

    await expect(accountDetailsPage.errors).toHaveText(['Your current password is incorrect.']);
    await accountDetailsPage.goto();
    await expect(accountDetailsPage.firstNameInput).not.toHaveValue('qa_first');
  });

  test('TC_033 Từ chối đổi mật khẩu khi không nhập Current password', { tag: '@regression' }, async ({ accountDetailsPage }) => {
    await accountDetailsPage.fillPasswords({ new: NEW_PASSWORD, confirm: NEW_PASSWORD });
    await accountDetailsPage.save();

    await expect(accountDetailsPage.errors).toHaveText(['Please enter your current password.']);
    await accountDetailsPage.goto();
    await expect(accountDetailsPage.firstNameInput).not.toHaveValue('qa_first');
  });

  test('TC_034 Hiển thị lỗi khi chỉ nhập Current password', { tag: '@regression' }, async ({ accountDetailsPage }) => {
    await accountDetailsPage.fillPasswords({ current: 'wrong-x' });
    await accountDetailsPage.save();

    await expect(accountDetailsPage.errors).toHaveText(['Please fill out all password fields.']);
    await accountDetailsPage.goto();
    await expect(accountDetailsPage.firstNameInput).not.toHaveValue('qa_first');
  });

  test('TC_035 Hiển thị lỗi khi Confirm new password không khớp', { tag: '@regression' }, async ({ accountDetailsPage }) => {
    await accountDetailsPage.fillPasswords({ current: 'wrong-x', new: NEW_PASSWORD, confirm: 'qa_other' });
    await accountDetailsPage.save();

    await expect(accountDetailsPage.errors).toHaveText(['New passwords do not match.']);
    await accountDetailsPage.goto();
    await expect(accountDetailsPage.firstNameInput).not.toHaveValue('qa_first');
  });

  test('TC_036 Khóa nút Save changes khi mật khẩu mới quá yếu', { tag: '@regression' }, async ({ accountDetailsPage }) => {
    // Thư viện chấm độ mạnh tải sau trang: gõ lại đến khi có kết quả.
    await expect(async () => {
      await accountDetailsPage.typeNewPassword('abcd1234');
      await expect(accountDetailsPage.passwordStrength).toHaveText('Very weak - Please enter a stronger password.', { timeout: 2_000 });
    }).toPass({ timeout: 20_000 });
    await expect(accountDetailsPage.saveButton).toBeDisabled();

    await accountDetailsPage.typeNewPassword('qa_New#12345xyz');
    await expect(accountDetailsPage.passwordStrength).toHaveText('Strong');
    await expect(accountDetailsPage.saveButton).toBeEnabled();
  });
});
