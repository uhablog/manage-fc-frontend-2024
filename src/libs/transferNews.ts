import { TransferEntry } from '@/types/TransferNews';
export const transferLabels = { transfer: '移籍', join: '新加入', departure: '退団' } as const;
export const transferPhoto = (id: number) => `https://media.api-sports.io/football/players/${id}.png`;
export const transferDate = (value: string) => new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
}).format(new Date(value));
export function transferHeadline(entry: TransferEntry) {
  const next = entry.new_owner?.name || '移籍先メンバー';
  const previous = entry.previous_owner?.name || '移籍元メンバー';
  return entry.type === 'departure' ? `${entry.player.name}、${previous}から退団`
    : entry.type === 'join' ? `${next}、${entry.player.name}の加入を発表`
      : `${next}、${previous}から${entry.player.name}を獲得`;
}
export function transferBody(entry: TransferEntry) {
  return `${transferHeadline(entry)}。${transferDate(entry.published_at)}（日本時間）に保有者の変更が記録されました。`;
}
export function transferSearch(search: URLSearchParams) {
  const result = new URLSearchParams();
  for (const key of ['q', 'type', 'member_user_id']) for (const value of search.getAll(key)) result.append(key, value);
  return result;
}
export function transferPageQuery(searchParams?: Record<string, string | string[] | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams || {})) {
    if (value !== undefined) for (const item of Array.isArray(value) ? value : [value]) search.append(key, item);
  }
  return transferSearch(search).toString();
}
