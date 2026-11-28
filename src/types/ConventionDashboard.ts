export type DashboardConvention = {
  id: string;
  convention_name: string;
  held_day: string;
  team_count: number;
  game_count: number;
  confirmed_game_count: number;
};

export type PendingConventionGame = {
  game_id: string;
  convention_id: string;
  convention_name: string;
  held_day: string;
  home_team_name: string;
  away_team_name: string;
  home_team_score: number;
  away_team_score: number;
  created_date: string;
  has_events: boolean;
};

export type ConventionDashboardData = {
  conventions: DashboardConvention[];
  pending_games: PendingConventionGame[];
};
