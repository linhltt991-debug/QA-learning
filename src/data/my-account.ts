/** Dữ liệu test cho khu vực My account (sheet Test data của TC_my-account). */

export const ACCOUNT_SECTIONS = [
  { menu: 'Orders', path: '/my-account/orders/', heading: 'Orders' },
  { menu: 'Downloads', path: '/my-account/downloads/', heading: 'Downloads' },
  { menu: 'Addresses', path: '/my-account/edit-address/', heading: 'Addresses' },
  { menu: 'Payment methods', path: '/my-account/payment-methods/', heading: 'Payment methods' },
  { menu: 'Account details', path: '/my-account/edit-account/', heading: 'Account details' },
] as const;

export type Address = {
  firstName: string;
  lastName: string;
  country: string;
  street: string;
  city: string;
  state?: string;
  postcode?: string;
};

export const US_ADDRESS = {
  firstName: 'qa_bill',
  lastName: 'qa_last',
  country: 'US',
  street: '1 qa street',
  city: 'Los Angeles',
  state: 'CA',
  postcode: '90001',
} satisfies Address;

export const VN_ADDRESS = {
  firstName: 'qa_ship',
  lastName: 'qa_last',
  country: 'VN',
  street: '2 qa duong',
  city: 'Ha Noi',
} satisfies Address;

/** Tên sản phẩm có sẵn trên Dev, dùng để tạo đơn test. */
export const ORDER_PRODUCT = 'Regular Expression cho Tester tiếng Việt';

/** Đơn có thật của khách hàng khác trên Dev — chỉ dùng để kiểm tra bị chặn xem. */
export const OTHER_CUSTOMER_ORDER_ID = '1300';
export const NON_EXISTENT_ORDER_ID = '999999';
