import { proxyTransferNews } from '@/libs/proxyTransferNews';
import { transferSearch } from '@/libs/transferNews';
export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
  const source=new URL(request.url).searchParams;
  const search=transferSearch(source);
  for(const value of source.getAll('cursor'))search.append('cursor',value);
  return proxyTransferNews(`?${search}`);
}
