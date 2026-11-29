import { getAccessToken, getSession } from "@auth0/nextjs-auth0";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return Response.json({ success: false, message: "認証が必要です。" }, { status: 401 });
    const { accessToken } = await getAccessToken();
    if (!accessToken) return Response.json({ success: false, message: "認証が必要です。" }, { status: 401 });

    const response = await fetch(`${process.env.API_ENDPOINT}/api/user/dashboard`, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const body = await response.json();
    return Response.json(body, { status: response.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ success: false, message: "マイページの取得に失敗しました。" }, { status: 502 });
  }
}
