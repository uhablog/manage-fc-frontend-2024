import { GoalTimelineEvent } from "@/types/GoalTimelineEvent";
import GameFlowTimeline from "./GameFlowTimeline";
import { CardTimelineEvent } from "@/types/CardTimelineEvent";
import { Game } from "@/types/Game";
import { TeamForm } from "./TeamForm";
import { PenaltyStopTimelineEvent } from "@/types/PenaltyStopTimelineEvent";

type Props = {
  goalEvents: GoalTimelineEvent[];
  cardEvents: CardTimelineEvent[];
  penaltyStopEvents: PenaltyStopTimelineEvent[];
  game: Game
  conventionId: string
};

export const Facts = ({
  goalEvents,
  cardEvents,
  penaltyStopEvents,
  game,
  conventionId
}: Props) => {
  return (
    <>
      <GameFlowTimeline
        goalEvents={goalEvents}
        cardEvents={cardEvents}
        penaltyStopEvents={penaltyStopEvents}
        homeTeamName={game.home_team_name}
        awayTeamName={game.away_team_name}
        conventionId={conventionId}
        gameId={game.game_id}
      />
      <TeamForm
        game={game}
      />
    </>
  )
};
