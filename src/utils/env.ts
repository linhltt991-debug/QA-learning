import { config } from 'dotenv';

config({ quiet: true });

export type EnvName = 'dev' | 'prod';

const DEFAULT_URLS: Record<EnvName, string> = {
  dev: 'https://e-commerce-dev.hoctest.com',
  prod: 'https://e-commerce.hoctest.com',
};

function readEnvName(): EnvName {
  const value = (process.env.TEST_ENV ?? 'dev').toLowerCase();
  if (value !== 'dev' && value !== 'prod') {
    throw new Error(`TEST_ENV="${value}" is invalid. Use "dev" or "prod".`);
  }
  return value;
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing env variable ${name}. Copy .env.example to .env and fill it in.`);
  }
  return value;
}

const name = readEnvName();

export const env = {
  name,
  isProd: name === 'prod',
  baseURL: process.env[`BASE_URL_${name.toUpperCase()}`] ?? DEFAULT_URLS[name],
  /** Phiên đăng nhập đã lưu, tách riêng theo môi trường. */
  authFile: `.auth/shop-manager-${name}.json`,
  /** Đọc lazily để test guest vẫn chạy được khi chưa khai báo mật khẩu. */
  get shopManager() {
    return {
      username: required('SHOP_MANAGER_USERNAME'),
      password: required('SHOP_MANAGER_PASSWORD'),
    };
  },
};
