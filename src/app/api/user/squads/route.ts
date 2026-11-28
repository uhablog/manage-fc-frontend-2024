import { getAccessToken } from "@auth0/nextjs-auth0";
import { NextRequest } from "next/server";

export async function GET(
  request: NextRequest
) {
  const searchParams = request.nextUrl.searchParams;
  const user_id = searchParams.get('user_id');

  try {
    const accessTokenResult = await getAccessToken();
    const result = await fetch(`${process.env.API_ENDPOINT}/api/user/squads?user_id=${encodeURIComponent(user_id || "")}`, {
      method: 'GET',
      cache: 'no-store',
      headers: { 'Authorization': `Bearer ${accessTokenResult.accessToken}` }
    });
    const json = await result.json();
    return Response.json(json, { status: result.status, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ success: false, message: '保有選手の取得に失敗しました。' }, { status: 502 });
  }
};
