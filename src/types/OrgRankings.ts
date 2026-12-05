export const memberRankingMetrics = {
  wins: '勝利数', win_rate: '勝率', goals_for: '得点', goal_difference: '得失点差',
} as const;

export const playerRankingMetrics = {
  goals: '得点', assists: 'アシスト', ga: 'G+A', mom: 'MOM',
  penalty_stops: 'PKストップ', average_rating: '平均評価点',
} as const;

export type MemberRankingMetric = keyof typeof memberRankingMetrics;
export type PlayerRankingMetric = keyof typeof playerRankingMetrics;
export type RankingMetric = MemberRankingMetric | PlayerRankingMetric;
export type RankingGrouping = 'player' | 'member_player';
export type RankingQuery = {
  year?: number;
  target: 'members' | 'players';
  metric: RankingMetric;
  grouping: RankingGrouping;
  member_user_id?: string | null;
};

export type MemberRankingRow = {
  id: string;
  rank: number;
  member_id: string;
  user_id: string;
  nickname: string;
  emblem_url: string | null;
  games: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  win_rate: number;
};

export type PlayerRankingRow = {
  id: string;
  rank: number;
  footballapi_player_id: number;
  player_name: string;
  user_id: string | null;
  member_id: string | null;
  nickname: string | null;
  goals: number;
  assists: number;
  ga: number;
  mom: number;
  penalty_stops: number;
  rating_sum: number;
  rating_count: number;
  average_rating: number | null;
};

export type RankingMember = {
  user_id: string;
  member_id: string | null;
  nickname: string;
  is_former: boolean;
};

type RankingResult = {
  year: number | null;
  available_years: number[];
  minimum_games: number;
  member_user_id: string | null;
  available_members: RankingMember[];
  has_records: boolean;
};

export type OrgRankingsData = RankingResult & ({
  target: 'members'; metric: MemberRankingMetric; grouping: 'player'; rows: MemberRankingRow[];
} | {
  target: 'players'; metric: PlayerRankingMetric; grouping: RankingGrouping; rows: PlayerRankingRow[];
});

export type OrgRankingsResponse = { success: true; data: OrgRankingsData } | { success: false; message: string };
