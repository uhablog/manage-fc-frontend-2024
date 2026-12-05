import { getAccessToken, getSession } from '@auth0/nextjs-auth0';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'no-store' };
async function proxyProfile(request?: Request) {
  let accessToken: string | undefined;
  try {
    if (await getSession()) accessToken = (await getAccessToken()).accessToken;
  } catch { /* Expired or missing sessions require authentication again. */ }
  if (!accessToken) return Response.json({ success: false, message: '認証が必要です。' }, { status: 401, headers });
  let body: unknown;
  if (request) {
    try { body = await request.json(); }
    catch { return Response.json({ success: false, message: 'リクエストが不正です。' }, { status: 400, headers }); }
  }
  try {
    const response = await fetch(`${process.env.API_ENDPOINT}/api/user/profile`, {
      method: request ? 'PATCH' : 'GET', cache: 'no-store',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      ...(request ? { body: JSON.stringify(body) } : {}),
    });
    return Response.json(await response.json(), { status: response.status, headers });
  } catch { return Response.json({ success: false, message: '表示名の取得・保存に失敗しました。' }, { status: 502, headers }); }
}
export const GET = () => proxyProfile();
export const PATCH = (request: Request) => proxyProfile(request);
