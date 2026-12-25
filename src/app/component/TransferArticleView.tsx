'use client';
import {useEffect,useRef,useState} from 'react';
import NextLink from 'next/link';
import {Alert,Avatar,Box,Button,Chip,CircularProgress,Container,Divider,Stack,Typography} from '@mui/material';
import {TransferArticle,TransferResponse} from '@/types/TransferNews';
import {transferBody,transferDate,transferHeadline,transferLabels,transferPhoto} from '@/libs/transferNews';
import {playerCareerHref} from '@/libs/playerCareerLinks';
import {useDetailTitle} from '@/libs/useDetailTitle';
import {TransferOwners} from './TransferNewsParts';
import ResultExportDialog from './ResultExportDialog';
export default function TransferArticleView({id,initialData}:{id:string;initialData:TransferArticle|null}) {
  const [article,setArticle]=useState(initialData);
  useDetailTitle(article?.player.name);
  const [error,setError]=useState(initialData?'':'記事の取得に失敗しました。');
  const [loading,setLoading]=useState(false);
  const [exportOpen,setExportOpen]=useState(false);
  const controller=useRef<AbortController|null>(null);
  useEffect(()=>()=>controller.current?.abort(),[]);
  const retry=async()=>{
    controller.current?.abort();const request=new AbortController();controller.current=request;setLoading(true);setError('');
    try{
      const response=await fetch(`/api/transfers/${encodeURIComponent(id)}`,{cache:'no-store',signal:request.signal});
      const body:TransferResponse<TransferArticle>=await response.json();
      if(!response.ok||!body.success)throw new Error(!body.success?body.message:'記事の取得に失敗しました。');
      if(!request.signal.aborted)setArticle(body.data);
    }catch(cause){if(!request.signal.aborted)setError(cause instanceof Error?cause.message:'記事の取得に失敗しました。');}
    finally{if(!request.signal.aborted)setLoading(false);}
  };
  return <Container maxWidth="lg" sx={{pt:{xs:3,md:5},pb:12}}>
    <Button component={NextLink} href="/transfers" sx={{mb:3}}>← 移籍ニュース一覧へ</Button>
    {loading&&<CircularProgress size={28}/>}
    {error&&<Alert severity="error" action={<Button onClick={retry} disabled={loading}>再試行</Button>}>{error}</Alert>}
    {article&&<Box component="article">
      <Box sx={{bgcolor:'#09182f',color:'#f5f8ff',p:{xs:3,md:6},borderRadius:2,display:'flex',alignItems:'center',gap:{xs:2,md:5},mb:4}}>
        <Box sx={{flex:1,minWidth:0}}>
          <Typography variant="overline" sx={{color:'#85bfff'}}>MAEMOB / TRANSFER NEWS</Typography>
          <Box sx={{my:1.5}}><Chip label={transferLabels[article.type]} size="small" sx={{bgcolor:'#204e7b',color:'#cce5ff',fontWeight:700}}/></Box>
          <Typography component="h1" fontWeight={700} sx={{fontSize:{xs:24,md:40},lineHeight:1.5,overflowWrap:'anywhere',mb:2}}>{transferHeadline(article)}</Typography>
          <Typography variant="body2" sx={{color:'#b4c5da'}}>{transferDate(article.published_at)} 発表（JST）</Typography>
        </Box>
        <Avatar src={transferPhoto(article.player.footballapi_player_id)} alt={article.player.name} variant="rounded" sx={{width:{xs:70,sm:140,md:240},height:{xs:140,sm:210,md:300},bgcolor:'#16314f','& img':{objectFit:'contain'}}}>{article.player.name.charAt(0)}</Avatar>
      </Box>
      <Stack direction={{xs:'column',sm:'row'}} justifyContent="space-between" spacing={2} sx={{mb:4}}>
        <TransferOwners entry={article} links/>
        <Button variant="contained" onClick={()=>setExportOpen(true)} sx={{alignSelf:'flex-start',flexShrink:0}}>発表画像</Button>
      </Stack>
      <Typography sx={{fontSize:{xs:16,md:18},lineHeight:2.1,mb:2,overflowWrap:'anywhere'}}>{transferBody(article)}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{mb:4}}>保有者変更の記録に基づくニュースです。表示名・プロフィールは閲覧時点の情報です。</Typography>
      <Divider/>
      <Stack direction={{xs:'column',sm:'row'}} justifyContent="space-between" gap={3} sx={{py:4}}>
        <Box sx={{minWidth:0,overflowWrap:'anywhere'}}><Typography variant="overline" color="text.secondary">PLAYER PROFILE</Typography><Typography variant="h5" component="h2" fontWeight={700}>{article.player.name}</Typography>
          <Typography color="text.secondary" sx={{mt:1}}>{article.player.position || 'ポジション未設定'} · {article.player.nationality || '国籍未設定'}</Typography></Box>
        <Button component={NextLink} href={playerCareerHref(article.player.footballapi_player_id,`/transfers/${id}`)} variant="outlined" sx={{alignSelf:'center'}}>選手詳細を見る</Button>
      </Stack>
      <Divider/>
      <Box sx={{py:4}}><Typography component="h2" variant="h6" fontWeight={700}>現在の通算成績</Typography><Typography variant="body2" color="text.secondary" sx={{mt:0.5,mb:3}}>組織内の確定済み試合を集計しています。</Typography>
        <Stack direction="row" spacing={{xs:4,sm:8}}>{([['goals','得点'],['assists','アシスト'],['mom','MOM']] as const).map(([key,label])=><Box key={key}><Typography fontSize={36} fontWeight={700} sx={{fontVariantNumeric:'tabular-nums'}}>{article.current_stats?.[key] ?? '—'}</Typography><Typography color="text.secondary" variant="body2">{label}</Typography></Box>)}</Stack>
      </Box>
    </Box>}
    {exportOpen&&<ResultExportDialog kind="transfer" id={id} onClose={()=>setExportOpen(false)}/>}
  </Container>;
}
