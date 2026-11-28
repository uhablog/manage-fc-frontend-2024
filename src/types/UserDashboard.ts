export type UserStats = {
  games: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
};

export type MatchResult = "WIN" | "DRAW" | "LOSS";

export type UserRecentGame = {
  game_id: string;
  convention_id: string;
  convention_name: string;
  held_day: string;
  team_id: string;
  team_name: string;
  opponent_team_name: string;
  own_score: number;
  opponent_score: number;
  result: MatchResult;
};

export type UserCompetition = UserStats & {
  convention_id: string;
  convention_name: string;
  held_day: string;
  teams: { id: string; name: string }[];
};

export type UserOpponent = UserStats & {
  user_id: string;
  name: string;
  recent_results: {
    game_id: string;
    convention_id: string;
    held_day: string;
    own_score: number;
    opponent_score: number;
    result: MatchResult;
  }[];
};

export type UserDashboardData = {
  summary: UserStats;
  recent_games: UserRecentGame[];
  competitions: UserCompetition[];
  opponents: UserOpponent[];
  top_scorers: { footballapi_player_id: number | null; player_name: string; goals: number }[];
  squad_counts: {
    total: number;
    positions: { FW: number; MF: number; DF: number; GK: number; UNSET: number };
  };
};
