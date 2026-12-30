import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { env } from './env';

/** Mọi worker trên máy này dùng chung một tài khoản nên dùng chung một file khóa cho mỗi môi trường. */
const LOCK_FILE = join(tmpdir(), `qa-learning-${env.name}-profile.lock`);

function tryAcquire(): boolean {
  try {
    writeFileSync(LOCK_FILE, String(process.pid), { flag: 'wx' });
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') return false;
    throw error;
  }
}

/** Khóa còn sót lại của một tiến trình đã dừng (VD Ctrl+C giữa chừng). */
function isStale(): boolean {
  try {
    const pid = Number(readFileSync(LOCK_FILE, 'utf8'));
    if (!pid) return false;
    process.kill(pid, 0);
    return false;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === 'ESRCH';
  }
}

/** Chạy `action` khi không worker nào khác đang sửa hoặc cần giữ nguyên hồ sơ tài khoản. */
export async function withProfileLock(action: () => Promise<void>): Promise<void> {
  while (!tryAcquire()) {
    if (isStale()) rmSync(LOCK_FILE, { force: true });
    else await delay(200);
  }
  try {
    await action();
  } finally {
    rmSync(LOCK_FILE, { force: true });
  }
}
