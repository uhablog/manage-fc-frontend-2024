import { getAccessToken, getSession } from '@auth0/nextjs-auth0';
export async function proxyTransferNews(path: string) {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    if (!await getSession()) return Response.json({success:false,message:'認証が必要です。'},{status:401,headers});
    const {accessToken} = await getAccessToken();
    if (!accessToken) return Response.json({success:false,message:'認証が必要です。'},{status:401,headers});
    const response = await fetch(`${process.env.API_ENDPOINT}/api/transfers${path}`,{cache:'no-store',headers:{Authorization:`Bearer ${accessToken}`}});
    return Response.json(await response.json(),{status:response.status,headers});
  } catch { return Response.json({success:false,message:'移籍ニュースの取得に失敗しました。'},{status:502,headers}); }
}
