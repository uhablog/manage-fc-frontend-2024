"use client";

import { useMemo, useState } from "react";
import NextLink from "next/link";
import { Alert, Avatar, Box, Button, CircularProgress, Container, Divider, Stack, TextField, Typography } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import { MemberDirectoryEntry } from "@/types/MemberProfile";

export default function DisplayMembers({ initialMembers, viewerId }: { initialMembers: MemberDirectoryEntry[] | null; viewerId: string }) {
  const [members, setMembers] = useState(initialMembers);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialMembers ? "" : "メンバー一覧の取得に失敗しました。");
  const filtered = useMemo(() => (members || []).filter((member) =>
    member.nickname.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [members, query]);
  const refresh = async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/user/members", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok || !body.success || !Array.isArray(body.data)) throw new Error(body.message || "メンバー一覧の取得に失敗しました。");
      setMembers(body.data);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "メンバー一覧の取得に失敗しました。"); }
    finally { setLoading(false); }
  };
  return <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 }, pb: { xs: 12, md: 6 } }}>
    <Typography variant="overline" color="text.secondary">組織</Typography>
    <Typography variant="h4" component="h1" fontWeight={700} sx={{ mb: 1 }}>メンバー</Typography>
    <Typography color="text.secondary" sx={{ mb: 3 }}>同じ組織の戦績と保有選手を確認できます。</Typography>
    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 3 }}>
      <TextField size="small" label="名前を検索" value={query} onChange={(event) => setQuery(event.target.value)} sx={{ flex: 1 }} />
      <Button onClick={refresh} disabled={loading} startIcon={loading ? <CircularProgress size={16} /> : <RefreshIcon />}>更新</Button>
    </Stack>
    {loading && !members && <Box sx={{ py: 5, textAlign: "center" }}><CircularProgress /></Box>}
    {error && <Alert severity="error" action={<Button onClick={refresh}>再試行</Button>}>{error}</Alert>}
    {!loading && !error && members?.length === 0 && <Typography color="text.secondary">組織メンバーはまだいません。</Typography>}
    {!loading && !error && members && members.length > 0 && filtered.length === 0 && <Typography color="text.secondary">条件に合うメンバーがいません。</Typography>}
    <Stack divider={<Divider flexItem />}>
      {filtered.map((member) => <Box key={member.id} component={NextLink}
        href={member.auth0_user_id === viewerId ? "/user" : `/members/${member.id}`}
        sx={{ py: 2, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 2, color: "inherit", textDecoration: "none", "&:hover": { bgcolor: "action.hover" } }}>
        <Avatar src={member.emblem_url || undefined} alt={member.nickname} sx={{ width: 48, height: 48 }}>{Array.from(member.nickname)[0]}</Avatar>
        <Box sx={{ flex: 1, minWidth: 150, overflowWrap: 'anywhere' }}><Typography fontWeight={700}>{member.nickname}{member.auth0_user_id === viewerId ? "（自分）" : ""}</Typography>
          <Typography variant="body2" color="text.secondary">担当 {member.team_count}チーム</Typography></Box>
        <Typography variant="body2">{member.summary.games}試合 · {member.summary.wins}勝 {member.summary.draws}分 {member.summary.losses}敗</Typography>
      </Box>)}
    </Stack>
  </Container>;
}
