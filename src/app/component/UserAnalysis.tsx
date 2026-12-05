"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { playerCareerHref } from "@/libs/playerCareerLinks";
import { Alert, Box, Button, Chip, CircularProgress, Divider, FormControl, InputLabel, MenuItem, Select, Stack, TextField, Typography } from "@mui/material";
import { UserDashboardData, UserOwnershipEntry, UserPlayerContribution, UserYearlyRecap } from "@/types/UserDashboard";

const gameHref = (conventionId: string, gameId: string) => `/conventions/${conventionId}/games/detail/${gameId}`;
const metricLabels = { goals: "得点", assists: "アシスト", ga: "G+A", mom: "MOM", penalty_stops: "PKストップ", average_rating: "平均評価点" } as const;
type Metric = keyof typeof metricLabels;
type Aggregated = Omit<UserPlayerContribution, "year">;

function aggregate(rows: UserPlayerContribution[]): Aggregated[] {
  const players = new Map<number, Aggregated>();
  for (const row of rows) {
    const current = players.get(row.footballapi_player_id) || {
      footballapi_player_id: row.footballapi_player_id, player_name: row.player_name,
      goals: 0, assists: 0, ga: 0, mom: 0, penalty_stops: 0, rating_sum: 0, rating_count: 0,
    };
    if (!players.has(row.footballapi_player_id)) current.player_name = row.player_name;
    for (const key of ["goals", "assists", "ga", "mom", "penalty_stops", "rating_sum", "rating_count"] as const) current[key] += row[key];
    players.set(row.footballapi_player_id, current);
  }
  return [...players.values()];
}

const valueOf = (player: Aggregated, metric: Metric) => metric === "average_rating"
  ? (player.rating_count ? player.rating_sum / player.rating_count : 0) : player[metric];

export function RecentForm({ data }: { data: UserDashboardData["recent_form"] }) {
  const last = data.last_five;
  return <Box component="section">
    <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>最近の調子</Typography>
    {data.results.length === 0 ? <Typography color="text.secondary">確定済み試合はまだありません。</Typography> : <>
      <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
        {data.results.map((game) => <Chip key={`${game.game_id}-${game.team_id}`} component={NextLink} clickable
          href={gameHref(game.convention_id, game.game_id)}
          label={{ WIN: "勝", DRAW: "分", LOSS: "敗" }[game.result]}
          color={{ WIN: "success", DRAW: "default", LOSS: "error" }[game.result] as "success" | "default" | "error"}
          variant={game.result === "DRAW" ? "outlined" : "filled"} />)}
      </Stack>
      <Typography variant="body2" color="text.secondary">直近5試合: {last.wins}勝 {last.draws}分 {last.losses}敗 · 勝率 {last.games ? `${Math.round(last.wins / last.games * 100)}%` : "—"} · 得失点差 {last.goals_for - last.goals_against}</Typography>
    </>}
  </Box>;
}

export function PlayerRanking({ rows }: { rows: UserPlayerContribution[] }) {
  const pathname = usePathname();
  const [metric, setMetric] = useState<Metric>("goals");
  const [expanded, setExpanded] = useState(false);
  const ranked = useMemo(() => aggregate(rows).filter((player) => metric === "average_rating" ? player.rating_count > 0 : valueOf(player, metric) > 0)
    .sort((a, b) => valueOf(b, metric) - valueOf(a, metric) || a.footballapi_player_id - b.footballapi_player_id), [rows, metric]);
  return <Box component="section">
    <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>選手ランキング</Typography>
    <FormControl size="small" sx={{ minWidth: 170, mb: 2 }}><InputLabel>指標</InputLabel><Select label="指標" value={metric} onChange={(event) => { setMetric(event.target.value as Metric); setExpanded(false); }}>
      {Object.entries(metricLabels).map(([key, label]) => <MenuItem key={key} value={key}>{label}</MenuItem>)}
    </Select></FormControl>
    {ranked.length === 0 ? <Typography color="text.secondary">この指標の記録はまだありません。</Typography> : <>
      <Stack divider={<Divider flexItem />}>{ranked.slice(0, expanded ? undefined : 5).map((player, index) => <Stack key={player.footballapi_player_id} direction="row" spacing={2} alignItems="center" sx={{ py: 1 }}>
        <Typography color="text.secondary" sx={{ width: 28 }}>{index + 1}</Typography>
        <Typography component={NextLink} href={playerCareerHref(player.footballapi_player_id, pathname)} sx={{ color: "inherit", flex: 1 }}>{player.player_name}</Typography>
        <Typography fontWeight={700}>{metric === "average_rating" ? `${valueOf(player, metric).toFixed(2)} (${player.rating_count}試合)` : valueOf(player, metric)}</Typography>
      </Stack>)}</Stack>
      {ranked.length > 5 && <Button onClick={() => setExpanded(!expanded)}>{expanded ? "5人に戻す" : `全${ranked.length}人を表示`}</Button>}
    </>}
  </Box>;
}

export function YearlyRecap({ years, refreshKey, apiPath = "/api/user/recap" }: { years: number[]; refreshKey: number; apiPath?: string }) {
  const [year, setYear] = useState<number | "">(years[0] ?? "");
  const [data, setData] = useState<UserYearlyRecap | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [retry, setRetry] = useState(0);
  const load = useCallback(async () => {
    if (year === "") return;
    setLoading(true); setError("");
    try {
      const response = await fetch(`${apiPath}?year=${year}`, { cache: "no-store" });
      const body = await response.json();
      if (!response.ok || !body.success) throw new Error(body.message || "年間振り返りを取得できませんでした。");
      setData(body.data);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "年間振り返りを取得できませんでした。"); }
    finally { setLoading(false); }
  }, [year, apiPath]);
  useEffect(() => { void load(); }, [load, refreshKey, retry]);
  useEffect(() => { if (years.length && !years.includes(Number(year))) setYear(years[0]); }, [year, years]);
  return <Box component="section">
    <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>年間振り返り</Typography>
    {years.length === 0 ? <Typography color="text.secondary">開催年が設定された参加大会はありません。</Typography> : <>
      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        <FormControl size="small" sx={{ minWidth: 120 }}><InputLabel>開催年</InputLabel><Select label="開催年" value={year} onChange={(event) => { setData(null); setYear(Number(event.target.value)); }}>
          {years.map((value) => <MenuItem key={value} value={value}>{value}年</MenuItem>)}
        </Select></FormControl>
        <Button onClick={() => setRetry((value) => value + 1)} disabled={loading}>更新</Button>
      </Stack>
      {loading && <CircularProgress size={24} />}
      {error && <Alert severity="error" action={<Button onClick={() => setRetry((value) => value + 1)}>再試行</Button>}>{error}</Alert>}
      {!loading && !error && data && <Stack spacing={1.5}>
        <Typography>{data.summary.games}試合 · {data.summary.wins}勝 {data.summary.draws}分 {data.summary.losses}敗 · 得失点 {data.summary.goals_for}-{data.summary.goals_against} · 最高順位 {data.highest_rank ? `${data.highest_rank}位` : "—"}</Typography>
        {data.competitions.length === 0 ? <Typography color="text.secondary">この年の参加大会はありません。</Typography> : data.competitions.map((item) => <Typography key={item.convention_id} variant="body2">
          <Box component={NextLink} href={`/conventions/${item.convention_id}`} sx={{ color: "inherit" }}>{item.convention_name}</Box> · {item.teams.map((team) => `${team.name} ${team.rank ? `${team.rank}位` : "—"}`).join(" / ")} (集計時点)
        </Typography>)}
        <Typography variant="body2">最多得点: {data.leaders.goals ? `${data.leaders.goals.player_name} ${data.leaders.goals.count}` : "—"} · 最多アシスト: {data.leaders.assists ? `${data.leaders.assists.player_name} ${data.leaders.assists.count}` : "—"} · 最多MOM: {data.leaders.mom ? `${data.leaders.mom.player_name} ${data.leaders.mom.count}` : "—"}</Typography>
        <Typography variant="body2">最大得点差の勝利: {data.biggest_win ? <Box component={NextLink} href={gameHref(data.biggest_win.convention_id, data.biggest_win.game_id)} sx={{ color: "inherit" }}>{data.biggest_win.convention_name} {data.biggest_win.own_score}-{data.biggest_win.opponent_score}</Box> : "—"}</Typography>
      </Stack>}
    </>}
  </Box>;
}

export function PlayerContributions({ rows, currentIds }: { rows: UserPlayerContribution[]; currentIds: Set<number> }) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [year, setYear] = useState<number | "all">("all");
  const years = useMemo(() => [...new Set(rows.map((row) => row.year))].sort((a, b) => b - a), [rows]);
  const filtered = useMemo(() => aggregate(rows.filter((row) => year === "all" || row.year === year))
    .filter((player) => player.player_name.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
    .sort((a, b) => b.ga - a.ga || a.footballapi_player_id - b.footballapi_player_id), [rows, year, query]);
  return <Box component="section" sx={{ mt: 5 }}>
    <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>大会での貢献</Typography>
    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>試合当時に担当したチームの確定済み記録です。現在の保有状況で過去の記録は変わりません。</Typography>
    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 2 }}>
      <TextField size="small" label="選手名を検索" value={query} onChange={(event) => setQuery(event.target.value)} sx={{ flex: 1 }} />
      <FormControl size="small" sx={{ minWidth: 130 }}><InputLabel>開催年</InputLabel><Select label="開催年" value={year} onChange={(event) => setYear(event.target.value as number | "all")}>
        <MenuItem value="all">すべて</MenuItem>{years.map((value) => <MenuItem value={value} key={value}>{value}年</MenuItem>)}
      </Select></FormControl>
    </Stack>
    {rows.length === 0 ? <Typography color="text.secondary">選手の記録はまだありません。</Typography> : filtered.length === 0 ? <Typography color="text.secondary">条件に合う記録はありません。</Typography> :
      <Stack divider={<Divider flexItem />}>{filtered.map((player) => <Box key={player.footballapi_player_id} sx={{ py: 1.5, display: "flex", flexWrap: "wrap", gap: 1, justifyContent: "space-between" }}>
        <Stack direction="row" spacing={1} alignItems="center"><Typography component={NextLink} href={playerCareerHref(player.footballapi_player_id, `${pathname}?tab=squad`)} sx={{ color: "inherit", fontWeight: 600 }}>{player.player_name}</Typography>{currentIds.has(player.footballapi_player_id) && <Chip size="small" label="現保有" />}</Stack>
        <Typography variant="body2">得点 {player.goals} · アシスト {player.assists} · G+A {player.ga} · MOM {player.mom} · PKストップ {player.penalty_stops} · 評価 {player.rating_count ? `${(player.rating_sum / player.rating_count).toFixed(2)} (${player.rating_count}試合)` : "—"}</Typography>
      </Box>)}</Stack>}
  </Box>;
}

export function OwnershipHistory({ active }: { active: boolean }) {
  const pathname = usePathname();
  const [entries, setEntries] = useState<UserOwnershipEntry[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const load = useCallback(async (next?: string) => {
    setLoading(true); setError("");
    try {
      const response = await fetch(`/api/user/ownership-history${next ? `?cursor=${encodeURIComponent(next)}` : ""}`, { cache: "no-store" });
      const body = await response.json();
      if (!response.ok || !body.success) throw new Error(body.message || "履歴の取得に失敗しました。");
      setEntries((previous) => next ? [...previous, ...body.data.entries] : body.data.entries);
      setCursor(body.data.next_cursor);
      setLoaded(true);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "履歴の取得に失敗しました。"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { if (active && !loaded && !loading && !error) void load(); }, [active, loaded, loading, error, load]);
  const actionLabel = (entry: UserOwnershipEntry) => {
    if (entry.action === "import") return `組織に取り込み · ${entry.new_owner_name || "フリー"}`;
    if (entry.action === "unassign") return `${entry.previous_owner_name || "フリー"} → フリー`;
    return `${entry.previous_owner_name || "フリー"} → ${entry.new_owner_name || "フリー"}`;
  };
  return <Box component="section" sx={{ mt: 5 }}>
    <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>保有変更履歴</Typography>
    <Button size="small" onClick={() => void load()} disabled={loading} sx={{ mb: 1 }}>更新</Button>
    {loading && <CircularProgress size={24} sx={{ ml: 2 }} />}
    {error && <Alert severity="error" action={<Button onClick={() => void load(cursor || undefined)}>再試行</Button>}>{error}</Alert>}
    {loaded && entries.length === 0 && <Typography color="text.secondary">履歴機能の開始後に変更はありません。</Typography>}
    <Stack divider={<Divider flexItem />}>{entries.map((entry) => <Box key={entry.id} sx={{ py: 1.25 }}>
      <Typography component={NextLink} href={playerCareerHref(entry.footballapi_player_id, `${pathname}?tab=squad`)} sx={{ color: "inherit", fontWeight: 600 }}>{entry.player_name}</Typography>
      <Typography variant="body2">{actionLabel(entry)}</Typography>
      <Typography variant="caption" color="text.secondary">{new Date(entry.changed_date).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })} · 操作: {entry.changed_by_name || "—"}</Typography>
    </Box>)}</Stack>
    {cursor && <Button onClick={() => void load(cursor)} disabled={loading}>続きを読み込む</Button>}
  </Box>;
}
