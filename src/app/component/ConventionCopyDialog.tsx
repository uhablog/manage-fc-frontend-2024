"use client";

import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Snackbar, TextField } from "@mui/material";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  convention: { id: string; convention_name: string };
  onClose: () => void;
};

const isRealDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
};

export default function ConventionCopyDialog({ convention, onClose }: Props) {
  const router = useRouter();
  const [name, setName] = useState(convention.convention_name);
  const [heldDay, setHeldDay] = useState("");
  const [nameError, setNameError] = useState("");
  const [dateError, setDateError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const close = () => {
    if (!submitting) onClose();
  };

  const submit = async () => {
    const normalizedName = name.trim();
    const nextNameError = !normalizedName
      ? "大会名を入力してください。"
      : normalizedName.length > 500 ? "大会名は500文字以内で入力してください。" : "";
    const nextDateError = isRealDate(heldDay) ? "" : "開催日を正しく入力してください。";
    setNameError(nextNameError);
    setDateError(nextDateError);
    if (nextNameError || nextDateError) return;

    setSubmitting(true);
    try {
      const response = await fetch(`/api/convention/${encodeURIComponent(convention.id)}/copy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ convention_name: normalizedName, held_day: heldDay }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "大会のコピーに失敗しました。");
      }
      onClose();
      router.push(`/conventions/${result.data.id}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "大会のコピーに失敗しました。");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Dialog open onClose={close} fullWidth maxWidth="sm">
        <DialogTitle>大会をコピー</DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mt: 1, mb: 1 }}>
            参加チームの名前・マネージャー・担当ユーザーを引き継ぎ、現在の保有選手から新しいスカッドを作成します。試合や成績はコピーしません。
          </Alert>
          <TextField
            autoFocus fullWidth margin="normal" label="大会名" value={name}
            onChange={(event) => setName(event.target.value)}
            error={Boolean(nameError)} helperText={nameError} inputProps={{ maxLength: 501 }}
            disabled={submitting}
          />
          <TextField
            fullWidth margin="normal" type="date" label="開催日" value={heldDay}
            onChange={(event) => setHeldDay(event.target.value)}
            error={Boolean(dateError)} helperText={dateError}
            InputLabelProps={{ shrink: true }} disabled={submitting}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={close} disabled={submitting}>キャンセル</Button>
          <Button onClick={submit} variant="contained" disabled={submitting}>
            {submitting ? "コピー中..." : "コピーを作成"}
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={Boolean(error)} message={error} autoHideDuration={5000}
        onClose={() => setError("")}
      />
    </>
  );
}
