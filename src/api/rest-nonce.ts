import type { APIRequestContext } from '@playwright/test';

/** Mã xác thực REST API của phiên đăng nhập đang có trong `request`. */
export async function getRestNonce(request: APIRequestContext): Promise<string> {
  const response = await request.get('/wp-admin/admin-ajax.php?action=rest-nonce');
  if (!response.ok()) throw new Error(`Cannot get REST nonce: HTTP ${response.status()}`);
  return (await response.text()).trim();
}
