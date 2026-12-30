import { test, expect } from '../../../src/fixtures';
import { US_ADDRESS, VN_ADDRESS } from '../../../src/data/my-account';

// Test case: TC_my-account (Google Sheets, Drive test-manual)
// Chạy tuần tự vì cùng ghi vào một hồ sơ; `editableProfile` xóa trắng địa chỉ trước test và khôi phục sau test.
test.describe.configure({ mode: 'default' });
// Giữ tài khoản dùng chung: phiên khác mở trang cùng lúc sẽ lấy mất thông báo của test này.
test.use({ holdProfile: true });

test.describe('My account — lưu địa chỉ', () => {
  test.beforeEach(async ({ editableProfile }) => {
    // Khai báo để fixture chuẩn bị và khôi phục hồ sơ.
    expect(editableProfile).toBeDefined();
  });

  test('TC_017 Thêm Billing address thành công', { tag: '@regression' }, async ({ page, addressesPage, billingFormPage }) => {
    await addressesPage.goto();
    await addressesPage.addBillingLink.click();
    await billingFormPage.fillAddress(US_ADDRESS);
    await billingFormPage.save();

    await expect(addressesPage.successMessage).toBeVisible();
    await expect(page).toHaveURL(addressesPage.path);
    for (const text of ['qa_bill qa_last', US_ADDRESS.street, 'Los Angeles, CA 90001']) {
      await expect(addressesPage.billingAddress).toContainText(text);
    }
    await expect(addressesPage.editBillingLink).toBeVisible();
    await expect(addressesPage.addShippingLink).toBeVisible();
  });

  test('TC_018 Thêm Shipping address thành công', { tag: '@regression' }, async ({ page, addressesPage, shippingFormPage }) => {
    await addressesPage.goto();
    await addressesPage.addShippingLink.click();
    await shippingFormPage.fillAddress(VN_ADDRESS);
    await shippingFormPage.save();

    await expect(addressesPage.successMessage).toBeVisible();
    await expect(page).toHaveURL(addressesPage.path);
    for (const text of ['qa_ship qa_last', VN_ADDRESS.street, VN_ADDRESS.city, 'Vietnam']) {
      await expect(addressesPage.shippingAddress).toContainText(text);
    }
    await expect(addressesPage.editShippingLink).toBeVisible();
    await expect(addressesPage.addBillingLink).toBeVisible();
  });

  test('TC_019 Sửa Billing address không làm thay đổi Shipping address', { tag: '@regression' }, async ({ addressesPage, billingFormPage, editableProfile }) => {
    await editableProfile.updateFields({
      billing_first_name: US_ADDRESS.firstName,
      billing_last_name: US_ADDRESS.lastName,
      billing_country: US_ADDRESS.country,
      billing_state: US_ADDRESS.state,
      billing_address_1: US_ADDRESS.street,
      billing_city: US_ADDRESS.city,
      billing_postcode: US_ADDRESS.postcode,
      shipping_first_name: VN_ADDRESS.firstName,
      shipping_last_name: VN_ADDRESS.lastName,
      shipping_country: VN_ADDRESS.country,
      shipping_address_1: VN_ADDRESS.street,
      shipping_city: VN_ADDRESS.city,
    });
    await addressesPage.goto();
    const shippingBefore = await addressesPage.shippingAddress.innerText();

    await addressesPage.editBillingLink.click();
    await expect(billingFormPage.firstNameInput).toHaveValue(US_ADDRESS.firstName);
    await expect(billingFormPage.cityInput).toHaveValue(US_ADDRESS.city);
    await billingFormPage.cityInput.fill('qa_new_city');
    await billingFormPage.save();

    await expect(addressesPage.successMessage).toBeVisible();
    await expect(addressesPage.billingAddress).toContainText('qa_new_city, CA 90001');
    await expect(addressesPage.shippingAddress).toHaveText(shippingBefore, { useInnerText: true });
  });

  test('TC_026 Loại bỏ thẻ HTML nhập vào First name', { tag: '@regression' }, async ({ addressesPage, billingFormPage }) => {
    await billingFormPage.goto();
    await billingFormPage.fillAddress({ ...US_ADDRESS, firstName: '<b>qa</b>' });
    await billingFormPage.save();

    await expect(addressesPage.successMessage).toBeVisible();
    await expect(addressesPage.billingAddress).toContainText('qa qa_last');
    await expect(addressesPage.billingAddress).not.toContainText('<b>');
  });
});

test.describe('My account — kiểm tra đầu vào địa chỉ', () => {
  const REQUIRED = ['First name', 'Last name', 'Country / Region', 'Street address', 'Town / City', 'State', 'ZIP Code'];
  const requiredErrors = (fields: string[]) => fields.map((field) => `${field} is a required field.`);

  test('TC_020 Hiển thị lỗi khi bỏ trống mọi trường của Billing address', { tag: '@regression' }, async ({ billingFormPage }) => {
    await billingFormPage.goto();
    await billingFormPage.emailInput.fill('');
    await billingFormPage.save();

    await expect(billingFormPage.errors).toHaveText(requiredErrors([...REQUIRED, 'Email address']));
  });

  test('TC_021 Hiển thị lỗi khi bỏ trống mọi trường của Shipping address', { tag: '@regression' }, async ({ shippingFormPage }) => {
    await shippingFormPage.goto();
    await shippingFormPage.save();

    await expect(shippingFormPage.errors).toHaveText(requiredErrors(REQUIRED));
  });

  test('TC_022 Hiển thị lỗi khi ZIP Code sai định dạng', { tag: '@regression' }, async ({ addressesPage, billingFormPage }) => {
    await billingFormPage.goto();
    await billingFormPage.fillAddress({ ...US_ADDRESS, postcode: 'abc' });
    await billingFormPage.save();

    await expect(billingFormPage.errors).toHaveText(['Please enter a valid postcode / ZIP.']);
    await addressesPage.goto();
    await expect(addressesPage.addBillingLink).toBeVisible();
  });

  test('TC_023 Hiển thị lỗi khi Phone sai định dạng', { tag: '@regression' }, async ({ addressesPage, billingFormPage }) => {
    await billingFormPage.goto();
    await billingFormPage.fillAddress(US_ADDRESS);
    await billingFormPage.phoneInput.fill('abc');
    await billingFormPage.save();

    await expect(billingFormPage.errors).toHaveText(['Phone is not a valid phone number.']);
    await addressesPage.goto();
    await expect(addressesPage.addBillingLink).toBeVisible();
  });

  test('TC_024 Hiển thị lỗi khi Email address sai định dạng', { tag: '@regression' }, async ({ addressesPage, billingFormPage }) => {
    await billingFormPage.goto();
    await billingFormPage.fillAddress(US_ADDRESS);
    await billingFormPage.emailInput.fill('abc');
    await billingFormPage.save();

    await expect(billingFormPage.errors).toHaveText(['Email address is not a valid email address.']);
    await addressesPage.goto();
    await expect(addressesPage.addBillingLink).toBeVisible();
  });

  test('TC_025 Giữ lại dữ liệu đã nhập khi lưu địa chỉ bị lỗi', { tag: '@regression' }, async ({ billingFormPage }) => {
    await billingFormPage.goto();
    await billingFormPage.fillAddress({ ...US_ADDRESS, postcode: 'abc' });
    await billingFormPage.save();

    await expect(billingFormPage.errors).toHaveCount(1);
    await expect(billingFormPage.firstNameInput).toHaveValue(US_ADDRESS.firstName);
    await expect(billingFormPage.postcodeInput).toHaveValue('abc');
  });

  test('TC_027 Trường địa chỉ thay đổi đúng theo nước được chọn', { tag: '@regression' }, async ({ billingFormPage }) => {
    await billingFormPage.goto();

    await test.step('United States', async () => {
      await billingFormPage.selectCountry('US');
      await expect(billingFormPage.stateLabel).toContainText('State');
      await expect(billingFormPage.stateLabel).not.toContainText('optional');
      await expect(billingFormPage.postcodeLabel).toContainText('ZIP Code');
      await expect(billingFormPage.postcodeLabel).not.toContainText('optional');
    });

    await test.step('Vietnam', async () => {
      await billingFormPage.selectCountry('VN');
      await expect(billingFormPage.stateLabel).toBeHidden();
      await expect(billingFormPage.postcodeLabel).toContainText('Postcode / ZIP (optional)');
    });

    await test.step('United Kingdom', async () => {
      await billingFormPage.selectCountry('GB');
      await expect(billingFormPage.stateLabel).toContainText('County (optional)');
      await expect(billingFormPage.postcodeLabel).toContainText('Postcode');
      await expect(billingFormPage.postcodeLabel).not.toContainText('optional');
    });
  });
});
