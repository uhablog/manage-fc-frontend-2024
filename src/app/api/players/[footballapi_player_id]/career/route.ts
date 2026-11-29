import { getAccessToken, getSession } from "@auth0/nextjs-auth0";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: { footballapi_player_id: string } }) {
  try {
    if (!await getSession()) {
      return Response.json({ success: false, message: "認証が必要です" }, { status: 401 });
    }
    const { accessToken } = await getAccessToken();
    if (!accessToken) {
      return Response.json({ success: false, message: "認証が必要です" }, { status: 401 });
    }
    const response = await fetch(`${process.env.API_ENDPOINT}/api/players/${encodeURIComponent(params.footballapi_player_id)}/career`, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return Response.json(await response.json(), {
      status: response.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ success: false, message: "選手のキャリアを取得できませんでした" }, { status: 502 });
  }
}
