'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Skeleton, Stack, TextField, Typography } from '@mui/material';
import { AccountProfile, AccountProfileResponse } from '@/types/UserProfile';
import { displayNameError } from '@/libs/displayName';

async function readProfile(signal: AbortSignal) {
  const response = await fetch('/api/user/profile', { cache: 'no-store', signal });
  const body: AccountProfileResponse = await response.json();
  if (!response.ok || !body.success) throw new Error(!body.success ? body.message : '表示名を取得できませんでした。');
  return body.data;
}

function DisplayNameDialog({ defaultName, onClose, onSaved }: {
  defaultName?: string; onClose: () => void; onSaved: (profile: AccountProfile) => void;
}) {
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [validation, setValidation] = useState('');
  const [retry, setRetry] = useState(0);
  const saveController = useRef<AbortController | null>(null);
  const busy = useRef(false);
  const lastValue = useRef<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setLoadError('');
    void readProfile(controller.signal).then(data => {
      if (!controller.signal.aborted) { setProfile(data); setDraft(data.display_name || ''); }
    }).catch(cause => {
      if (!controller.signal.aborted) setLoadError(cause instanceof Error ? cause.message : '表示名を取得できませんでした。');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [retry]);
  useEffect(() => () => saveController.current?.abort(), []);
  const save = async (value: string | null) => {
    if (busy.current) return;
    const error = value === null ? '' : displayNameError(value);
    setValidation(error); if (error) return;
    busy.current = true; setSaving(true); setSaveError(''); lastValue.current = value;
    const controller = new AbortController(); saveController.current = controller;
    try {
      const response = await fetch('/api/user/profile', {
        method: 'PATCH', cache: 'no-store', signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ display_name: value === null ? null : value.trim() }),
      });
      const body: AccountProfileResponse = await response.json();
      if (!response.ok || !body.success) throw new Error(!body.success ? body.message : '表示名を保存できませんでした。');
      if (!controller.signal.aborted) onSaved(body.data);
    } catch (cause) {
      if (!controller.signal.aborted) setSaveError(cause instanceof Error ? cause.message : '表示名を保存できませんでした。');
    } finally {
      if (!controller.signal.aborted) { busy.current = false; setSaving(false); }
    }
  };
  return <Dialog open fullWidth maxWidth="xs" onClose={() => { if (!busy.current) onClose(); }} aria-labelledby="display-name-title">
    <DialogTitle id="display-name-title">表示名を編集</DialogTitle>
    <DialogContent>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>組織を問わず、このアカウントのメンバー名に使用します。</Typography>
      {loading ? <Stack alignItems="center" spacing={1} sx={{ py: 4 }}><CircularProgress size={28}/><Typography>表示名を取得しています。</Typography></Stack>
        : loadError ? <Alert severity="error" action={<Button onClick={() => setRetry(value => value + 1)}>再試行</Button>}>{loadError}</Alert>
          : <>
            <TextField label="表示名" fullWidth autoFocus value={draft} disabled={saving} error={Boolean(validation)}
              onChange={event => { setDraft(event.target.value); setValidation(''); setSaveError(''); }}
              helperText={validation || `${Array.from(draft.trim()).length} / 30文字`} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2, overflowWrap: 'anywhere' }}>
              未設定時の名前：{defaultName || 'Auth0のニックネーム'}
            </Typography>
            <Button color="inherit" size="small" sx={{ mt: 1 }} disabled={saving || profile?.display_name === null} onClick={() => void save(null)}>元の名前に戻す</Button>
          </>}
      {saveError && <Alert severity="error" sx={{ mt: 2 }} action={<Button disabled={saving} onClick={() => void save(lastValue.current)}>再試行</Button>}>{saveError}</Alert>}
      {saving && <Stack direction="row" alignItems="center" spacing={1} role="status" sx={{ mt: 2 }}><CircularProgress size={18}/><Typography variant="body2">保存しています。</Typography></Stack>}
    </DialogContent>
    <DialogActions sx={{ p: 2 }}>
      <Button disabled={saving} onClick={onClose}>キャンセル</Button>
      <Button variant="contained" disabled={loading || saving || Boolean(loadError)} onClick={() => void save(draft)}>保存</Button>
    </DialogActions>
  </Dialog>;
}

export default function UserDisplayName({ initialProfile, defaultName }: { initialProfile?: AccountProfile | null; defaultName?: string }) {
  const router = useRouter();
  const [profile, setProfile] = useState(initialProfile || null);
  const [loading, setLoading] = useState(!initialProfile);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [open, setOpen] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);
  useEffect(() => {
    if (initialProfile && retry === 0) { setProfile(initialProfile); setLoading(false); return; }
    const controller = new AbortController(); setLoading(true); setError('');
    controllerRef.current = controller;
    void readProfile(controller.signal).then(data => {
      if (!controller.signal.aborted) setProfile(data);
    }).catch(cause => {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : '表示名を取得できませんでした。');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [initialProfile, retry]);
  return <Box sx={{ minWidth: 0 }}>
    {loading ? <Skeleton width={180} height={48} aria-label="表示名を読み込み中"/>
      : <Typography variant="h4" component="h1" fontWeight={700} sx={{ overflowWrap: 'anywhere' }}>{profile?.effective_name || defaultName || 'ユーザー'}</Typography>}
    <Button size="small" onClick={() => setOpen(true)}>表示名を編集</Button>
    {error && <Alert severity="error" sx={{ mt: 1 }} action={<Button onClick={() => setRetry(value => value + 1)} disabled={loading}>再試行</Button>}>{error}</Alert>}
    {open && <DisplayNameDialog defaultName={defaultName} onClose={() => setOpen(false)} onSaved={data => {
      controllerRef.current?.abort(); setLoading(false); setProfile(data); setError(''); setOpen(false); router.refresh();
    }}/>}
  </Box>;
}
