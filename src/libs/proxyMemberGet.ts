import { getAccessToken, getSession } from "@auth0/nextjs-auth0";

export async function proxyMemberGet(path: string) {
  try {
    if (!await getSession()) {
      return Response.json({ success: false, message: "認証が必要です。" }, { status: 401 });
    }
    const { accessToken } = await getAccessToken();
    if (!accessToken) {
      return Response.json({ success: false, message: "認証が必要です。" }, { status: 401 });
    }
    const response = await fetch(`${process.env.API_ENDPOINT}/api/user/members${path}`, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return Response.json(await response.json(), {
      status: response.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ success: false, message: "メンバー情報の取得に失敗しました。" }, { status: 502 });
  }
}
