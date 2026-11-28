import { getAccessToken, getSession } from "@auth0/nextjs-auth0";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    if (!await getSession()) return Response.json({ success: false, message: "認証が必要です。" }, { status: 401 });
    const { accessToken } = await getAccessToken();
    if (!accessToken) return Response.json({ success: false, message: "認証が必要です。" }, { status: 401 });
    const year = new URL(request.url).searchParams.get("year") || "";
    const response = await fetch(`${process.env.API_ENDPOINT}/api/user/recap?year=${encodeURIComponent(year)}`, {
      cache: "no-store", headers: { Authorization: `Bearer ${accessToken}` },
    });
    return Response.json(await response.json(), { status: response.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ success: false, message: "年間振り返りの取得に失敗しました。" }, { status: 502 });
  }
}
