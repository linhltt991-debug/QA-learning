/**
 * Chụp ARIA snapshot + screenshot một trang để phục vụ explore / tìm locator.
 *
 * Cách dùng:  npm run snapshot -- <path> [--guest]
 * Ví dụ:      npm run snapshot -- wp-admin/
 *             npm run snapshot -- my-account/ --guest
 *
 * Kết quả lưu ở qa/explore/snapshots/ (đã gitignore).
 * Mặc định dùng phiên Shop Manager trong .auth/ — chạy `npm run auth` trước nếu chưa có.
 */
import { chromium } from '@playwright/test';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { env } from '../src/utils/env';

const OUTPUT_DIR = 'qa/explore/snapshots';

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const guest = args.includes('--guest');
  // Cho phép bỏ dấu "/" đầu (Git Bash tự đổi "/abc" thành đường dẫn Windows).
  const rawPath = args.find((arg) => !arg.startsWith('--')) ?? '/';
  const path = /^(https?:)?\//.test(rawPath) ? rawPath : `/${rawPath}`;

  if (!guest && !existsSync(env.authFile)) {
    throw new Error(`Chưa có phiên đăng nhập ${env.authFile}. Chạy "npm run auth" hoặc thêm --guest.`);
  }

  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      baseURL: env.baseURL,
      storageState: guest ? undefined : env.authFile,
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    await page.goto(path, { waitUntil: 'domcontentloaded' });

    const slug = `${env.name}${path.replace(/[^a-z0-9]+/gi, '-').replace(/-+$/, '')}${guest ? '-guest' : ''}`;
    mkdirSync(OUTPUT_DIR, { recursive: true });
    const ariaFile = join(OUTPUT_DIR, `${slug}.aria.yml`);
    const imageFile = join(OUTPUT_DIR, `${slug}.png`);

    writeFileSync(ariaFile, `# ${page.url()}\n# title: ${await page.title()}\n${await page.locator('body').ariaSnapshot()}\n`);
    await page.screenshot({ path: imageFile, fullPage: true });

    console.log(`URL:   ${page.url()}`);
    console.log(`ARIA:  ${ariaFile}`);
    console.log(`Image: ${imageFile}`);
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
