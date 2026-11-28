"use client";

import ConventionCopyDialog from "@/app/component/ConventionCopyDialog";
import { getRecentConventions, rememberConvention } from "@/libs/recentConventions";
import { ConventionDashboardData, DashboardConvention, PendingConventionGame } from "@/types/ConventionDashboard";
import { Add, ArrowForward, ContentCopy } from "@mui/icons-material";
import { Alert, Box, Button, Chip, CircularProgress, Collapse, Divider, FormControlLabel, MenuItem, Paper, Stack, Switch, TextField, Typography } from "@mui/material";
import NextLink from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Props = { initialData: ConventionDashboardData | null };
const shortDate = (value: string) => value.slice(0, 10);
const dateLabel = (value: string) => shortDate(value).replaceAll("-", "/");
const dayIndex = (value: string) => {
  const [year, month, day] = shortDate(value).split("-").map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
};
const tokyoToday = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((item) => item.type === type)?.value || "";
  return `${part("year")}-${part("month")}-${part("day")}`;
};
const timingLabel = (value: string, today: string) => {
  const offset = dayIndex(value) - dayIndex(today);
  if (offset === 0) return "今日";
  if (offset < 0) return "過去";
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
  return offset <= 7 - (weekday || 7) ? "今週" : "開催予定";
};

function ConventionRow({ item, onCopy }: { item: DashboardConvention; onCopy: (item: DashboardConvention) => void }) {
  const pending = item.game_count - item.confirmed_game_count;
  return <Box sx={{ py: 2, borderBottom: 1, borderColor: "divider" }}>
    <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} alignItems={{ xs: "stretch", md: "center" }} justifyContent="space-between">
      <Box sx={{ minWidth: 0 }}>
        <Typography component={NextLink} href={`/conventions/${item.id}`} onClick={() => rememberConvention(item.id)}
          variant="h6" sx={{ color: "text.primary", textDecoration: "none", fontWeight: 700, "&:hover": { color: "primary.main" } }}>
          {item.convention_name}
        </Typography>
        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center" sx={{ mt: 0.5 }}>
          <Typography variant="body2" color="text.secondary">{dateLabel(item.held_day)}</Typography>
          <Chip size="small" variant="outlined" label={timingLabel(item.held_day, tokyoToday())} />
          <Typography variant="body2" color="text.secondary">{item.team_count}チーム</Typography>
          <Typography variant="body2" color="text.secondary">
            {item.game_count === 0 ? "試合未作成" : `確定済み ${item.confirmed_game_count} / ${item.game_count} 試合`}
          </Typography>
          {pending > 0 && <Chip size="small" color="warning" label={`要対応 ${pending}`} />}
        </Stack>
      </Box>
      <Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap">
        <Button component={NextLink} href={`/conventions/${item.id}`} size="small" endIcon={<ArrowForward />}>詳細</Button>
        <Button component={NextLink} href={`/conventions/${item.id}/games/add`} size="small">試合作成</Button>
        <Button size="small" startIcon={<ContentCopy />} onClick={() => onCopy(item)}>コピー</Button>
      </Stack>
    </Stack>
  </Box>;
}

function PendingRow({ game }: { game: PendingConventionGame }) {
  return <Box component={NextLink} href={`/conventions/${game.convention_id}/games/detail/${game.game_id}`}
    sx={{ display: "block", py: 1.75, px: 1, mx: -1, color: "text.primary", textDecoration: "none",
      borderBottom: 1, borderColor: "divider", borderRadius: 1, "&:hover": { bgcolor: "action.hover" } }}>
    <Stack direction={{ xs: "column", sm: "row" }} spacing={1} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }}>
      <Box>
        <Typography variant="body2" color="text.secondary">{game.convention_name} · {dateLabel(game.held_day)}</Typography>
        <Typography fontWeight={700}>{game.home_team_name} {game.home_team_score} – {game.away_team_score} {game.away_team_name}</Typography>
      </Box>
      <Stack direction="row" spacing={1} alignItems="center">
        {game.has_events && <Chip size="small" color="warning" label="イベント登録あり" />}
        <ArrowForward fontSize="small" color="action" />
      </Stack>
    </Stack>
  </Box>;
}

export default function DisplayConventions({ initialData }: Props) {
  const [data, setData] = useState<ConventionDashboardData | null>(initialData);
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [year, setYear] = useState("all");
  const [onlyPending, setOnlyPending] = useState(false);
  const [showAllPending, setShowAllPending] = useState(false);
  const [openYears, setOpenYears] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [copyTarget, setCopyTarget] = useState<DashboardConvention | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);
  const hasDataRef = useRef(Boolean(initialData));

  const refresh = useCallback(async () => {
    if (document.visibilityState === "hidden" || inFlightRef.current) return;
    const controller = new AbortController();
    controllerRef.current = controller;
    inFlightRef.current = true;
    try {
      const response = await fetch("/api/convention/dashboard", { cache: "no-store", signal: controller.signal });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message);
      if (!controller.signal.aborted) {
        setData(result.data);
        hasDataRef.current = true;
        setError(false);
      }
    } catch {
      if (!controller.signal.aborted && !hasDataRef.current) setError(true);
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
        inFlightRef.current = false;
      }
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    setRecentIds(getRecentConventions());
    if (!initialData) void refresh();
    const interval = window.setInterval(() => { void refresh(); }, 10000);
    const onResume = () => {
      if (document.visibilityState === "hidden") {
        controllerRef.current?.abort();
        controllerRef.current = null;
        inFlightRef.current = false;
      }
      else void refresh();
    };
    document.addEventListener("visibilitychange", onResume);
    window.addEventListener("focus", onResume);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onResume);
      window.removeEventListener("focus", onResume);
      controllerRef.current?.abort();
    };
  }, [initialData, refresh]);

  const conventions = useMemo(() => data?.conventions || [], [data]);
  const pendingGames = data?.pending_games || [];
  const years = useMemo(() => [...new Set(conventions.map((item) => shortDate(item.held_day).slice(0, 4)))].sort().reverse(), [conventions]);
  const filtered = conventions.filter((item) => item.convention_name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())
    && (year === "all" || shortDate(item.held_day).startsWith(year))
    && (!onlyPending || item.game_count > item.confirmed_game_count));
  const today = dayIndex(tokyoToday());
  const upcoming = filtered.filter((item) => dayIndex(item.held_day) >= today);
  const past = filtered.filter((item) => dayIndex(item.held_day) < today);
  const pastYears = [...new Set(past.map((item) => shortDate(item.held_day).slice(0, 4)))].sort().reverse();
  const filtering = Boolean(search.trim()) || year !== "all" || onlyPending;
  const recent = recentIds.map((id) => conventions.find((item) => item.id === id)).filter((item): item is DashboardConvention => Boolean(item));
  const visiblePending = showAllPending ? pendingGames : pendingGames.slice(0, 5);

  return <Box sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, sm: 3 }, pt: { xs: 2, md: 4 }, pb: { xs: 12, md: 5 } }}>
    <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="space-between" alignItems={{ xs: "stretch", sm: "center" }} sx={{ mb: 4 }}>
      <Box>
        <Typography variant="overline" color="primary">大会運営</Typography>
        <Typography variant="h4" component="h1" fontWeight={800}>大会</Typography>
        <Typography color="text.secondary">試合の確認と大会への移動をここから。</Typography>
      </Box>
      <Button component={NextLink} href="/conventions/add" variant="contained" startIcon={<Add />} sx={{ alignSelf: { xs: "stretch", sm: "center" } }}>大会を作成</Button>
    </Stack>
    {loading && !data && <Box sx={{ textAlign: "center", py: 10 }}><CircularProgress aria-label="大会を読み込み中" /></Box>}
    {error && !data && <Alert severity="error" action={<Button onClick={() => { setLoading(true); void refresh(); }}>再試行</Button>}>大会情報を取得できませんでした。</Alert>}
    {data && <>
      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, mb: 5, borderRadius: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="baseline" spacing={2}>
          <Box>
            <Typography variant="overline" color="warning.main">次に対応する試合</Typography>
            <Typography variant="h5" component="h2" fontWeight={700}>要対応 <Typography component="span" variant="h5" color="text.secondary">{pendingGames.length}</Typography></Typography>
          </Box>
          {pendingGames.length > 5 && <Button onClick={() => setShowAllPending((old) => !old)} size="small">{showAllPending ? "5件に戻す" : `全${pendingGames.length}件を見る`}</Button>}
        </Stack>
        {pendingGames.length === 0
          ? <Typography color="text.secondary" sx={{ mt: 2 }}>未確定の試合はありません。</Typography>
          : <Box sx={{ mt: 1 }}>{visiblePending.map((game) => <PendingRow key={game.game_id} game={game} />)}</Box>}
      </Paper>
      {conventions.length === 0 ? <Box sx={{ py: 8, textAlign: "center" }}>
        <Typography variant="h6">まだ大会がありません</Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>大会を作成すると、参加チームや試合を管理できます。</Typography>
        <Button component={NextLink} href="/conventions/add" variant="outlined">最初の大会を作成</Button>
      </Box> : <>
        {recent.length > 0 && <Box sx={{ mb: 5 }}>
          <Typography variant="overline" color="text.secondary">最近開いた大会</Typography>
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1 }}>
            {recent.map((item) => <Button key={item.id} component={NextLink} href={`/conventions/${item.id}`} variant="outlined" size="small" onClick={() => rememberConvention(item.id)}>{item.convention_name}</Button>)}
          </Stack>
        </Box>}
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems={{ xs: "stretch", md: "center" }} sx={{ mb: 2 }}>
          <Typography variant="h5" component="h2" fontWeight={700} sx={{ flex: 1 }}>大会一覧</Typography>
          <TextField size="small" label="大会名で検索" value={search} onChange={(event) => setSearch(event.target.value)} sx={{ minWidth: { md: 240 } }} />
          <TextField size="small" select label="開催年" value={year} onChange={(event) => setYear(event.target.value)} sx={{ minWidth: { md: 125 } }}>
            <MenuItem value="all">すべて</MenuItem>
            {years.map((value) => <MenuItem key={value} value={value}>{value}年</MenuItem>)}
          </TextField>
          <FormControlLabel control={<Switch checked={onlyPending} onChange={(event) => setOnlyPending(event.target.checked)} />} label="要対応のみ" sx={{ mr: 0 }} />
        </Stack>
        <Divider />
        {filtered.length === 0 ? <Typography color="text.secondary" sx={{ py: 6, textAlign: "center" }}>条件に一致する大会はありません。</Typography> : <>
          {upcoming.map((item) => <ConventionRow key={item.id} item={item} onCopy={setCopyTarget} />)}
          {pastYears.length > 0 && <Box sx={{ mt: upcoming.length ? 4 : 1 }}>
            <Typography variant="overline" color="text.secondary">過去の大会</Typography>
            {pastYears.map((value) => <Box key={value} sx={{ borderBottom: 1, borderColor: "divider" }}>
              {filtering ? <Typography fontWeight={700} sx={{ py: 1.75 }}>{value}年</Typography> :
                <Button fullWidth onClick={() => setOpenYears((old) => old.includes(value) ? old.filter((item) => item !== value) : [...old, value])}
                  aria-expanded={openYears.includes(value)} sx={{ justifyContent: "space-between", py: 1.75, color: "text.primary" }}>
                  {value}年 <Typography component="span" color="text.secondary" variant="body2">{past.filter((item) => shortDate(item.held_day).startsWith(value)).length}大会 · {openYears.includes(value) ? "閉じる" : "開く"}</Typography>
                </Button>}
              <Collapse in={filtering || openYears.includes(value)}>
                <Box sx={{ pl: { xs: 1, sm: 2 } }}>{past.filter((item) => shortDate(item.held_day).startsWith(value)).map((item) => <ConventionRow key={item.id} item={item} onCopy={setCopyTarget} />)}</Box>
              </Collapse>
            </Box>)}
          </Box>}
        </>}
      </>}
    </>}
    {copyTarget && <ConventionCopyDialog convention={copyTarget} onClose={() => setCopyTarget(null)} />}
  </Box>;
}
