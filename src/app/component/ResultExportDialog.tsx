'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, Stack, Typography,
} from '@mui/material';
import { Download, Share } from '@mui/icons-material';
import { ResultExportResponse } from '@/types/ResultExport';
import { TransferArticle, TransferResponse } from '@/types/TransferNews';
import { transferHeadline } from '@/libs/transferNews';
import { prepareResultExport, prepareTransferAnnouncement, PreparedResultExport, renderResultExport, resultExportFilename } from '@/libs/resultExportCanvas';

type Props = { kind: 'game' | 'convention' | 'transfer'; id: string; onClose: () => void };

export default function ResultExportDialog({ kind, id, onClose }: Props) {
  const exportLabel = kind === 'game' ? '試合結果' : kind === 'convention' ? '大会結果' : '移籍発表';
  const [prepared, setPrepared] = useState<PreparedResultExport | null>(null);
  const [page, setPage] = useState(0);
  const [retry, setRetry] = useState(0);
  const [renderRetry, setRenderRetry] = useState(0);
  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState('');
  const [imageError, setImageError] = useState('');
  const [shareError, setShareError] = useState('');
  const [sharing, setSharing] = useState(false);
  const [image, setImage] = useState<{ url: string; file: File; page: number } | null>(null);
  const [canShare, setCanShare] = useState(false);
  const active = useRef(true);

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(''); setPrepared(null); setPage(0);
    const load = async () => {
      try {
        const endpoint = kind === 'transfer' ? `/api/transfers/${encodeURIComponent(id)}` : `/api/${kind}/${encodeURIComponent(id)}/result-export`;
        const response = await fetch(endpoint, {
          cache: 'no-store', signal: controller.signal,
        });
        const body: ResultExportResponse | TransferResponse<TransferArticle> = await response.json();
        if (!response.ok || !body.success) throw new Error(!body.success ? body.message : '画像用データを取得できませんでした。');
        if (controller.signal.aborted) return;
        let result: PreparedResultExport;
        if (kind === 'transfer') {
          if (!('player' in body.data)) throw new Error('画像用データの種類が一致しません。');
          result = await prepareTransferAnnouncement(body.data);
        } else {
          if (!('kind' in body.data) || body.data.kind !== kind) throw new Error('画像用データの種類が一致しません。');
          result = await prepareResultExport(body.data);
        }
        if (!controller.signal.aborted) setPrepared(result);
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : '画像用データを取得できませんでした。');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [kind, id, retry]);

  useEffect(() => {
    setImage(null); setImageError(''); setShareError(''); setCanShare(false);
    if (!prepared) return;
    let cancelled = false;
    let url: string | null = null;
    setRendering(true);
    const render = async () => {
      try {
        const blob = await renderResultExport(prepared, page);
        if (cancelled) return;
        const file = new File([blob], resultExportFilename(prepared.data, page), { type: 'image/png' });
        url = URL.createObjectURL(blob);
        setImage({url,file,page});
        try { setCanShare(typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({files:[file]})); }
        catch { setCanShare(false); }
      } catch (cause) {
        if (!cancelled) setImageError(cause instanceof Error ? cause.message : '画像を生成できませんでした。');
      } finally {
        if (!cancelled) setRendering(false);
      }
    };
    void render();
    return () => { cancelled = true; if (url) URL.revokeObjectURL(url); };
  }, [prepared, page, renderRetry]);

  const ready = !loading && !rendering && image?.page === page && prepared !== null;
  const share = async () => {
    if (!ready || !image || sharing) return;
    setSharing(true); setShareError('');
    try {
      await navigator.share({ files: [image.file], title: prepared.data.kind === 'transfer' ? transferHeadline(prepared.data.article) : `${prepared.data.convention.name} ${exportLabel}` });
    } catch (cause) {
      if (active.current && !(cause instanceof Error && cause.name === 'AbortError')) setShareError('共有できませんでした。もう一度試すか、PNGを保存してください。');
    } finally {
      if (active.current) setSharing(false);
    }
  };

  return <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="result-export-title">
    <DialogTitle id="result-export-title">{exportLabel}の画像出力</DialogTitle>
    <DialogContent>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>1080×1350のPNGです。表示中の画像をそのまま保存・共有できます。</Typography>
      {loading ? <Stack alignItems="center" spacing={2} sx={{py:6}}><CircularProgress size={28}/><Typography>画像用データを取得しています。</Typography></Stack>
        : error ? <Alert severity="error" action={<Button onClick={() => setRetry(value=>value+1)}>再試行</Button>}>{error}</Alert>
          : prepared && <>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{mb:1}}>
              <Button disabled={page===0 || sharing} onClick={()=>setPage(value=>value-1)}>前へ</Button>
              <Typography aria-live="polite">{page+1} / {prepared.pages.length}</Typography>
              <Button disabled={page===prepared.pages.length-1 || sharing} onClick={()=>setPage(value=>value+1)}>次へ</Button>
            </Stack>
            <Box aria-busy={rendering} sx={{minHeight:200, textAlign:'center'}}>
              {rendering ? <Stack alignItems="center" spacing={2} sx={{py:6}}><CircularProgress size={28}/><Typography>画像を生成しています。</Typography></Stack>
                : imageError ? <Alert severity="error" action={<Button onClick={()=>setRenderRetry(value=>value+1)}>再試行</Button>}>{imageError}</Alert>
                  : image?.page === page && <Box component="img" src={image.url} alt={`${prepared.data.kind === 'transfer' ? prepared.data.article.player.name : prepared.data.convention.name}の${exportLabel} ${page+1}枚目`}
                    sx={{display:'block',width:'100%',height:'auto',borderRadius:1}} />}
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{display:'block',mt:1}}>
              {prepared.pages.length > 1 ? '続きのページも切り替えて保存・共有できます。' : '出力時点の記録です。'}
              {!canShare && ' 共有する場合はPNGを保存してご利用ください。'}
            </Typography>
          </>}
      {shareError && <Alert severity="error" sx={{mt:2}}>{shareError}</Alert>}
    </DialogContent>
    <DialogActions sx={{flexWrap:'wrap',gap:1,p:2}}>
      <Button onClick={onClose}>閉じる</Button>
      {canShare && <Button startIcon={<Share/>} onClick={share} disabled={!ready || sharing}>{sharing?'共有中…':'この画像を共有'}</Button>}
      <Button component="a" href={ready ? image!.url : undefined} download={image?.file.name} startIcon={<Download/>}
        variant="contained" disabled={!ready || sharing}>この画像を保存</Button>
    </DialogActions>
  </Dialog>;
}
