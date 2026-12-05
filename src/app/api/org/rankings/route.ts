import { getAccessToken, getSession } from '@auth0/nextjs-auth0';
import { rankingSearchParams } from '@/libs/orgRankings';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    if (!await getSession()) return Response.json({ success: false, message: '認証が必要です。' }, { status: 401, headers });
    const { accessToken } = await getAccessToken();
    if (!accessToken) return Response.json({ success: false, message: '認証が必要です。' }, { status: 401, headers });
    const search = rankingSearchParams(new URL(request.url).searchParams);
    const response = await fetch(`${process.env.API_ENDPOINT}/api/org/rankings?${search}`, {
      cache: 'no-store', headers: { Authorization: `Bearer ${accessToken}` },
    });
    return Response.json(await response.json(), { status: response.status, headers });
  } catch {
    return Response.json({ success: false, message: '年間ランキングの取得に失敗しました。' }, { status: 502, headers });
  }
}
