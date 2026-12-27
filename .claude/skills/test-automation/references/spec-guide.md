# Hướng dẫn viết spec

## Mẫu — test cần đăng nhập Shop Manager (mặc định của project `chromium`)
```ts
import { test, expect } from '../../../src/fixtures';

// Test case: TC_<feature> (Google Sheets, Drive test-manual)
test.describe('<Tên feature>', () => {
  test('TC_001 <mô tả>', { tag: '@regression' }, async ({ somePage }) => {
    // Arrange
    await somePage.goto();
    // Act
    await somePage.doSomething('qa_value');
    // Assert
    await expect(somePage.successMessage).toContainText('<nguyên văn thông báo>');
  });
});
```

## Test ở trạng thái khách (chưa đăng nhập)
Thêm `test.use(guestState);` trong `describe` — xem `tests/e2e/auth/login.spec.ts`.

## Dữ liệu
- Secret: `env.shopManager` từ `src/utils/env.ts` — tuyệt đối không hard-code.
- Dữ liệu sinh: hàm trong `src/data/` (VD `unregisteredUsername()`), tiền tố `qa_` + timestamp.
- Tạo dữ liệu trong test hoặc `beforeEach`, dọn trong `afterEach` để chạy song song an toàn.

## Assertion
- Web-first: `toBeVisible()`, `toHaveText()`, `toContainText()`, `toHaveURL()`.
- Kiểm cả điều phải xảy ra và điều không được xảy ra (VD: có lỗi **và** vẫn chưa đăng nhập).
- Kiểm nhiều trường trên cùng một màn → `expect.soft(...)`.

## Test đang lỗi do bug sản phẩm
```ts
test.fail(true, 'BUG-<YYYYMMDD>-<NN>: <tóm tắt>');
```
Đặt ở đầu test: test báo xanh khi bug còn, báo đỏ khi bug đã sửa → nhớ gỡ dòng này.
