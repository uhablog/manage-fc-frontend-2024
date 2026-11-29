import { getAccessToken } from "@auth0/nextjs-auth0";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const headers = { "Cache-Control": "no-store, max-age=0" };

export async function GET() {
  let accessToken: string;
  try {
    const token = await getAccessToken();
    if (!token.accessToken) throw new Error("Missing access token");
    accessToken = token.accessToken;
  } catch {
    return Response.json(
      { success: false, message: "認証が必要です。" },
      { status: 401, headers },
    );
  }

  try {
    const response = await fetch(`${process.env.API_ENDPOINT}/api/convention/dashboard`, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const result = await response.json().catch(() => null);
    if (result) return Response.json(result, { status: response.status, headers });
    return Response.json({
      success: false,
      message: "大会ダッシュボードの取得に失敗しました。",
    }, { status: response.ok ? 502 : response.status, headers });
  } catch {
    return Response.json(
      { success: false, message: "大会ダッシュボードの取得に失敗しました。" },
      { status: 502, headers },
    );
  }
}
