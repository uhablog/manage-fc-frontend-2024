"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import NextLink from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { UserProfile } from "@auth0/nextjs-auth0/client";
import {
  Accordion, AccordionDetails, AccordionSummary, Alert, Avatar, Box, Button, CircularProgress,
  Container, Divider, FormControl, InputLabel, MenuItem, Select, Stack, Tab, Tabs, TextField,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import RefreshIcon from "@mui/icons-material/Refresh";
import { Squad } from "@/types/Squads";
import { MatchResult, UserDashboardData, UserStats } from "@/types/UserDashboard";
import { HeadToHead, Member } from "@/types/MemberProfile";
import { memberHref, useMemberLinks } from "@/libs/useMemberLinks";
import { playerCareerHref } from "@/libs/playerCareerLinks";
import { useAdminAccess } from "@/libs/useAdminAccess";
import { useDetailTitle } from "@/libs/useDetailTitle";
import UserEmblem from "./UserEmblem";
import UserDisplayName from "./UserDisplayName";
import { AccountProfile } from "@/types/UserProfile";
import { OwnershipHistory, PlayerContributions, PlayerRanking, RecentForm, YearlyRecap } from "./UserAnalysis";

type Props = {
  user: UserProfile;
  initialData: UserDashboardData | null;
  memberId?: string;
  initialMember?: Member | null;
  initialHeadToHead?: HeadToHead | null;
  initialProfile?: AccountProfile | null;
};
type Position = "ALL" | "FW" | "MF" | "DF" | "GK" | "UNSET";
const positions: { value: Position; label: string }[] = [
  { value: "ALL", label: "すべて" }, { value: "FW", label: "FW" }, { value: "MF", label: "MF" },
  { value: "DF", label: "DF" }, { value: "GK", label: "GK" }, { value: "UNSET", label: "未設定" },
];

const winRate = (stats: UserStats) => stats.games ? `${Math.round(stats.wins / stats.games * 100)}%` : "—";
const resultLabel = (result: MatchResult) => ({ WIN: "勝", DRAW: "分", LOSS: "敗" })[result];
const resultColor = (result: MatchResult) => ({ WIN: "success.main", DRAW: "text.secondary", LOSS: "error.main" })[result];
const dateText = (value: string) => value ? new Date(value).toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" }) : "—";
const gameHref = (conventionId: string, gameId: string) => `/conventions/${conventionId}/games/detail/${gameId}`;

function SectionTitle({ title, detail }: { title: string; detail?: string }) {
  return <Stack direction="row" alignItems="baseline" justifyContent="space-between" sx={{ mb: 1.5, gap: 1 }}>
    <Typography variant="h6" fontWeight={700}>{title}</Typography>
    {detail && <Typography variant="caption" color="text.secondary">{detail}</Typography>}
  </Stack>;
}

function StatsStrip({ stats }: { stats: UserStats }) {
  const items = [
    ["試合", stats.games], ["勝", stats.wins], ["分", stats.draws], ["敗", stats.losses],
    ["勝率", winRate(stats)], ["得点", stats.goals_for], ["失点", stats.goals_against],
    ["得失点差", stats.goals_for - stats.goals_against],
  ];
  return <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(4, 1fr)", md: "repeat(8, 1fr)" }, borderTop: 1, borderBottom: 1, borderColor: "divider" }}>
    {items.map(([label, value]) => <Box key={label} sx={{ py: 2, px: 1, textAlign: "center", borderRight: 1, borderColor: "divider", "&:last-child": { borderRight: 0 }, "&:nth-of-type(4)": { borderRight: { xs: 0, md: 1 } }, borderBottom: { xs: 1, md: 0 }, "&:nth-of-type(n+5)": { borderBottom: 0 } }}>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="h6" fontWeight={700}>{value}</Typography>
    </Box>)}
  </Box>;
}

function Overview({ data, refreshKey, recapPath, memberIds, headToHead }: {
  data: UserDashboardData; refreshKey: number; recapPath: string;
  memberIds: Record<string, string>; headToHead?: HeadToHead | null;
}) {
  const [opponentQuery, setOpponentQuery] = useState("");
  const [opponentSort, setOpponentSort] = useState<"games" | "rate">("games");
  const opponents = useMemo(() => data.opponents
    .filter((opponent) => opponent.name.toLocaleLowerCase().includes(opponentQuery.toLocaleLowerCase()))
    .sort((a, b) => opponentSort === "games"
      ? b.games - a.games || a.name.localeCompare(b.name, "ja")
      : b.wins / b.games - a.wins / a.games || b.games - a.games), [data.opponents, opponentQuery, opponentSort]);
  const years = useMemo(() => {
    const groups = new Map<string, UserDashboardData["competitions"]>();
    for (const item of data.competitions) {
      const year = item.held_day ? String(item.held_day).slice(0, 4) : "開催日未設定";
      groups.set(year, [...(groups.get(year) || []), item]);
    }
    return [...groups.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [data.competitions]);
  const recapYears = useMemo(() => [...new Set(data.competitions
    .filter((item) => item.held_day)
    .map((item) => Number(String(item.held_day).slice(0, 4))))].sort((a, b) => b - a), [data.competitions]);

  return <Stack spacing={5} sx={{ mt: 4 }}>
    {headToHead && <Box component="section">
      <SectionTitle title="あなたとの対戦" detail="確定済み試合 · あなたから見た成績" />
      {headToHead.games === 0 ? <Typography color="text.secondary">直接対決はまだありません。</Typography> : <>
        <Typography>{headToHead.games}試合 · {headToHead.wins}勝 {headToHead.draws}分 {headToHead.losses}敗 · 得失点 {headToHead.goals_for}-{headToHead.goals_against}</Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
          {headToHead.recent_results.map((game) => <Button key={game.game_id} size="small" component={NextLink} href={gameHref(game.convention_id, game.game_id)}>
            {resultLabel(game.result)} {game.own_score}-{game.opponent_score}
          </Button>)}
        </Stack>
      </>}
    </Box>}
    <RecentForm data={data.recent_form} />
    <Box component="section">
      <SectionTitle title="直近の試合" detail="確定済みの直近5試合" />
      {data.recent_games.length === 0 ? <Typography color="text.secondary">確定済みの試合はまだありません。</Typography> :
        <Stack divider={<Divider flexItem />}>
          {data.recent_games.map((game) => <Box key={`${game.game_id}-${game.team_id}`} component={NextLink} href={gameHref(game.convention_id, game.game_id)} sx={{ display: "grid", gridTemplateColumns: { xs: "42px 1fr auto", sm: "48px 1fr 90px auto" }, gap: 2, alignItems: "center", py: 1.5, textDecoration: "none", color: "inherit", "&:hover": { bgcolor: "action.hover" } }}>
            <Typography fontWeight={700} color={resultColor(game.result)}>{resultLabel(game.result)}</Typography>
            <Box><Typography fontWeight={600}>{game.opponent_team_name}</Typography><Typography variant="caption" color="text.secondary">{game.convention_name} · {dateText(game.held_day)}</Typography></Box>
            <Typography sx={{ display: { xs: "none", sm: "block" } }} variant="body2" color="text.secondary">{game.team_name}</Typography>
            <Typography fontWeight={700} sx={{ whiteSpace: "nowrap" }}>{game.own_score} - {game.opponent_score}</Typography>
          </Box>)}
        </Stack>}
    </Box>

    <Box component="section">
      <SectionTitle title="対戦相手別成績" detail={`${data.opponents.length}人`} />
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 2 }}>
        <TextField size="small" label="相手を検索" value={opponentQuery} onChange={(event) => setOpponentQuery(event.target.value)} sx={{ flex: 1 }} />
        <FormControl size="small" sx={{ minWidth: 140 }}><InputLabel>並び順</InputLabel><Select label="並び順" value={opponentSort} onChange={(event) => setOpponentSort(event.target.value as "games" | "rate")}><MenuItem value="games">対戦数順</MenuItem><MenuItem value="rate">勝率順</MenuItem></Select></FormControl>
      </Stack>
      {data.opponents.length === 0 ? <Typography color="text.secondary">対戦記録はまだありません。</Typography> : opponents.length === 0 ? <Typography color="text.secondary">該当する相手がいません。</Typography> : opponents.map((opponent) =>
        <Accordion key={opponent.user_id} disableGutters elevation={0} sx={{ borderTop: 1, borderColor: "divider", "&:before": { display: "none" } }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}><Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", width: "100%", gap: 1, pr: 1 }}><Typography fontWeight={600}>{memberHref(opponent.user_id, memberIds) ? <Box component={NextLink} href={memberHref(opponent.user_id, memberIds)!} onClick={(event: React.MouseEvent) => event.stopPropagation()} sx={{ color: "inherit" }}>{opponent.name}</Box> : opponent.name}</Typography><Typography variant="body2" color="text.secondary">{opponent.games}試合 · {opponent.wins}勝 {opponent.draws}分 {opponent.losses}敗 · 勝率 {winRate(opponent)}</Typography></Box></AccordionSummary>
          <AccordionDetails><Stack spacing={1}>{opponent.recent_results.map((game) => <Stack key={game.game_id} direction="row" justifyContent="space-between" spacing={2}><Typography variant="body2" color="text.secondary">{dateText(game.held_day)}</Typography><Button component={NextLink} href={gameHref(game.convention_id, game.game_id)} size="small">{resultLabel(game.result)} {game.own_score} - {game.opponent_score}</Button></Stack>)}</Stack></AccordionDetails>
        </Accordion>)}
    </Box>

    <Box component="section">
      <SectionTitle title="大会別戦績" detail={`${data.competitions.length}大会 · 集計時点の順位`} />
      {years.length === 0 ? <Typography color="text.secondary">参加大会はまだありません。</Typography> : years.map(([year, competitions]) =>
        <Accordion key={year} defaultExpanded={year === years[0][0]} disableGutters elevation={0} sx={{ borderTop: 1, borderColor: "divider", "&:before": { display: "none" } }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography fontWeight={700}>{year}年 · {competitions.length}大会</Typography></AccordionSummary>
          <AccordionDetails><Stack divider={<Divider flexItem />}>{competitions.map((item) => <Box key={item.convention_id} sx={{ py: 1.5, display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 1 }}>
            <Box><Button component={NextLink} href={`/conventions/${item.convention_id}`} sx={{ p: 0, fontWeight: 700 }}>{item.convention_name}</Button><Typography variant="body2" color="text.secondary">{item.teams.map((team, index) => <span key={team.id}>{index > 0 ? " · " : ""}<Box component={NextLink} href={`/conventions/${item.convention_id}/team/${team.id}`} sx={{ color: "inherit" }}>{team.name}</Box> {team.rank ? `${team.rank}位` : "—"}</span>)}</Typography></Box>
            <Typography variant="body2">{item.games}試合 · {item.wins}勝 {item.draws}分 {item.losses}敗 · 勝率 {winRate(item)} · 得失点差 {item.goals_for - item.goals_against}</Typography>
          </Box>)}</Stack></AccordionDetails>
        </Accordion>)}
    </Box>

    <PlayerRanking rows={data.player_contributions} />
    <YearlyRecap years={recapYears} refreshKey={refreshKey} apiPath={recapPath} />
  </Stack>;
}

function Roster({ apiPath, active, contributions, showHistory, returnPath }: {
  apiPath: string; active: boolean; contributions: UserDashboardData["player_contributions"]; showHistory: boolean; returnPath: string;
}) {
  const [players, setPlayers] = useState<Squad[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [position, setPosition] = useState<Position>("ALL");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch(apiPath, { cache: "no-store" });
      const result = await response.json();
      const squads = result.data?.squads || result.squads;
      if (!response.ok || !result.success || !Array.isArray(squads)) throw new Error(result.message || "保有選手の取得に失敗しました。");
      setPlayers(squads);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "保有選手の取得に失敗しました。"); }
    finally { setLoading(false); }
  }, [apiPath]);
  useEffect(() => { if (active && players === null && !loading && !error) void load(); }, [active, players, loading, error, load]);
  const filtered = (players || []).filter((player) =>
    player.player_name.toLocaleLowerCase().includes(query.toLocaleLowerCase()) &&
    (position === "ALL" || (position === "UNSET" ? !player.position : player.position === position)));
  const currentIds = new Set((players || []).map((player) => Number(player.footballapi_player_id)));
  return <Box sx={{ mt: 4 }}>
    <SectionTitle title="現在の保有選手" detail={players ? `${filtered.length} / ${players.length}人` : undefined} />
    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 2 }}>
      <TextField size="small" label="選手名を検索" value={query} onChange={(event) => setQuery(event.target.value)} sx={{ flex: 1 }} />
      <FormControl size="small" sx={{ minWidth: 150 }}><InputLabel>ポジション</InputLabel><Select value={position} label="ポジション" onChange={(event) => setPosition(event.target.value as Position)}>{positions.map((item) => <MenuItem key={item.value} value={item.value}>{item.label}</MenuItem>)}</Select></FormControl>
      <Button onClick={load} disabled={loading} startIcon={<RefreshIcon />}>更新</Button>
    </Stack>
    {loading && <Box sx={{ py: 5, textAlign: "center" }}><CircularProgress size={28} /></Box>}
    {error && <Alert severity="error" action={<Button onClick={load}>再試行</Button>}>{error}</Alert>}
    {!loading && !error && players && (players.length === 0 ? <Typography color="text.secondary">現在保有している選手はいません。</Typography> : filtered.length === 0 ? <Typography color="text.secondary">条件に合う選手がいません。</Typography> :
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, columnGap: 4 }}>
        {filtered.map((player) => <Stack key={player.id} component={NextLink} href={playerCareerHref(player.footballapi_player_id, `${returnPath}?tab=squad`)} direction="row" alignItems="center" spacing={2} sx={{ py: 1.5, borderBottom: 1, borderColor: "divider", textDecoration: "none", color: "inherit", "&:hover": { bgcolor: "action.hover" } }}>
          <Avatar src={`https://media.api-sports.io/football/players/${player.footballapi_player_id}.png`} alt={player.player_name} />
          <Typography sx={{ flex: 1 }} fontWeight={600}>{player.player_name}</Typography>
          <Typography variant="body2" color="text.secondary">{player.position || "未設定"}</Typography>
        </Stack>)}
      </Box>)}
    <PlayerContributions rows={contributions} currentIds={currentIds} />
    {showHistory && <OwnershipHistory active={active} />}
  </Box>;
}

export default function DisplayUserInfo({ user, initialData, memberId, initialMember, initialHeadToHead, initialProfile }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const memberIds = useMemberLinks();
  const isSelf = !memberId;
  const isAdmin = useAdminAccess();
  const basePath = memberId ? `/members/${memberId}` : "/user";
  const dashboardPath = memberId ? `/api/user/members/${memberId}/dashboard` : "/api/user/dashboard";
  const recapPath = memberId ? `/api/user/members/${memberId}/recap` : "/api/user/recap";
  const squadsPath = memberId ? `/api/user/members/${memberId}/squads`
    : `/api/user/squads?user_id=${encodeURIComponent(user.sub || "")}`;
  const tab = searchParams.get("tab") === "squad" ? 1 : 0;
  const [data, setData] = useState(initialData);
  const [member, setMember] = useState(initialMember || null);
  useDetailTitle(isSelf ? null : member?.nickname);
  const [headToHead, setHeadToHead] = useState(initialHeadToHead || null);
  const [error, setError] = useState(initialData ? "" : "概要の取得に失敗しました。");
  const [loading, setLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [openedRoster, setOpenedRoster] = useState(tab === 1);
  useEffect(() => { if (tab === 1) setOpenedRoster(true); }, [tab]);
  const refresh = async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch(dashboardPath, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "概要の取得に失敗しました。");
      if (memberId) {
        setData(result.data.dashboard);
        setMember(result.data.member);
        setHeadToHead(result.data.head_to_head);
      } else {
        setData(result.data);
      }
      setRefreshKey((value) => value + 1);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "概要の取得に失敗しました。"); }
    finally { setLoading(false); }
  };
  const onTabChange = (_: React.SyntheticEvent, value: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === 1) params.set("tab", "squad"); else params.delete("tab");
    router.push(`${basePath}${params.toString() ? `?${params}` : ""}`, { scroll: false });
  };
  return <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 }, pb: { xs: 12, md: 6 } }}>
    <Stack direction={{ xs: "column", sm: "row" }} alignItems={{ xs: "flex-start", sm: "center" }} justifyContent="space-between" spacing={2} sx={{ mb: 3 }}>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ minWidth: 0, maxWidth: '100%' }}>
        <Avatar src={isSelf ? user.picture || undefined : member?.emblem_url || undefined} alt={isSelf ? "プロフィール" : member?.nickname || "メンバー"} sx={{ width: 64, height: 64, flexShrink: 0 }} />
        <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}><Typography variant="overline" color="text.secondary">{isSelf ? "マイページ" : "メンバープロフィール"}</Typography>
          {isSelf ? <UserDisplayName initialProfile={initialProfile} defaultName={user.nickname || undefined}/>
            : <Typography variant="h4" component="h1" fontWeight={700}>{member?.nickname || "メンバー"}</Typography>}
          <Typography variant="body2" color="text.secondary">確定済み試合の戦績</Typography></Box>
      </Stack>
      {isSelf ? <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap>{isAdmin && <Button component={NextLink} href="/admin/players" variant="outlined" size="small">管理</Button>}<UserEmblem userId={user.sub || ""} compact /><Button href="/api/auth/logout" size="small" color="inherit">ログアウト</Button></Stack>
        : <Button component={NextLink} href="/members">メンバー一覧へ</Button>}
    </Stack>
    {data && <StatsStrip stats={data.summary} />}
    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 3, borderBottom: 1, borderColor: "divider" }}>
      <Tabs value={tab} onChange={onTabChange} aria-label="マイページ"><Tab label="概要" /><Tab label={data ? `保有選手 ${data.squad_counts.total}` : "保有選手"} /></Tabs>
      {tab === 0 && <Button size="small" onClick={refresh} disabled={loading} startIcon={loading ? <CircularProgress size={16} /> : <RefreshIcon />}>更新</Button>}
    </Stack>
    <Box hidden={tab !== 0}>
      {loading && !data && <Box sx={{ py: 5, textAlign: "center" }}><CircularProgress /></Box>}
      {error && <Alert severity="error" sx={{ mt: 3 }} action={<Button onClick={refresh}>再試行</Button>}>{error}</Alert>}
      {data && <Overview data={data} refreshKey={refreshKey} recapPath={recapPath} memberIds={memberIds} headToHead={isSelf ? null : headToHead} />}
    </Box>
    <Box hidden={tab !== 1}>{openedRoster && data && <Roster apiPath={squadsPath} active={tab === 1} contributions={data.player_contributions} showHistory={isSelf} returnPath={basePath} />}</Box>
  </Container>;
}
