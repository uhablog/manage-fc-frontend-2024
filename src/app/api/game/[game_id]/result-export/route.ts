import { proxyResultExport } from '@/libs/proxyResultExport';
export const dynamic = 'force-dynamic';
export async function GET(_request: Request, { params }: { params: { game_id: string } }) {
  return proxyResultExport(`game/${encodeURIComponent(params.game_id)}`);
}
