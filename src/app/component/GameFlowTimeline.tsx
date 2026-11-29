import { Card, CardContent, Chip, Divider, Stack, Typography, Box } from "@mui/material";
import SportsSoccerIcon from "@mui/icons-material/SportsSoccer";
import SquareRoundedIcon from "@mui/icons-material/SquareRounded";
import SportsHandballIcon from "@mui/icons-material/SportsHandball";
import { grey } from "@mui/material/colors";
import { GoalTimelineEvent } from "@/types/GoalTimelineEvent";
import { CardTimelineEvent } from "@/types/CardTimelineEvent";
import { PenaltyStopTimelineEvent } from "@/types/PenaltyStopTimelineEvent";
import { TimelineEmpty } from "./TimeLineEmpty";
import type { ReactNode } from "react";
import NextLink from "next/link";
import { playerCareerHref } from "@/libs/playerCareerLinks";

type Props = {
  goalEvents: GoalTimelineEvent[];
  cardEvents: CardTimelineEvent[];
  penaltyStopEvents: PenaltyStopTimelineEvent[];
  homeTeamName: string;
  awayTeamName: string;
  conventionId: string;
  gameId: string;
};

type FlowEvent = {
  minute: number;
  side: TeamSide;
  type: "GOAL" | "CARD" | "PENALTY_STOP";
  title: string;
  description?: string;
  cardType?: "YELLOW" | "RED";
  playerId?: string;
  assistId?: string;
  assistName?: string;
};

const GameFlowTimeline = ({
  goalEvents,
  cardEvents,
  penaltyStopEvents,
  homeTeamName,
  awayTeamName,
  conventionId,
  gameId
}: Props) => {
  const combinedEvents = buildFlowEvents(
    goalEvents,
    cardEvents,
    penaltyStopEvents,
    homeTeamName,
    awayTeamName,
  );

  if (combinedEvents.length === 0) {
    return (
      <Card variant="outlined">
        <CardContent>
          <TimelineEmpty message="まだイベントが登録されていません。" />
        </CardContent>
      </Card>
    );
  }

  const rendered: ReactNode[] = [];
  const halfTimeIndex = combinedEvents.findIndex((event) => event.minute > 45);

  combinedEvents.forEach((event, index) => {
    if (halfTimeIndex !== -1 && index === halfTimeIndex) {
      rendered.push(
        <Divider key="half-time" textAlign="center">
          <Typography variant="caption" color={grey[600]}>
            ハーフタイム
          </Typography>
        </Divider>
      );
    }

    rendered.push(<EventCard key={`event-${index}`} event={event} returnPath={`/conventions/${conventionId}/games/detail/${gameId}`} />);
  });

  if (halfTimeIndex === -1) {
    rendered.push(
      <Divider key="half-time" textAlign="center">
        <Typography variant="caption" color={grey[600]}>
          ハーフタイム
        </Typography>
      </Divider>
    );
  }

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6" align="center">Events</Typography>
        <Stack spacing={1.5}>{rendered}</Stack>
      </CardContent>
    </Card>
  );
};

const EventCard = ({ event, returnPath }: { event: FlowEvent; returnPath: string }) => {
  const isHome = event.side === "HOME";
  const icon =
    event.type === "GOAL" ? (
      <SportsSoccerIcon fontSize="small" color={isHome ? "success" : "primary"} />
    ) : event.type === "CARD" ? (
      <SquareRoundedIcon
        fontSize="small"
        sx={{ color: event.cardType === "YELLOW" ? "#fbc02d" : "#d32f2f" }}
      />
    ) : (
      <SportsHandballIcon fontSize="small" color={isHome ? "secondary" : "action"} />
    );

  const content = (
    <Stack spacing={0.5} sx={{ textAlign: isHome ? "left" : "right" }}>
      <Typography variant="subtitle1" component={event.playerId ? NextLink : "span"}
        href={event.playerId ? playerCareerHref(event.playerId, returnPath) : undefined}
        sx={{ color: "inherit", textDecorationColor: "#9aabbc", fontWeight: 600 }}>{event.title}</Typography>
      {event.description && (
        <Typography variant="body2" color={grey[600]}>
          {event.description}
        </Typography>
      )}
      {event.assistId && <Typography variant="body2" color={grey[600]}>
        アシスト: <Box component={NextLink} href={playerCareerHref(event.assistId, returnPath)}
          sx={{ color: "inherit", textDecorationColor: "#9aabbc" }}>{event.assistName}</Box>
      </Typography>}
    </Stack>
  );

  const minuteChip = <Chip label={`${event.minute}'`} size="small" />;

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: isHome ? "flex-start" : "flex-end",
      }}
    >
      <Stack
        direction="row"
        spacing={1.5}
        alignItems="center"
        justifyContent={isHome ? "flex-start" : "flex-end"}
        sx={{ maxWidth: 360, width: "100%" }}
      >
        {isHome ? (
          <>
            {minuteChip}
            {icon}
            <Box sx={{ flex: 1 }}>{content}</Box>
          </>
        ) : (
          <>
            <Box sx={{ flex: 1 }}>{content}</Box>
            {icon}
            {minuteChip}
          </>
        )}
      </Stack>
    </Box>
  );
};

const buildFlowEvents = (
  goals: GoalTimelineEvent[],
  cards: CardTimelineEvent[],
  penaltyStops: PenaltyStopTimelineEvent[],
  _homeTeamName: string,
  _awayTeamName: string,
): FlowEvent[] => {
  const goalItems: FlowEvent[] = goals.map((goal) => {
    return {
      minute: normalizeMinute(goal.minute),
      side: goal.side,
      type: "GOAL",
      title: `${goal.scorer.label}${goal.scorer.isOwnGoal ? " (OG)" : ""}`,
      description: goal.penalty ? "PK" : undefined,
      playerId: goal.scorer.value,
      assistId: goal.assist?.value,
      assistName: goal.assist?.label,
    };
  });

  const cardItems: FlowEvent[] = cards.map((card) => {
    return {
      minute: normalizeMinute(card.minute),
      side: card.side,
      type: "CARD",
      cardType: card.cardType,
      title: card.player.label,
    };
  });

  const penaltyStopItems: FlowEvent[] = penaltyStops.map((stop) => ({
    minute: normalizeMinute(stop.minute),
    side: stop.side,
    type: "PENALTY_STOP",
    title: stop.goalkeeper.label,
    description: "PKストップ",
  }));

  const typePriority: Record<FlowEvent["type"], number> = {
    GOAL: 0,
    PENALTY_STOP: 1,
    CARD: 2,
  };

  return [...goalItems, ...penaltyStopItems, ...cardItems].sort((a, b) => {
    const diff = a.minute - b.minute;
    if (diff !== 0) return diff;
    if (a.type !== b.type) {
      return typePriority[a.type] - typePriority[b.type];
    }
    return a.side === "HOME" && b.side === "AWAY" ? -1 : 1;
  });
};

const normalizeMinute = (minute: number | null | undefined) => {
  const parsed = Number(minute);
  return Number.isFinite(parsed) ? parsed : 0;
};

export default GameFlowTimeline;
