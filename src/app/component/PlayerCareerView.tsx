"use client";

import { useMemo, useState } from "react";
import NextLink from "next/link";
import {
  Accordion, AccordionDetails, AccordionSummary, Alert, Avatar, Box, Button,
  Chip, CircularProgress, Container, Divider, FormControl, InputLabel,
  MenuItem, Select, Stack, Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import RefreshIcon from "@mui/icons-material/Refresh";
import { CareerStats, PlayerCareer } from "@/types/PlayerCareer";
import { useDetailTitle } from "@/libs/useDetailTitle";

type Props = {
  playerId: string;
  initialData: PlayerCareer | null;
  initialError: string;
  initialConventionId: string;
  returnPath: string;
};

const dateText = (value: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" });
};
const yearText = (value: string | null) => value && !Number.isNaN(new Date(value).getTime())
  ? new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", year: "numeric" }).format(new Date(value))
  : "開催年未設定";
const appearanceText = (count: number) => count > 0 ? `${count}試合` : "未記録";
const ratingText = (stats: CareerStats) => stats.rating_count > 0 && stats.average_rating !== null
  ? `${stats.average_rating.toFixed(2)}（${stats.rating_count}試合）` : "—";
const gameHref = (conventionId: string, gameId: string) =>
  `/conventions/${conventionId}/games/detail/${gameId}`;

function StatLine({ stats, compact = false }: { stats: CareerStats; compact?: boolean }) {
  return <Stack direction="row" spacing={{ xs: 1.5, sm: 2.5 }} flexWrap="wrap" useFlexGap>
    <Typography variant="body2"><strong>{stats.goals}</strong> 得点</Typography>
    <Typography variant="body2"><strong>{stats.assists}</strong> アシスト</Typography>
    <Typography variant="body2"><strong>{stats.mom}</strong> MOM</Typography>
    <Typography variant="body2"><strong>{stats.penalty_stops}</strong> PKストップ</Typography>
    <Typography variant="body2">出場記録 <strong>{appearanceText(stats.appearances)}</strong></Typography>
    {!compact && <Typography variant="body2">平均評価 <strong>{ratingText(stats)}</strong></Typography>}
  </Stack>;
}

export default function PlayerCareerView({ playerId, initialData, initialError, initialConventionId, returnPath }: Props) {
  const [data, setData] = useState(initialData);
  useDetailTitle(data?.player.player_name);
  const [error, setError] = useState(initialError || (initialData ? "" : "選手のキャリアを取得できませんでした。"));
  const [loading, setLoading] = useState(false);
  const [year, setYear] = useState("all");
  const [conventionId, setConventionId] = useState("all");
  const [teamId, setTeamId] = useState("all");
  const [expanded, setExpanded] = useState<string[]>([initialConventionId || initialData?.competitions[0]?.convention_id || ""]);

  const refresh = async () => {
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/players/${encodeURIComponent(playerId)}/career`, { cache: "no-store" });
      const body = await response.json();
      if (!response.ok || !body.success) throw new Error(body.message || "選手のキャリアを取得できませんでした。");
      setData(body.data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "選手のキャリアを取得できませんでした。");
    } finally {
      setLoading(false);
    }
  };

  const competitions = useMemo(() => data?.competitions || [], [data]);
  const years = useMemo(() => [...new Set(competitions.map((item) => yearText(item.held_day)))], [competitions]);
  const teams = useMemo(() => competitions.flatMap((item) => item.teams.map((team) => ({
    id: team.team_id, name: team.team_name, convention: item.convention_name,
  }))), [competitions]);
  const visible = useMemo(() => competitions.filter((item) =>
    (year === "all" || yearText(item.held_day) === year) &&
    (conventionId === "all" || item.convention_id === conventionId) &&
    (teamId === "all" || item.teams.some((team) => team.team_id === teamId))
  ), [competitions, year, conventionId, teamId]);
  const groups = useMemo(() => {
    const grouped = new Map<string, typeof visible>();
    visible.forEach((item) => {
      const key = yearText(item.held_day);
      grouped.set(key, [...(grouped.get(key) || []), item]);
    });
    return [...grouped.entries()];
  }, [visible]);

  return <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 }, pb: { xs: 13, md: 7 } }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
      <Button component={NextLink} href={returnPath} startIcon={<ArrowBackIcon />} sx={{ px: 0 }}>戻る</Button>
      <Button onClick={refresh} disabled={loading} startIcon={loading ? <CircularProgress size={16} /> : <RefreshIcon />}>更新</Button>
    </Stack>

    {error && <Alert severity="error" sx={{ mb: 3 }} action={<Button onClick={refresh} disabled={loading}>再試行</Button>}>{error}</Alert>}
    {loading && !data && <Box sx={{ py: 8, textAlign: "center" }}><CircularProgress /></Box>}
    {data && <>
      <Box component="header" sx={{ bgcolor: "#15243a", color: "white", borderRadius: 2,
        px: { xs: 3, md: 5 }, py: { xs: 4, md: 5 }, mb: 4 }}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 2, sm: 4 }} alignItems={{ xs: "flex-start", sm: "center" }}>
          <Avatar src={`https://media.api-sports.io/football/players/${playerId}.png`}
            alt={data.player.player_name} sx={{ width: { xs: 88, md: 116 }, height: { xs: 88, md: 116 }, bgcolor: "#32465e" }} />
          <Box>
            <Typography variant="overline" sx={{ color: "#a9bbcd", letterSpacing: 2 }}>PLAYER CAREER</Typography>
            <Typography component="h1" sx={{ fontSize: { xs: "2rem", md: "3rem" }, fontWeight: 800, lineHeight: 1.15, mb: 1 }}>
              {data.player.player_name}
            </Typography>
            <Typography sx={{ color: "#d4dfeb" }}>
              {data.player.position || "ポジション未設定"} · {data.player.nationality || "国籍未設定"}
            </Typography>
          </Box>
        </Stack>
        <Stack direction="row" spacing={3} flexWrap="wrap" useFlexGap sx={{ mt: 3, color: "#c1cfdd" }}>
          <Typography variant="body2">生年月日 {dateText(data.player.birth_date)}</Typography>
          <Typography variant="body2">身長 {data.player.height || "—"}</Typography>
          <Typography variant="body2">体重 {data.player.weight || "—"}</Typography>
        </Stack>
      </Box>

      <Box component="section" aria-label="通算記録" sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(3, 1fr)", md: "repeat(6, 1fr)" }, mb: 5 }}>
        {[
          ["得点", data.totals.goals], ["アシスト", data.totals.assists],
          ["出場記録", appearanceText(data.totals.appearances)], ["MOM", data.totals.mom],
          ["PKストップ", data.totals.penalty_stops], ["平均評価", ratingText(data.totals)],
        ].map(([label, value]) => <Box key={label} sx={{ py: 1.5, px: 2, borderLeft: 1, borderColor: "divider" }}>
          <Typography variant="caption" color="text.secondary">{label}</Typography>
          <Typography sx={{ fontSize: { xs: "1.15rem", md: "1.5rem" }, fontWeight: 700, lineHeight: 1.35 }}>{value}</Typography>
        </Box>)}
      </Box>

      <Box component="section">
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "flex-end" }} spacing={1} sx={{ mb: 2 }}>
          <Box><Typography component="h2" variant="h5" fontWeight={700}>大会キャリア</Typography>
            <Typography variant="body2" color="text.secondary">大会の開催日順。記録は確定済み試合から集計しています。</Typography></Box>
          <Typography variant="body2" color="text.secondary">{competitions.length}大会</Typography>
        </Stack>
        {competitions.length > 0 && <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 3 }}>
          <FormControl size="small" sx={{ minWidth: { sm: 150 } }}><InputLabel>開催年</InputLabel>
            <Select value={year} label="開催年" onChange={(event) => setYear(event.target.value)}>
              <MenuItem value="all">すべて</MenuItem>{years.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
            </Select></FormControl>
          <FormControl size="small" sx={{ minWidth: { sm: 230 } }}><InputLabel>大会</InputLabel>
            <Select value={conventionId} label="大会" onChange={(event) => setConventionId(event.target.value)}>
              <MenuItem value="all">すべて</MenuItem>{competitions.map((item) => <MenuItem key={item.convention_id} value={item.convention_id}>{item.convention_name} · {dateText(item.held_day)}</MenuItem>)}
            </Select></FormControl>
          <FormControl size="small" sx={{ minWidth: { sm: 230 } }}><InputLabel>チーム</InputLabel>
            <Select value={teamId} label="チーム" onChange={(event) => setTeamId(event.target.value)}>
              <MenuItem value="all">すべて</MenuItem>{teams.map((team) => <MenuItem key={team.id} value={team.id}>{team.name} · {team.convention}</MenuItem>)}
            </Select></FormControl>
        </Stack>}

        {competitions.length === 0 && <Typography color="text.secondary" sx={{ py: 5 }}>この選手の大会キャリアはまだありません。</Typography>}
        {competitions.length > 0 && visible.length === 0 && <Typography color="text.secondary" sx={{ py: 5 }}>条件に合う大会はありません。</Typography>}
        {groups.map(([groupYear, items]) => <Box key={groupYear} sx={{ mb: 4 }}>
          <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 1.5 }}>{groupYear}</Typography>
          <Box sx={{ borderLeft: 2, borderColor: "divider", pl: { xs: 1.5, md: 3 } }}>
            {items.map((competition) => <Accordion key={competition.convention_id} expanded={expanded.includes(competition.convention_id)}
              onChange={(_, open) => setExpanded((current) => open
                ? [...current, competition.convention_id] : current.filter((id) => id !== competition.convention_id))}
              disableGutters elevation={0} sx={{ borderBottom: 1, borderColor: "divider", "&:before": { display: "none" },
                bgcolor: competition.convention_id === initialConventionId ? "#f2f6fa" : "transparent" }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ px: { xs: 1, md: 2 }, py: 1 }}>
                <Box sx={{ width: "100%", pr: 2 }}>
                  <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={1}>
                    <Box><Typography variant="h6" fontWeight={700}>{competition.convention_name}</Typography>
                      <Typography variant="body2" color="text.secondary">{dateText(competition.held_day)} · {competition.teams.filter((team) => teamId === "all" || team.team_id === teamId).map((team) => team.team_name).join(" / ")}</Typography></Box>
                    <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "nowrap" }}>{competition.teams.reduce((sum, team) => sum + team.stats.goals, 0)}得点 · {competition.teams.reduce((sum, team) => sum + team.stats.assists, 0)}アシスト</Typography>
                  </Stack>
                </Box>
              </AccordionSummary>
              <AccordionDetails sx={{ px: { xs: 1, md: 2 }, pb: 3 }}>
                <Button component={NextLink} href={`/conventions/${competition.convention_id}`} size="small" sx={{ px: 0, mb: 2 }}>大会詳細へ</Button>
                <Stack spacing={3} divider={<Divider flexItem />}>
                  {competition.teams.filter((team) => teamId === "all" || team.team_id === teamId).map((team) => <Box key={team.team_id}>
                    <Stack direction="row" flexWrap="wrap" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                      <Typography component={NextLink} href={`/conventions/${competition.convention_id}/team/${team.team_id}`}
                        sx={{ color: "inherit", fontWeight: 700, textDecorationColor: "#9aabbc" }}>{team.team_name}</Typography>
                      <Chip size="small" variant="outlined" label={team.squad_registered ? "スカッド登録" : "試合記録のみ"} />
                    </Stack>
                    <StatLine stats={team.stats} />
                    {team.games.length === 0 ? <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>確定済み試合の個人記録はありません。</Typography> :
                      <Box sx={{ mt: 2, borderTop: 1, borderColor: "divider" }}>
                        {team.games.map((game) => <Box key={game.game_id} component={NextLink}
                          href={gameHref(competition.convention_id, game.game_id)}
                          sx={{ color: "inherit", textDecoration: "none", display: "block", py: 1.5, borderBottom: 1, borderColor: "divider", "&:hover": { bgcolor: "action.hover" } }}>
                          <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={1} sx={{ mb: 0.75 }}>
                            <Typography fontWeight={600}>対 {game.opponent_team_name}　{game.own_score ?? "—"} - {game.opponent_score ?? "—"}</Typography>
                            <Typography variant="caption" color="text.secondary">登録 {dateText(game.created_date)}</Typography>
                          </Stack>
                          <StatLine stats={game.stats} compact />
                          {game.stats.rating_count > 0 && <Typography variant="caption" color="text.secondary">評価 {ratingText(game.stats)}</Typography>}
                        </Box>)}
                      </Box>}
                  </Box>)}
                </Stack>
              </AccordionDetails>
            </Accordion>)}
          </Box>
        </Box>)}
      </Box>
    </>}
  </Container>;
}
