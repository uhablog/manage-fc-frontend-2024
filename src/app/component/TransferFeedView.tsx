'use client';
import {FormEvent,useEffect,useRef,useState} from 'react';
import {useSearchParams} from 'next/navigation';
import {Alert,Box,Button,CircularProgress,Container,FormControl,InputLabel,MenuItem,Select,Stack,TextField,Typography} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import {TransferFeed,TransferResponse} from '@/types/TransferNews';
import {transferLabels,transferSearch} from '@/libs/transferNews';
import {TransferFeedItem} from './TransferNewsParts';
export default function TransferFeedView({initialData,initialQuery,initialError}:{initialData:TransferFeed|null;initialQuery:string;initialError:string}) {
  const search=useSearchParams();
  const query=transferSearch(new URLSearchParams(search.toString())).toString();
  const params=new URLSearchParams(query);
  const [result,setResult]=useState({query,data:initialData,error:initialError});
  const [draft,setDraft]=useState(params.get('q') || '');
  const [refresh,setRefresh]=useState(0);
  const [loading,setLoading]=useState(false);
  const [loadingMore,setLoadingMore]=useState(false);
  const [moreError,setMoreError]=useState('');
  const first=useRef(true);
  const moreController=useRef<AbortController|null>(null);
  const queryRef=useRef(query);queryRef.current=query;
  const data=result.query===query?result.data:null;
  const pending=loading||result.query!==query;
  const error=result.query===query?result.error:'';
  const filtered=Boolean(params.get('q')||params.get('type')||params.get('member_user_id'));
  const [members,setMembers]=useState(initialData?.available_members || []);
  const memberId=params.get('member_user_id') || '';
  const memberOptions=members.some(member=>member.filter_id===memberId)||!memberId?members:[...members,{filter_id:memberId,member_id:null,name:'選択中のメンバー',is_former:false}];
  useEffect(()=>{setDraft(new URLSearchParams(query).get('q') || '');},[query]);
  useEffect(()=>{
    if(first.current&&query===initialQuery){first.current=false;return;}
    first.current=false;
    const controller=new AbortController();moreController.current?.abort();setLoadingMore(false);setMoreError('');
    setLoading(true);setResult({query,data:null,error:''});
    const load=async()=>{
      try{
        const response=await fetch(`/api/transfers?${query}`,{cache:'no-store',signal:controller.signal});
        const body:TransferResponse<TransferFeed>=await response.json();
        if(!response.ok||!body.success)throw new Error(!body.success?body.message:'移籍ニュースの取得に失敗しました。');
        if(!controller.signal.aborted){setResult({query,data:body.data,error:''});setMembers(body.data.available_members);}
      }catch(cause){if(!controller.signal.aborted)setResult({query,data:null,error:cause instanceof Error?cause.message:'移籍ニュースの取得に失敗しました。'});}
      finally{if(!controller.signal.aborted)setLoading(false);}
    };void load();return()=>controller.abort();
  },[query,refresh,initialQuery]);
  useEffect(()=>()=>moreController.current?.abort(),[]);
  const change=(changes:Record<string,string>)=>{
    const next=new URLSearchParams(query);
    for(const [key,value] of Object.entries(changes)){if(value)next.set(key,value);else next.delete(key);}
    window.history.pushState(null,'',`/transfers${next.size?`?${next}`:''}`);
  };
  const submit=(event:FormEvent)=>{event.preventDefault();change({q:draft.trim()});};
  const more=async()=>{
    if(!data?.next_cursor||loadingMore)return;
    const controller=new AbortController();moreController.current=controller;setLoadingMore(true);setMoreError('');
    try{
      const next=new URLSearchParams(query);next.set('cursor',data.next_cursor);
      const response=await fetch(`/api/transfers?${next}`,{cache:'no-store',signal:controller.signal});
      const body:TransferResponse<TransferFeed>=await response.json();
      if(!response.ok||!body.success)throw new Error(!body.success?body.message:'続きを取得できませんでした。');
      if(controller.signal.aborted||queryRef.current!==query)return;
      setResult(current=>{
        if(current.query!==query||!current.data)return current;
        const ids=new Set(current.data.entries.map(entry=>entry.id));
        return {...current,data:{...body.data,entries:[...current.data.entries,...body.data.entries.filter(entry=>!ids.has(entry.id))]}};
      });
    }catch(cause){if(!controller.signal.aborted&&queryRef.current===query)setMoreError(cause instanceof Error?cause.message:'続きを取得できませんでした。');}
    finally{if(!controller.signal.aborted&&queryRef.current===query)setLoadingMore(false);}
  };
  return <Container maxWidth="lg" sx={{pt:{xs:3,md:5},pb:12}}>
    <Typography variant="overline" color="text.secondary">TRANSFER WIRE</Typography>
    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2} sx={{mb:1}}>
      <Typography component="h1" variant="h4" fontWeight={700}>移籍ニュース</Typography>
      <Button startIcon={pending?<CircularProgress size={16}/>:<RefreshIcon/>} disabled={pending} onClick={()=>setRefresh(value=>value+1)} sx={{flexShrink:0}}>更新</Button>
    </Stack>
    <Typography color="text.secondary" sx={{mb:3}}>組織内の移籍、新加入、退団の発表をお届けします。</Typography>
    <Box component="form" onSubmit={submit} sx={{display:'flex',flexWrap:'wrap',gap:1.5,mb:4}}>
      <TextField size="small" label="選手名を検索" value={draft} onChange={event=>setDraft(event.target.value)} inputProps={{maxLength:100}} sx={{flex:1,minWidth:180}}/>
      <Button type="submit" variant="outlined">検索</Button>
      <FormControl size="small" sx={{minWidth:130}}><InputLabel id="transfer-type-label">種別</InputLabel>
        <Select labelId="transfer-type-label" label="種別" value={Object.keys(transferLabels).includes(params.get('type') || '')?params.get('type'):'all'} onChange={event=>change({type:event.target.value==='all'?'':event.target.value || ''})}>
          <MenuItem value="all">すべて</MenuItem>{Object.entries(transferLabels).map(([key,label])=><MenuItem key={key} value={key}>{label}</MenuItem>)}
        </Select></FormControl>
      <FormControl size="small" sx={{minWidth:190,maxWidth:'100%'}}><InputLabel id="transfer-member-label" shrink>関係メンバー</InputLabel>
        <Select labelId="transfer-member-label" label="関係メンバー" notched displayEmpty value={memberId} onChange={event=>change({member_user_id:event.target.value})}>
          <MenuItem value="">すべて</MenuItem>{memberOptions.map(member=><MenuItem key={member.filter_id} value={member.filter_id} sx={{whiteSpace:'normal',overflowWrap:'anywhere'}}>{member.name}{member.is_former?'（退会済み）':''}</MenuItem>)}
        </Select></FormControl>
      {filtered&&<Button onClick={()=>change({q:'',type:'',member_user_id:''})}>条件をクリア</Button>}
    </Box>
    <Box aria-live="polite" aria-busy={pending}>
      {pending?<Box sx={{py:6,textAlign:'center'}}><CircularProgress size={28}/><Typography sx={{mt:1}}>ニュースを読み込んでいます。</Typography></Box>
        :error?<Alert severity="error" action={<Button onClick={()=>setRefresh(value=>value+1)}>再試行</Button>}>{error}</Alert>
          :data?.entries.length===0?<Typography color="text.secondary" sx={{py:5}}>{filtered?'条件に合うニュースはありません。':'今後の保有者変更からニュースが掲載されます。'}</Typography>
            :data&&<Stack spacing={2}>
              {data.entries.map((entry,index)=><TransferFeedItem key={entry.id} entry={entry} featured={index===0}/>)}
            </Stack>}
    </Box>
    {moreError&&<Alert severity="error" sx={{mt:2}} action={<Button onClick={more}>再試行</Button>}>{moreError}</Alert>}
    {!pending&&data?.next_cursor&&<Box sx={{mt:3,textAlign:'center'}}><Button onClick={more} disabled={loadingMore} startIcon={loadingMore?<CircularProgress size={16}/>:undefined}>もっと見る</Button></Box>}
  </Container>;
}
