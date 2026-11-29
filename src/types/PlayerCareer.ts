export type CareerStats = {
  goals: number;
  assists: number;
  mom: number;
  penalty_stops: number;
  appearances: number;
  rating_count: number;
  average_rating: number | null;
};

export type CareerGame = {
  game_id: string;
  created_date: string | null;
  opponent_team_name: string;
  own_score: number | null;
  opponent_score: number | null;
  stats: CareerStats;
};

export type CareerTeam = {
  team_id: string;
  team_name: string;
  squad_registered: boolean;
  stats: CareerStats;
  games: CareerGame[];
};

export type CareerCompetition = {
  convention_id: string;
  convention_name: string;
  held_day: string | null;
  teams: CareerTeam[];
};

export type PlayerCareer = {
  player: {
    footballapi_player_id: number;
    player_name: string;
    birth_date: string | null;
    nationality: string | null;
    height: string | null;
    weight: string | null;
    position: string | null;
  };
  totals: CareerStats;
  competitions: CareerCompetition[];
};
