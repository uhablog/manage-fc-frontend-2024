import {getAccessToken,withPageAuthRequired} from '@auth0/nextjs-auth0';
import {notFound} from 'next/navigation';
import TransferArticleView from '@/app/component/TransferArticleView';
import {TransferArticle,TransferResponse} from '@/types/TransferNews';
export const metadata = { title: "移籍ニュース詳細" };

export const dynamic='force-dynamic';
export default withPageAuthRequired(async function TransferArticlePage({params}:{params?:Record<string,string|string[]>}) {
  const newsId=typeof params?.news_id==='string'?params.news_id:'';
  if(!newsId)notFound();
  let initialData:TransferArticle|null=null,missing=false;
  try {
    const {accessToken}=await getAccessToken();
    const response=await fetch(`${process.env.API_ENDPOINT}/api/transfers/${encodeURIComponent(newsId)}`,{cache:'no-store',headers:{Authorization:`Bearer ${accessToken}`}});
    missing=response.status===400||response.status===404;
    const body:TransferResponse<TransferArticle>=await response.json();
    if(response.ok&&body.success)initialData=body.data;
  } catch { /* The client offers retry. */ }
  if(missing)notFound();
  return <TransferArticleView id={newsId} initialData={initialData}/>;
},{returnTo:({params})=>`/transfers/${encodeURIComponent(String(params?.news_id || ''))}`});
