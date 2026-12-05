'use client';

import { useEffect, useRef, useState } from 'react';
import NextLink from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Alert, Avatar, Box, Button, CircularProgress, Container, FormControl, InputLabel,
  Link, MenuItem, Select, Stack, Tab, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Tabs, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import { rankingSearchParams } from '@/libs/orgRankings';
import {
  memberRankingMetrics, playerRankingMetrics, MemberRankingRow, OrgRankingsData,
  OrgRankingsResponse, PlayerRankingRow, RankingMetric, RankingQuery,
} from '@/types/OrgRankings';

const failureMessage = '年間ランキングの取得に失敗しました。';

function valueText(row: MemberRankingRow | PlayerRankingRow, metric: RankingMetric) {
  if (metric === 'win_rate' && 'win_rate' in row) return `${(row.win_rate * 100).toFixed(1)}%`;
  if (metric === 'average_rating' && 'average_rating' in row) return row.average_rating?.toFixed(2) ?? '—';
  const value = (row as unknown as Record<string, number>)[metric];
  return metric === 'goal_difference' && value > 0 ? `+${value}` : String(value);
}

function MemberName({ row, viewerId }: { row: MemberRankingRow; viewerId: string }) {
  return <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
    <Avatar src={row.emblem_url || undefined} alt="" sx={{ width: 36, height: 36, flexShrink: 0 }}>{Array.from(row.nickname)[0]}</Avatar>
    <Link component={NextLink} href={row.user_id === viewerId ? '/user' : `/members/${row.member_id}`}
      underline="hover" color="inherit" fontWeight={600} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      {row.nickname}{row.user_id === viewerId ? '（自分）' : ''}
    </Link>
  </Stack>;
}

function OwnerName({ row, viewerId }: { row: PlayerRankingRow; viewerId: string }) {
  if (!row.user_id) return <Typography variant="body2" color="text.secondary">担当未設定</Typography>;
  if (!row.member_id) return <Typography variant="body2" color="text.secondary">{row.nickname}（退会済み）</Typography>;
  return <Link component={NextLink} href={row.user_id === viewerId ? '/user' : `/members/${row.member_id}`}
    underline="hover" color="text.secondary" variant="body2" sx={{ overflowWrap: 'anywhere' }}>{row.nickname}</Link>;
}

function PlayerName({ row, returnTo }: { row: PlayerRankingRow; returnTo: string }) {
  return <Link component={NextLink} href={`/player/${row.footballapi_player_id}?return_to=${encodeURIComponent(returnTo)}`}
    underline="hover" color="inherit" fontWeight={600}>{row.player_name}</Link>;
}

function RankingList({ data, viewerId, returnTo }: { data: OrgRankingsData; viewerId: string; returnTo: string }) {
  const label = data.target === 'members' ? memberRankingMetrics[data.metric] : playerRankingMetrics[data.metric];
  return <>
    <TableContainer sx={{ display: { xs: 'none', md: 'block' } }}>
      <Table aria-label={`${data.year}年 ${label}ランキング`}>
        <TableHead><TableRow>
          <TableCell sx={{ width: 80 }}>順位</TableCell><TableCell>{data.target === 'members' ? 'メンバー' : '選手'}</TableCell>
          {data.target === 'players' && data.grouping === 'member_player' && <TableCell>担当メンバー</TableCell>}
          <TableCell align="right">{label}</TableCell>
          {data.target === 'members' ? <><TableCell align="right">試合</TableCell><TableCell align="right">勝・分・敗</TableCell></>
            : data.metric === 'average_rating' && <TableCell align="right">評価登録</TableCell>}
        </TableRow></TableHead>
        <TableBody>{data.target === 'members' ? data.rows.map((row) => <TableRow key={row.id} hover>
          <TableCell sx={{ fontWeight: 700 }}>{row.rank}</TableCell><TableCell><MemberName row={row} viewerId={viewerId} /></TableCell>
          <TableCell align="right" sx={{ fontWeight: 700, fontSize: 20, fontVariantNumeric: 'tabular-nums' }}>{valueText(row, data.metric)}</TableCell>
          <TableCell align="right">{row.games}</TableCell><TableCell align="right">{row.wins}・{row.draws}・{row.losses}</TableCell>
        </TableRow>) : data.rows.map((row) => <TableRow key={row.id} hover>
          <TableCell sx={{ fontWeight: 700 }}>{row.rank}</TableCell><TableCell><PlayerName row={row} returnTo={returnTo} /></TableCell>
          {data.grouping === 'member_player' && <TableCell><OwnerName row={row} viewerId={viewerId} /></TableCell>}
          <TableCell align="right" sx={{ fontWeight: 700, fontSize: 20, fontVariantNumeric: 'tabular-nums' }}>{valueText(row, data.metric)}</TableCell>
          {data.metric === 'average_rating' && <TableCell align="right">{row.rating_count}試合</TableCell>}
        </TableRow>)}</TableBody>
      </Table>
    </TableContainer>
    <Box component="ol" aria-label={`${data.year}年 ${label}ランキング`} sx={{ display: { xs: 'block', md: 'none' }, listStyle: 'none', m: 0, p: 0 }}>
      {data.rows.map((row) => <Box component="li" key={row.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 2.5, borderBottom: 1, borderColor: 'divider' }}>
        <Typography sx={{ width: 28, flexShrink: 0, fontWeight: 700, color: 'text.secondary' }}>{row.rank}</Typography>
        <Box sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
          {'games' in row ? <>
            <MemberName row={row} viewerId={viewerId} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{row.games}試合 · {row.wins}勝 {row.draws}分 {row.losses}敗</Typography>
          </> : <>
            <PlayerName row={row} returnTo={returnTo} />
            {data.grouping === 'member_player' && <Box sx={{ mt: 0.5 }}><OwnerName row={row} viewerId={viewerId} /></Box>}
            {data.metric === 'average_rating' && <Typography variant="body2" color="text.secondary">評価登録 {row.rating_count}試合</Typography>}
          </>}
        </Box>
        <Typography fontSize={24} fontWeight={700} sx={{ flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>{valueText(row, data.metric)}</Typography>
      </Box>)}
    </Box>
  </>;
}

export default function DisplayOrgRankings({ initialData, initialError, initialQuery, viewerId }: {
  initialData: OrgRankingsData | null; initialError: string; initialQuery: string; viewerId: string;
}) {
  const searchParams = useSearchParams();
  const query = rankingSearchParams(new URLSearchParams(searchParams.toString())).toString();
  const [result, setResult] = useState({ query: initialQuery, data: initialData, error: initialError });
  const [years, setYears] = useState(initialData?.available_years || []);
  const [defaultYear, setDefaultYear] = useState(initialData?.year ?? null);
  const [availableMembers, setAvailableMembers] = useState(initialData?.available_members || []);
  const [retry, setRetry] = useState(0);
  const [loading, setLoading] = useState(false);
  const loadedRequest = useRef({ query: initialQuery, retry: 0, data: initialData, error: initialError });
  const data = result.query === query ? result.data : null;
  const error = result.query === query ? result.error : '';
  const pending = loading || result.query !== query;
  const params = new URLSearchParams(query);
  const target = params.get('target') === 'players' ? 'players' : 'members';
  const metrics = target === 'members' ? memberRankingMetrics : playerRankingMetrics;
  const selectedMetric = params.get('metric') || (target === 'members' ? 'wins' : 'goals');
  const metric = Object.keys(metrics).includes(selectedMetric) ? selectedMetric : (target === 'members' ? 'wins' : 'goals');
  const grouping = params.get('grouping') === 'member_player' ? 'member_player' : 'player';
  const memberUserId = params.get('member_user_id') || '';
  const memberOptions = availableMembers.some((member) => member.user_id === memberUserId) || !memberUserId
    ? availableMembers : [...availableMembers, { user_id: memberUserId, member_id: null, nickname: memberUserId, is_former: false }];
  const selectedMember = memberOptions.find((member) => member.user_id === memberUserId);
  const selectedYear = params.get('year') ? Number(params.get('year')) : defaultYear;
  const yearOptions = [...new Set([...years, ...(selectedYear && Number.isInteger(selectedYear) ? [selectedYear] : [])])].sort((a, b) => b - a);
  const minimumRequired = metric === 'win_rate' || metric === 'average_rating';

  useEffect(() => {
    if (loadedRequest.current.query === query && loadedRequest.current.retry === retry) {
      setResult(loadedRequest.current);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setResult({ query, data: null, error: '' });
    const load = async () => {
      try {
        const response = await fetch(`/api/org/rankings?${query}`, { cache: 'no-store', signal: controller.signal });
        const body: OrgRankingsResponse = await response.json();
        if (!response.ok || !body.success) throw new Error(!body.success ? body.message : failureMessage);
        if (controller.signal.aborted) return;
        loadedRequest.current = { query, retry, data: body.data, error: '' };
        setResult({ query, data: body.data, error: '' });
        setYears(body.data.available_years);
        setDefaultYear(body.data.year);
        setAvailableMembers(body.data.available_members || []);
      } catch (cause) {
        if (!controller.signal.aborted) {
          const message = cause instanceof Error ? cause.message : failureMessage;
          loadedRequest.current = { query, retry, data: null, error: message };
          setResult({ query, data: null, error: message });
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [query, retry]);

  useEffect(() => {
    if (!data) return;
    const canonical = new URLSearchParams();
    if (data.year !== null) canonical.set('year', String(data.year).padStart(4, '0'));
    canonical.set('target', data.target);
    canonical.set('metric', data.metric);
    canonical.set('grouping', data.grouping);
    if (data.member_user_id) canonical.set('member_user_id', data.member_user_id);
    const nextQuery = canonical.toString();
    if (nextQuery === query) return;
    loadedRequest.current = { query: nextQuery, retry, data, error: '' };
    setResult({ query: nextQuery, data, error: '' });
    window.history.replaceState(null, '', `/rankings?${nextQuery}`);
  }, [data, query, retry]);

  const change = (changes: Partial<RankingQuery>) => {
    const next = new URLSearchParams();
    const nextTarget = changes.target ?? target;
    const nextYear = changes.year ?? selectedYear;
    if (nextYear) next.set('year', String(nextYear).padStart(4, '0'));
    next.set('target', nextTarget);
    next.set('metric', changes.metric ?? (changes.target ? nextTarget === 'members' ? 'wins' : 'goals' : metric));
    const nextGrouping = nextTarget === 'members' ? 'player' : changes.grouping ?? grouping;
    next.set('grouping', nextGrouping);
    const nextMember = changes.member_user_id === undefined ? memberUserId : changes.member_user_id;
    if (nextTarget === 'players' && nextGrouping === 'member_player' && nextMember) next.set('member_user_id', nextMember);
    window.history.pushState(null, '', `/rankings?${next}`);
  };

  return <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 }, pb: { xs: 12, md: 6 } }}>
    <Typography variant="overline" color="text.secondary">組織</Typography>
    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2} sx={{ mb: 1 }}>
      <Typography variant="h4" component="h1" fontWeight={700} sx={{ fontSize: { xs: 24, sm: 34 } }}>年間ランキング</Typography>
      <Button onClick={() => setRetry((value) => value + 1)} disabled={pending} sx={{ flexShrink: 0, whiteSpace: 'nowrap' }} startIcon={pending ? <CircularProgress size={16} /> : <RefreshIcon />}>更新</Button>
    </Stack>
    <Typography color="text.secondary" sx={{ mb: 3 }}>大会の開催年を基準に、確定済み試合の成績を比較します。</Typography>
    <Tabs value={target} onChange={(_event, value: 'members' | 'players') => change({ target: value })} aria-label="ランキング対象" sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}>
      <Tab label="メンバー" value="members" /><Tab label="選手" value="players" />
    </Tabs>
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} useFlexGap sx={{ mb: 2, flexWrap: 'wrap' }}>
      <FormControl size="small" sx={{ minWidth: 140 }} disabled={yearOptions.length === 0}>
        <InputLabel id="ranking-year-label">開催年</InputLabel>
        <Select labelId="ranking-year-label" label="開催年" value={yearOptions.includes(selectedYear as number) ? selectedYear : ''} onChange={(event) => change({ year: Number(event.target.value) })}>
          {yearOptions.map((year) => <MenuItem key={year} value={year}>{year}年</MenuItem>)}
        </Select>
      </FormControl>
      <FormControl size="small" sx={{ minWidth: 180 }}>
        <InputLabel id="ranking-metric-label">比較する成績</InputLabel>
        <Select labelId="ranking-metric-label" label="比較する成績" value={metric} onChange={(event) => change({ metric: event.target.value as RankingMetric })}>
          {Object.entries(metrics).map(([key, label]) => <MenuItem key={key} value={key}>{label}</MenuItem>)}
        </Select>
      </FormControl>
      {target === 'players' && <ToggleButtonGroup size="small" exclusive value={grouping} aria-label="選手の集計単位" sx={{ flexShrink: 0 }}
        onChange={(_event, value) => { if (value) change({ grouping: value }); }}>
        <ToggleButton value="player" sx={{ flex: 1, whiteSpace: 'nowrap' }}>選手別合算</ToggleButton><ToggleButton value="member_player" sx={{ flex: 1, whiteSpace: 'nowrap' }}>メンバー×選手</ToggleButton>
      </ToggleButtonGroup>}
      {target === 'players' && grouping === 'member_player' && <FormControl size="small" sx={{ minWidth: 200, maxWidth: '100%' }}>
        <InputLabel id="ranking-member-label" shrink>担当メンバー</InputLabel>
        <Select labelId="ranking-member-label" label="担当メンバー" value={memberUserId}
          notched displayEmpty renderValue={(value) => value ? `${selectedMember?.nickname}${selectedMember?.is_former ? '（退会済み）' : ''}` : 'すべて'}
          onChange={(event) => change({ member_user_id: event.target.value || null })}>
          <MenuItem value="">すべて</MenuItem>
          {memberOptions.map((member) => <MenuItem key={member.user_id} value={member.user_id} sx={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}>
            {member.nickname}{member.is_former ? '（退会済み）' : ''}
          </MenuItem>)}
        </Select>
      </FormControl>}
    </Stack>
    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
      {target === 'members' ? '現在の組織メンバーが対象です。' : '過去の担当チームでの記録を集計します。'}
      {target === 'players' && grouping === 'member_player' && memberUserId && ' 選択したメンバーの選手内での順位です。'}
      {metric === 'win_rate' ? ' 勝率は確定済み5試合以上が対象です。' : metric === 'average_rating' ? ' 平均評価点は評価登録5試合以上が対象です。' : ' 同じ成績は同順位です。'}
    </Typography>
    <Box aria-live="polite" aria-busy={pending} sx={{ minHeight: 200 }}>
      {pending ? <Box sx={{ py: 6, textAlign: 'center' }}><CircularProgress size={28} /><Typography color="text.secondary" sx={{ mt: 1 }}>ランキングを読み込んでいます。</Typography></Box>
        : error ? <Alert severity="error" action={<Button onClick={() => setRetry((value) => value + 1)}>再試行</Button>}>{error}</Alert>
          : data?.year === null ? <Typography color="text.secondary" sx={{ py: 4 }}>開催年が設定された大会はありません。</Typography>
            : data?.rows.length === 0 ? <Typography color="text.secondary" sx={{ py: 4 }}>{minimumRequired && data.has_records ? '5試合以上の条件を満たす対象がいません。' : 'この年の対象記録はありません。'}</Typography>
              : data && <RankingList data={data} viewerId={viewerId} returnTo={`/rankings?${query}`} />}
    </Box>
  </Container>;
}
