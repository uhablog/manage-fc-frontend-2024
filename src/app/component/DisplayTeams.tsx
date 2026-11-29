import { Team } from "@/types/Team";
import { Alert, Avatar, Card, CardContent, CircularProgress, List, Link as MuiLink, ListItem, Stack, Typography } from "@mui/material";
import Grid2 from "@mui/material/Unstable_Grid2/Grid2";
import NextLink from "next/link";
import { useEffect, useState } from "react";

type Props = {
  id: string
}

const DisplayTeams = ({id}: Props) => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // チーム一覧の取得
  useEffect(() => {
    const fetchTeams = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/convention/${id}/teams`, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok || !Array.isArray(json.data)) throw new Error(json.message || "順位表を取得できませんでした");
        setTeams(json.data);
        setError("");
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "順位表を取得できませんでした");
      } finally {
        setLoading(false);
      }
    }

    fetchTeams();
  }, [id]);

  // サーバーで確定済み試合から算出した順位をそのまま表示する。
  const rankedTeams = teams.map(team => ({
    teamName: team.team_name,
    games: team.games,
    wins: team.win,
    draw: team.draw,
    lose: team.lose,
    plusMinus: `${team.totalScore}-${team.concededPoints}`,
    diff: team.totalScore - team.concededPoints,
    winPoints: team.points,
    rank: team.rank,
    team_id: team.id,
    userId: team.auth0_user_id,
    emblemUrl: team.emblem_url ?? null,
  }));

  return (
    <>
      <Card>
        <CardContent>
          <Typography variant="caption" color="text.secondary">確定済み試合による集計時点の順位</Typography>
          {loading && <CircularProgress size={24} sx={{ ml: 2 }} />}
          {error && <Alert severity="error">{error}</Alert>}
          {!loading && !error && teams.length === 0 && <Typography color="text.secondary">参加チームはまだありません。</Typography>}
          <List>
            <Grid2 container spacing={2}>
              <Grid2 xs={1}>
                <Typography variant="body2">#</Typography>
              </Grid2>
              <Grid2 xs={3}>
                <Typography variant="body2"></Typography>
              </Grid2>
              <Grid2 xs={1}>
                <Typography variant="body2">PL</Typography>
              </Grid2>
              <Grid2 xs={1}>
                <Typography variant="body2">W</Typography>
              </Grid2>
              <Grid2 xs={1}>
                <Typography variant="body2">D</Typography>
              </Grid2>
              <Grid2 xs={1}>
                <Typography variant="body2">L</Typography>
              </Grid2>
              <Grid2 xs={2}>
                <Typography variant="body2">+/-</Typography>
              </Grid2>
              <Grid2 xs={1}>
                <Typography variant="body2">GD</Typography>
              </Grid2>
              <Grid2 xs={1}>
                <Typography variant="body2">PTS</Typography>
              </Grid2>
              {rankedTeams.map(( team, index) => (
                <ListItem
                  key={index}
                  disableGutters
                  sx={{
                    borderRadius: 1,
                    transition: "background-color 0.2s ease, box-shadow 0.2s ease",
                    "&:hover": {
                      backgroundColor: "action.hover",
                      boxShadow: 1,
                      transform: "translateY(-1px)"
                    }
                  }}
                >
                    <Grid2 xs={1}>
                      <Typography variant="body2">{team.rank ?? "—"}</Typography>
                    </Grid2>
                    <Grid2 xs={3} sx={{ display: "flex", alignItems: "center" }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Avatar
                          src={team.emblemUrl ?? undefined}
                          alt={`${team.teamName} emblem`}
                          sx={{ width: 32, height: 32 }}
                        >
                          {team.teamName.charAt(0)}
                        </Avatar>
                        <MuiLink
                          component={NextLink}
                          underline="none"
                          color={'black'}
                          href={`/conventions/${id}/team/${team.team_id}`}
                        >
                          <Typography variant="body2">{team.teamName}</Typography>
                        </MuiLink>
                      </Stack>
                    </Grid2>
                    <Grid2 xs={1}>
                      <Typography variant="body2">{team.games}</Typography>
                    </Grid2>
                    <Grid2 xs={1}>
                      <Typography variant="body2">{team.wins}</Typography>
                    </Grid2>
                    <Grid2 xs={1}>
                      <Typography variant="body2">{team.draw}</Typography>
                    </Grid2>
                    <Grid2 xs={1}>
                      <Typography variant="body2">{team.lose}</Typography>
                    </Grid2>
                    <Grid2 xs={2}>
                      <Typography variant="body2">{team.plusMinus}</Typography>
                    </Grid2>
                    <Grid2 xs={1}>
                      <Typography variant="body2">{team.diff}</Typography>
                    </Grid2>
                    <Grid2 xs={1}>
                      <Typography variant="body2">{team.winPoints}</Typography>
                    </Grid2>
                </ListItem>
              ))}
            </Grid2>
          </List>
        </CardContent>
      </Card>
    </>
  )
};

export default DisplayTeams;
