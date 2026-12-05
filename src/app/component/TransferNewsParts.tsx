'use client';
import NextLink from 'next/link';
import {Avatar,Box,Chip,Link,Stack,Typography} from '@mui/material';
import {ArrowForward} from '@mui/icons-material';
import {TransferEntry,TransferParty} from '@/types/TransferNews';
import {transferDate,transferHeadline,transferLabels,transferPhoto} from '@/libs/transferNews';
export function TransferOwner({party,links=false}:{party:TransferParty|null;links?:boolean}) {
  const content=<Stack direction="row" spacing={1} alignItems="center" sx={{minWidth:0}}>
    <Avatar src={party?.emblem_url || undefined} sx={{width:30,height:30,fontSize:13}}>{Array.from(party?.name || '—')[0]}</Avatar>
    <Typography variant="body2" sx={{overflowWrap:'anywhere'}}>{party?.name || 'フリー'}{party?.is_former?'（退会済み）':''}</Typography>
  </Stack>;
  return links&&party?.member_id&&!party.is_former ? <Link component={NextLink} href={party.is_self?'/user':`/members/${party.member_id}`} color="inherit" underline="hover">{content}</Link>:content;
}
export function TransferOwners({entry,links=false}:{entry:TransferEntry;links?:boolean}) {
  return <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
    <TransferOwner party={entry.previous_owner} links={links}/><ArrowForward sx={{fontSize:18,opacity:0.6}}/><TransferOwner party={entry.new_owner} links={links}/>
  </Stack>;
}
export function TransferFeedItem({entry,featured=false}:{entry:TransferEntry;featured?:boolean}) {
  return <Box component={NextLink} href={`/transfers/${entry.id}`} sx={{
    display:'flex',alignItems:'center',gap:{xs:2,md:4},p:featured?{xs:3,md:5}: {xs:2,md:3},
    color:featured?'#f5f8ff':'inherit',bgcolor:featured?'#09182f':'transparent',textDecoration:'none',
    borderBottom:featured?0:1,borderColor:'divider',borderRadius:featured?2:0,
    transition:'background-color 160ms ease','&:hover':{bgcolor:featured?'#112641':'action.hover'},
    '@media (prefers-reduced-motion: reduce)':{transition:'none'},
  }}>
    <Box sx={{flex:1,minWidth:0}}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{mb:1.5}}>
        <Chip size="small" label={transferLabels[entry.type]} sx={{bgcolor:featured?'#1c4d7e':'#eaf3fc',color:featured?'#b9dcff':'#145a9c',fontWeight:700}}/>
        <Typography variant="caption" sx={{opacity:0.7}}>{transferDate(entry.published_at)}</Typography>
      </Stack>
      <Typography component={featured?'h2':'h3'} fontWeight={700} sx={{fontSize:featured?{xs:22,md:32}:{xs:17,md:21},lineHeight:1.5,mb:2,overflowWrap:'anywhere'}}>{transferHeadline(entry)}</Typography>
      <TransferOwners entry={entry}/>
    </Box>
    <Avatar variant="rounded" src={transferPhoto(entry.player.footballapi_player_id)} alt={entry.player.name}
      sx={{width:featured?{xs:78,sm:150,md:210}:{xs:56,md:90},height:featured?{xs:120,sm:180,md:240}:{xs:70,md:100},bgcolor:featured?'#16314f':'#eef2f6','& img':{objectFit:'contain'}}}>
      {entry.player.name.charAt(0)}
    </Avatar>
  </Box>;
}
