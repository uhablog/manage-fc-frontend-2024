import { proxyTransferNews } from '@/libs/proxyTransferNews';
export const dynamic = 'force-dynamic';
export async function GET(_request: Request,{params}:{params:{news_id:string}}) {
  return proxyTransferNews(`/${encodeURIComponent(params.news_id)}`);
}
