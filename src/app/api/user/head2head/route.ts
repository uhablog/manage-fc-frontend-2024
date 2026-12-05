import { getAccessToken } from "@auth0/nextjs-auth0";
import { NextRequest } from "next/server";

export async function GET(
  request: NextRequest
) {
  const searchParams = request.nextUrl.searchParams;
  const user_id = searchParams.get('user_id');

  const accessTokenResult = await getAccessToken();
  const result = await fetch(`${process.env.API_ENDPOINT}/api/user/head2head?user_id=${user_id}`, {
    method: 'GET',
    cache: 'no-store',
    headers: {
      'Authorization': `Bearer ${accessTokenResult.accessToken}`
    }
  });

  const json = await result.json();

  return Response.json({
    ...json
  }, { headers: { 'Cache-Control': 'no-store' } });
};
