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
  teams: { id: string; name: string; rank: number | null }[];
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
  recent_form: {
    results: { game_id: string; convention_id: string; team_id: string; held_day: string; own_score: number; opponent_score: number; result: MatchResult }[];
    last_five: UserStats;
  };
  player_contributions: UserPlayerContribution[];
  squad_counts: {
    total: number;
    positions: { FW: number; MF: number; DF: number; GK: number; UNSET: number };
  };
};

export type UserPlayerContribution = {
  footballapi_player_id: number;
  player_name: string;
  year: number;
  goals: number;
  assists: number;
  ga: number;
  mom: number;
  penalty_stops: number;
  rating_sum: number;
  rating_count: number;
};

export type UserYearlyRecap = {
  year: number;
  summary: UserStats;
  competitions: UserCompetition[];
  highest_rank: number | null;
  leaders: Record<"goals" | "assists" | "mom", { footballapi_player_id: number; player_name: string; count: number } | null>;
  biggest_win: { game_id: string; convention_id: string; own_score: number; opponent_score: number; convention_name: string } | null;
};

export type UserOwnershipEntry = {
  id: string;
  footballapi_player_id: number;
  player_name: string;
  action: "import" | "assign" | "reassign" | "unassign";
  changed_date: string;
  previous_owner_name: string | null;
  new_owner_name: string | null;
  changed_by_name: string | null;
};
