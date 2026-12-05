export type ExportTeam = { id: string; name: string; emblem_url: string | null; score: number };
export type ExportGoal = { id: string; team_id: string; name: string | null; minute: number | null; penalty: boolean };
export type ExportStanding = {
  team_id: string; team_name: string; emblem_url: string | null; rank: number | null;
  games: number; wins: number; draws: number; losses: number;
  goals_for: number; goals_against: number; goal_difference: number; points: number;
};
export type ExportWinner = {
  footballapi_player_id: number | null; team_id: string; team_name: string;
  player_name: string | null; count: number;
};
type ExportBase = {
  generated_at: string;
  convention: { id: string; name: string; held_day: string | null };
};
export type GameResultExport = ExportBase & {
  kind: 'game';
  game: { id: string; home: ExportTeam; away: ExportTeam; goals: ExportGoal[];
    mom: { name: string | null; team_id: string; rating: number | null } | null };
};
export type ConventionResultExport = ExportBase & {
  kind: 'convention'; games: { total: number; confirmed: number }; standings: ExportStanding[];
  awards: Record<'goals' | 'assists' | 'mom', ExportWinner[]>;
};
export type ResultExportData = GameResultExport | ConventionResultExport;
export type ResultExportResponse = { success: true; data: ResultExportData } | { success: false; message: string };
