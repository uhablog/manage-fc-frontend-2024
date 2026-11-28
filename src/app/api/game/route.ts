import { getAccessToken } from "@auth0/nextjs-auth0";
import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

export async function GET(
  request: NextRequest
) {
  const searchParams = request.nextUrl.searchParams;
  const game_id = searchParams.get('game_id');
  const accessTokenResult = await getAccessToken();
  const res = await fetch(`${process.env.API_ENDPOINT}/api/game?game_id=${game_id}`, {
    method: 'GET',
    cache: 'no-store',
    headers: {
      'Authorization': `Bearer ${accessTokenResult.accessToken}`
    }
  });

  if (!res.ok) {
    console.error('gameの取得に失敗', res.status);
    return Response.json({
      success: false,
      message: 'gameの取得に失敗'
    }, {
      headers: NO_STORE_HEADERS,
    });
  };

  const comment_res = await fetch(`${process.env.API_ENDPOINT}/api/game/comment?game_id=${game_id}`, {
    method: 'GET',
    cache: 'no-store',
    headers: {
      'Authorization': `Bearer ${accessTokenResult.accessToken}`
    }
  });

  const game = await res.json();
  const comment = await comment_res.json();

  return Response.json({
    game,
    ...comment,
    success: true
  }, {
    headers: NO_STORE_HEADERS,
  });
}

export async function DELETE(
  request: NextRequest
) {
  let accessToken: string;
  try {
    const token = await getAccessToken();
    if (!token.accessToken) throw new Error('Missing access token');
    accessToken = token.accessToken;
  } catch {
    return Response.json({ success: false, message: '認証が必要です。' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body.game_id !== 'string') {
    return Response.json({ success: false, message: 'game_id は必須です。' }, { status: 400 });
  }

  try {
    const response = await fetch(`${process.env.API_ENDPOINT}/api/game`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({ game_id: body.game_id })
    });
    const result = await response.json().catch(() => null);
    if (result) return Response.json(result, { status: response.status });
    return Response.json(
      { success: false, message: '試合の削除に失敗しました。' },
      { status: response.ok ? 502 : response.status }
    );
  } catch {
    return Response.json({ success: false, message: '試合の削除に失敗しました。' }, { status: 502 });
  }
}
