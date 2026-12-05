import { Game } from "@/types/Game";
import { Delete } from "@mui/icons-material";
import {
  Alert, AppBar, Box, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, Snackbar, Stack, Toolbar, Typography,
} from "@mui/material";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { memberHref, useMemberLinks } from "@/libs/useMemberLinks";
import ResultExportDialog from "./ResultExportDialog";

type Props = {
  convention_id: string;
  game_id: string;
  game?: Game;
};

export default function ButtonAppBar({ convention_id, game_id, game }: Props) {
  const memberIds = useMemberLinks();
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [exportOpen, setExportOpen] = useState(false);

  const closeConfirm = () => {
    if (!submitting) setConfirmOpen(false);
  };

  const handleDelete = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const response = await fetch("/api/game", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ game_id }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "試合の削除に失敗しました。");
      }
      setConfirmOpen(false);
      router.replace(`/conventions/${convention_id}`);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "試合の削除に失敗しました。");
    } finally {
      setSubmitting(false);
    }
  };

  return <>
    <Box sx={{ flexGrow: 1, width: "100%" }}>
      <AppBar position="static">
        <Toolbar sx={{ gap: 1, flexWrap: 'wrap' }}>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>MaeMob</Typography>
          <Button component={NextLink} href={`/conventions/${convention_id}`} color="inherit">大会へ</Button>
          {game && <Button color="inherit" onClick={() => setExportOpen(true)} disabled={!game.confirmed}
            aria-label={game.confirmed ? '画像出力' : '画像出力（試合確定後に利用できます）'}>画像出力</Button>}
          {game && <Button color="inherit" startIcon={<Delete />} onClick={() => setConfirmOpen(true)}>
            試合を削除
          </Button>}
        </Toolbar>
      </AppBar>
    </Box>
    {game && !game.confirmed && <Typography variant="caption" color="text.secondary" sx={{ px: 2 }}>画像出力は試合結果の確定後に利用できます。</Typography>}
    {exportOpen && <ResultExportDialog kind="game" id={game_id} onClose={() => setExportOpen(false)} />}
    {game && <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ px: 2, py: 1 }}>
      {memberHref(game.home_team_auth0_user_id, memberIds) && <Button component={NextLink} size="small" href={memberHref(game.home_team_auth0_user_id, memberIds)!}>{game.home_team_name}の担当者</Button>}
      {memberHref(game.away_team_auth0_user_id, memberIds) && <Button component={NextLink} size="small" href={memberHref(game.away_team_auth0_user_id, memberIds)!}>{game.away_team_name}の担当者</Button>}
    </Stack>}
    <Dialog open={confirmOpen} onClose={closeConfirm} fullWidth maxWidth="xs">
      <DialogTitle>試合を削除しますか？</DialogTitle>
      <DialogContent>
        {game && <Stack spacing={1}>
          <Typography fontWeight={700}>{game.home_team_name} {game.home_team_score} – {game.away_team_score} {game.away_team_name}</Typography>
          <Typography>得点・カード・ラインナップ・コメントなど、この試合の記録も削除されます。</Typography>
          {game.confirmed && <Alert severity="warning">確定済みの試合です。削除後、両チームの順位・成績を再集計します。</Alert>}
          <Typography color="error">この操作は取り消せません。</Typography>
        </Stack>}
      </DialogContent>
      <DialogActions>
        <Button onClick={closeConfirm} disabled={submitting}>キャンセル</Button>
        <Button onClick={handleDelete} color="error" variant="contained" disabled={submitting}>
          {submitting ? "削除中..." : "削除する"}
        </Button>
      </DialogActions>
    </Dialog>
    <Snackbar open={Boolean(error)} autoHideDuration={5000} onClose={() => setError("")}>
      <Alert severity="error" onClose={() => setError("")}>{error}</Alert>
    </Snackbar>
  </>;
}
