import { getAccessToken, getSession } from "@auth0/nextjs-auth0";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    if (!await getSession()) return Response.json({ success: false, message: "認証が必要です。" }, { status: 401 });
    const { accessToken } = await getAccessToken();
    if (!accessToken) return Response.json({ success: false, message: "認証が必要です。" }, { status: 401 });
    const cursor = new URL(request.url).searchParams.get("cursor");
    const url = `${process.env.API_ENDPOINT}/api/user/ownership-history${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ""}`;
    const response = await fetch(url, { cache: "no-store", headers: { Authorization: `Bearer ${accessToken}` } });
    return Response.json(await response.json(), { status: response.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ success: false, message: "保有変更履歴の取得に失敗しました。" }, { status: 502 });
  }
}
