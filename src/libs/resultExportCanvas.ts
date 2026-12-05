import { ExportWinner, ResultExportData } from '@/types/ResultExport';
import { TransferAnnouncementData, TransferArticle } from '@/types/TransferNews';
import { transferDate, transferLabels, transferPhoto } from '@/libs/transferNews';

export const RESULT_IMAGE_WIDTH = 1080;
export const RESULT_IMAGE_HEIGHT = 1350;
const P = 64;
const RIGHT = RESULT_IMAGE_WIDTH - P;
const END = 1220;
const WHITE = '#f5f8ff';
const MUTED = '#a6b5cc';
const BLUE = '#62b1ff';
const FONT = '"Roboto", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';

type Text = { kind: 'text'; text: string; x: number; y: number; size: number; color: string; bold: boolean; align: CanvasTextAlign };
type Rule = { kind: 'rule'; y: number };
type Emblem = { kind: 'emblem'; url: string | null; label: string; x: number; y: number; size: number };
type Photo = { kind: 'photo'; url: string; label: string; x: number; y: number; width: number; height: number };
export type ExportPage = (Text | Rule | Emblem | Photo)[];
export type PreparedResultExport = { pages: ExportPage[]; data: ResultExportData | TransferAnnouncementData };

function font(size: number, bold = false) { return `${bold ? 700 : 400} ${size}px ${FONT}`; }
function text(value: string, x: number, y: number, size = 28, color = WHITE, bold = false, align: CanvasTextAlign = 'left'): Text {
  return { kind: 'text', text: value, x, y, size, color, bold, align };
}
function wrap(ctx: CanvasRenderingContext2D, value: string, width: number, size: number): string[] {
  ctx.font = font(size);
  const lines: string[] = [];
  let line = '';
  for (const character of Array.from(value)) {
    if (character === '\n' || line && ctx.measureText(line + character).width > width) {
      lines.push(line);
      line = character === '\n' ? '' : character;
    } else line += character;
  }
  if (line || !lines.length) lines.push(line);
  return lines;
}
function clipped(ctx: CanvasRenderingContext2D, value: string, width: number, size: number): string {
  ctx.font = font(size, true);
  if (ctx.measureText(value).width <= width) return value;
  const characters = Array.from(value);
  while (characters.length && ctx.measureText(characters.join('') + '…').width > width) characters.pop();
  return characters.join('') + '…';
}
function fittedSize(ctx: CanvasRenderingContext2D, value: string, width: number, size: number) {
  ctx.font = font(size, true);
  return Math.min(size, size * width / Math.max(1, ctx.measureText(value).width));
}
const heldDay = (data: ResultExportData) => data.convention.held_day || '未設定';

/** Layout is separate from painting so all rows are paginated before a PNG is produced. */
export async function prepareResultExport(data: ResultExportData): Promise<PreparedResultExport> {
  await document.fonts.ready;
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) throw new Error('このブラウザでは画像を生成できません。');
  const header: ExportPage = [
    text('MaeMob', P, 74, 36, WHITE, true),
    text(data.kind === 'game' ? 'MATCH RESULT' : 'CONVENTION RESULT', RIGHT, 72, 23, BLUE, true, 'right'),
    text(clipped(ctx, data.convention.name, RIGHT - P, 44), P, 162, 44, WHITE, true),
    text(`大会開催日  ${heldDay(data)}`, P, 208, 24, MUTED),
  ];
  let start: number;
  if (data.kind === 'game') {
    const { home, away, mom } = data.game;
    header.push(
      { kind: 'emblem', url: home.emblem_url, label: home.name, x: 218, y: 308, size: 112 },
      { kind: 'emblem', url: away.emblem_url, label: away.name, x: 862, y: 308, size: 112 },
      text(`${home.score} – ${away.score}`, 540, 370, fittedSize(ctx, `${home.score} – ${away.score}`, 440, 132), WHITE, true, 'center'),
      text(clipped(ctx, home.name, 302, 30), 218, 430, 30, WHITE, true, 'center'),
      text(clipped(ctx, away.name, 302, 30), 862, 430, 30, WHITE, true, 'center'),
      { kind: 'rule', y: 470 },
      text('MAN OF THE MATCH', P, 516, 22, BLUE, true),
      text(clipped(ctx, mom?.name || '未記録', 730, 34), P, 568, 34, WHITE, true),
      text(mom?.rating === null || !mom ? '—' : mom.rating.toFixed(2), RIGHT, 568, 46, BLUE, true, 'right'),
    );
    start = 625;
  } else {
    header.push(text(`${data.games.confirmed} / ${data.games.total}`, P, 292, fittedSize(ctx, `${data.games.confirmed} / ${data.games.total}`, 260, 58), WHITE, true),
      text('試合確定', P + 280, 289, 26, BLUE, true), text('確定済み試合による集計時点の順位・個人成績', P, 333, 23, MUTED));
    start = 378;
  }
  const pages: ExportPage[] = [[...header]];
  let page = pages[0];
  let y = start;
  let section = '';
  let columns: Text[] = [];
  const newPage = () => { page = [...header]; pages.push(page); y = start; };
  const drawHeading = (continued: boolean) => {
    page.push(text(section + (continued ? '（続き）' : ''), P, y + 30, 25, BLUE, true));
    for (const column of columns) page.push({ ...column, y: y + 30 });
    y += 58;
  };
  const begin = (label: string, headers: Text[] = []) => {
    section = label; columns = headers;
    if (y + 150 > END) newPage();
    drawHeading(false);
  };
  const row = (height: number, draw: (top: number) => ExportPage) => {
    if (y + height > END) { newPage(); drawHeading(true); }
    page.push(...draw(y), { kind: 'rule', y: y + height - 10 });
    y += height;
  };
  // Long record text is split into continuation rows, never silently omitted.
  const nameRow = (name: string, caption: string, value: string, emblem?: {url:string|null; label:string}) => {
    const lines = wrap(ctx, name, 700, 30);
    const captions = wrap(ctx, caption, 700, 23);
    const all = [...lines.map(line=>({line,size:30,color:WHITE})), ...captions.map(line=>({line,size:23,color:MUTED}))];
    for (let offset = 0; offset < all.length; offset += 7) {
      const part = all.slice(offset, offset + 7);
      row(Math.max(86, part.length * 36 + 20), top => [
        ...(emblem && offset === 0 ? [{kind:'emblem' as const,url:emblem.url,label:emblem.label,x:P+22,y:top+27,size:42}] : []),
        ...part.map((line,index)=>text(line.line, P+62, top+30+index*36, line.size,line.color,index===0 && offset===0)),
        ...(offset === 0 ? [text(value,RIGHT,top+38,38,WHITE,true,'right')] : [text('続',RIGHT,top+30,20,MUTED,false,'right')])
      ]);
    }
  };
  if (data.kind === 'game') {
    begin('得点記録');
    if (!data.game.goals.length) row(86, top => [text('得点記録なし',P,top+32,28,MUTED)]);
    for (const goal of data.game.goals) {
      const team = goal.team_id === data.game.home.id ? data.game.home : data.game.away;
      nameRow(`${goal.name || '選手名未登録'}${goal.penalty ? '  (PK)' : ''}`, team.name,
        goal.minute === null ? '—' : `${goal.minute}′`, {url:team.emblem_url,label:team.name});
    }
  } else {
    const xs = [665, 755, 877, 956, RIGHT];
    begin('順位 / チーム', ['試合','勝分敗','得失点','差','勝点'].map((label,index)=>text(label,xs[index],0,20,MUTED,false,'right')));
    if (!data.standings.length) row(86,top=>[text('参加チームなし',P,top+32,28,MUTED)]);
    for (const team of data.standings) {
      const lines = wrap(ctx,team.team_name,420,28);
      for (let offset = 0; offset < lines.length; offset += 7) {
        const part = lines.slice(offset,offset+7);
        row(Math.max(80, part.length*36+24),top=>[
          text(offset ? '続' : String(team.rank ?? '—'),P,top+34,30,team.rank===1?BLUE:WHITE,true),
          ...(offset===0?[{kind:'emblem' as const,url:team.emblem_url,label:team.team_name,x:144,y:top+24,size:38}]:[]),
          ...part.map((line,index)=>text(line,178,top+30+index*36,28,WHITE,index===0)),
          ...(offset===0?[
            text(String(team.games),xs[0],top+32,26,MUTED,false,'right'),
            text(`${team.wins}·${team.draws}·${team.losses}`,xs[1],top+32,24,MUTED,false,'right'),
            text(`${team.goals_for}-${team.goals_against}`,xs[2],top+32,24,MUTED,false,'right'),
            text(String(team.goal_difference),xs[3],top+32,24,MUTED,false,'right'),
            text(String(team.points),xs[4],top+35,32,WHITE,true,'right')
          ]:[])
        ]);
      }
    }
    const awards: ['goals'|'assists'|'mom',string][] = [['goals','最多得点'],['assists','最多アシスト'],['mom','最多MOM']];
    for (const [metric,label] of awards) {
      begin(label);
      const winners: ExportWinner[] = data.awards[metric];
      if (!winners.length) row(80,top=>[text('記録なし',P,top+32,28,MUTED)]);
      for (const winner of winners) nameRow(winner.player_name || '選手名未登録',winner.team_name,String(winner.count));
    }
  }
  const timestamp = new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(data.generated_at));
  pages.forEach((commands,index)=>commands.push(
    {kind:'rule',y:1264},text(`集計時点  ${timestamp} JST`,P,1306,20,MUTED),
    text(`${index+1} / ${pages.length}`,RIGHT,1306,23,WHITE,true,'right')
  ));
  return {pages,data};
}

export async function prepareTransferAnnouncement(article: TransferArticle): Promise<PreparedResultExport> {
  await document.fonts.ready;
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) throw new Error('このブラウザでは画像を生成できません。');
  const names = wrap(ctx, article.player.name, 940, 62);
  const page: ExportPage = [
    text('MaeMob', P, 74, 36, WHITE, true), text('TRANSFER NEWS', RIGHT, 72, 23, BLUE, true, 'right'),
    text(transferLabels[article.type], P, 180, 66, BLUE, true),
    text('保有者変更を確認', RIGHT, 178, 24, MUTED, false, 'right'),
    {kind:'photo',url:transferPhoto(article.player.footballapi_player_id),label:article.player.name,x:300,y:230,width:480,height:450},
    text(clipped(ctx,names[0],940,62),P,770,62,WHITE,true),
    ...(names.length>1?[text(clipped(ctx,names.slice(1).join(''),940,62),P,846,62,WHITE,true)]:[]),
    text(`${article.player.position || '—'}  /  ${article.player.nationality || '—'}`,P,902,26,MUTED),
    {kind:'rule',y:940},text('FROM',230,983,22,MUTED,true,'center'),text('TO',850,983,22,MUTED,true,'center'),
    {kind:'emblem',url:article.previous_owner?.emblem_url || null,label:article.previous_owner?.name || 'フリー',x:230,y:1052,size:92},
    {kind:'emblem',url:article.new_owner?.emblem_url || null,label:article.new_owner?.name || 'フリー',x:850,y:1052,size:92},
    text('→',540,1072,56,BLUE,true,'center'),
  ];
  for (const [party,x] of [[article.previous_owner,230],[article.new_owner,850]] as const) {
    const lines=wrap(ctx,party?.name || 'フリー',330,30);
    lines.slice(0,3).forEach((line,index)=>page.push(text(index===2?clipped(ctx,lines.slice(2).join(''),330,30):line,x,1132+index*38,30,WHITE,true,'center')));
  }
  page.push({kind:'rule',y:1264},text(`発表  ${transferDate(article.published_at)} JST`,P,1306,22,MUTED),text('1 / 1',RIGHT,1306,23,WHITE,true,'right'));
  return {pages:[page],data:{kind:'transfer',article}};
}

function loadEmblem(url: string): Promise<HTMLImageElement | null> {
  return new Promise(resolve=>{
    const image = new Image();
    const timeout = window.setTimeout(()=>{image.src='';resolve(null);},5000);
    image.crossOrigin = 'anonymous';
    image.onload=()=>{window.clearTimeout(timeout);resolve(image);};
    image.onerror=()=>{window.clearTimeout(timeout);resolve(null);};
    image.src=url;
  });
}

export async function renderResultExport(prepared: PreparedResultExport, index: number): Promise<Blob> {
  const commands = prepared.pages[index];
  if (!commands) throw new Error('画像のページが見つかりません。');
  const urls = [...new Set(commands.filter((command):command is Emblem | Photo=>(command.kind==='emblem' || command.kind==='photo') && Boolean(command.url)).map(command=>command.url!))];
  const images = new Map(await Promise.all(urls.map(async url=>[url,await loadEmblem(url)] as const)));
  const draw = async (useImages: boolean) => {
    const canvas = document.createElement('canvas'); canvas.width=RESULT_IMAGE_WIDTH;canvas.height=RESULT_IMAGE_HEIGHT;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('このブラウザでは画像を生成できません。');
    ctx.fillStyle='#071326';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#2388ef';ctx.fillRect(0,0,12,canvas.height);
    for (const command of commands) {
      if (command.kind==='text') {
        ctx.font=font(command.size,command.bold);ctx.fillStyle=command.color;ctx.textAlign=command.align;
        ctx.fillText(command.text,command.x,command.y);
      } else if(command.kind==='rule') {
        ctx.strokeStyle='#263850';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(P,command.y);ctx.lineTo(RIGHT,command.y);ctx.stroke();
      } else if (command.kind==='photo') {
        const image=useImages?images.get(command.url):null;
        if(image) {
          const scale=Math.min(command.width/image.naturalWidth,command.height/image.naturalHeight);
          ctx.drawImage(image,command.x+(command.width-image.naturalWidth*scale)/2,command.y+(command.height-image.naturalHeight*scale)/2,image.naturalWidth*scale,image.naturalHeight*scale);
        } else {
          ctx.fillStyle='#16314f';ctx.fillRect(command.x,command.y,command.width,command.height);
          ctx.font=font(140,true);ctx.fillStyle=BLUE;ctx.textAlign='center';ctx.fillText(Array.from(command.label)[0] || '?',command.x+command.width/2,command.y+command.height/2+48);
        }
      } else {
        const {x,y,size}=command;
        ctx.save();ctx.beginPath();ctx.arc(x,y,size/2,0,Math.PI*2);ctx.clip();ctx.fillStyle='#19314e';ctx.fillRect(x-size/2,y-size/2,size,size);
        const image=useImages && command.url ? images.get(command.url) : null;
        if(image) {
          const scale=Math.min(size/image.naturalWidth,size/image.naturalHeight);
          ctx.drawImage(image,x-image.naturalWidth*scale/2,y-image.naturalHeight*scale/2,image.naturalWidth*scale,image.naturalHeight*scale);
        } else {
          ctx.font=font(size*0.46,true);ctx.textAlign='center';ctx.fillStyle=BLUE;
          ctx.fillText(Array.from(command.label)[0] || '?',x,y+size*0.16);
        }
        ctx.restore();
      }
    }
    return new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG画像を生成できませんでした。')),'image/png'));
  };
  try { return await draw(true); }
  catch { return draw(false); } // A canvas rejected by an external emblem is regenerated safely.
}

export function resultExportFilename(data: ResultExportData | TransferAnnouncementData, index: number) {
  if(data.kind==='transfer') return `MaeMob_移籍発表_${data.article.player.name.replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').slice(0,60)}_${data.article.id.slice(0,8)}.png`;
  const name = data.convention.name.replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').slice(0,60);
  const id = data.kind==='game' ? data.game.id : data.convention.id;
  return `MaeMob_${data.kind==='game'?'試合結果':'大会結果'}_${name}_${id.slice(0,8)}_${String(index+1).padStart(2,'0')}.png`;
}
