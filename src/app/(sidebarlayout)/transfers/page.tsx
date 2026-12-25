import {getAccessToken,withPageAuthRequired} from '@auth0/nextjs-auth0';
import TransferFeedView from '@/app/component/TransferFeedView';
import {transferPageQuery} from '@/libs/transferNews';
import {TransferFeed,TransferResponse} from '@/types/TransferNews';
export const metadata = { title: "移籍ニュース" };

export const dynamic='force-dynamic';
export default withPageAuthRequired(async function TransfersPage({searchParams}:{searchParams?:Record<string,string|string[]|undefined>}) {
  const query=transferPageQuery(searchParams);
  let initialData:TransferFeed|null=null,initialError='';
  try {
    const {accessToken}=await getAccessToken();
    const response=await fetch(`${process.env.API_ENDPOINT}/api/transfers?${query}`,{cache:'no-store',headers:{Authorization:`Bearer ${accessToken}`}});
    const body:TransferResponse<TransferFeed>=await response.json();
    if(response.ok&&body.success)initialData=body.data;
    else initialError=!body.success?body.message:'移籍ニュースの取得に失敗しました。';
  } catch {initialError='移籍ニュースの取得に失敗しました。';}
  return <TransferFeedView initialData={initialData} initialQuery={query} initialError={initialError}/>;
},{returnTo:({searchParams})=>encodeURIComponent(`/transfers?${transferPageQuery(searchParams)}`)});
