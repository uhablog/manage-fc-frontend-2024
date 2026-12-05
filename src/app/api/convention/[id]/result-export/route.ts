import { proxyResultExport } from '@/libs/proxyResultExport';
export const dynamic = 'force-dynamic';
export async function GET(_request: Request, { params }: { params: { id: string } }) {
  return proxyResultExport(`convention/${encodeURIComponent(params.id)}`);
}
