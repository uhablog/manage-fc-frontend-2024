export type TransferType = 'transfer' | 'join' | 'departure';
export type TransferParty = { member_id: string | null; name: string; emblem_url: string | null; is_self: boolean; is_former: boolean };
export type TransferEntry = {
  id: string; type: TransferType; published_at: string;
  player: { footballapi_player_id: number; name: string; position: string | null; nationality: string | null };
  previous_owner: TransferParty | null; new_owner: TransferParty | null;
};
export type TransferArticle = TransferEntry & { current_stats: { goals: number; assists: number; mom: number } | null };
export type TransferMemberOption = { filter_id: string; member_id: string | null; name: string; is_former: boolean };
export type TransferFeed = { entries: TransferEntry[]; available_members: TransferMemberOption[]; next_cursor: string | null };
export type TransferResponse<T> = { success: true; data: T } | { success: false; message: string };
export type TransferAnnouncementData = { kind: 'transfer'; article: TransferArticle };
