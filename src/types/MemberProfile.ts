import { UserDashboardData, UserStats } from "./UserDashboard";

export type Member = {
  id: string;
  auth0_user_id: string;
  nickname: string;
  emblem_url: string | null;
};

export type MemberDirectoryEntry = Member & {
  team_count: number;
  summary: UserStats;
};

export type HeadToHead = UserStats & {
  recent_results: {
    game_id: string;
    convention_id: string;
    held_day: string;
    own_score: number;
    opponent_score: number;
    result: "WIN" | "DRAW" | "LOSS";
  }[];
};

export type MemberDashboardResponse = {
  member: Member;
  dashboard: UserDashboardData;
  head_to_head: HeadToHead;
};
