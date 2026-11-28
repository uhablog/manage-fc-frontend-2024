import { getAccessToken } from "@auth0/nextjs-auth0";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: {id: string}}
) {
  const accessTokenResult = await getAccessToken();
  const res = await fetch(`${process.env.API_ENDPOINT}/api/convention/teams?q=${params.id}`, {
    method: 'GET',
    cache: 'no-store',
    headers: {
      'Authorization': `Bearer ${accessTokenResult.accessToken}`
    }
  });

  if (!res.ok) {
    console.error('Teamsの取得に失敗', res.status);
    return Response.json({ success: false, message: '順位表の取得に失敗しました' }, { status: res.status });
  }

  const json = await res.json();
  return Response.json(json, { headers: { 'Cache-Control': 'no-store' } });
}
