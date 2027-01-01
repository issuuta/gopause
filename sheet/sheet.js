/* 큐시트: 줄 나누기와 쪽 나누기를 하고, 같은 그리기 목록으로 미리 보기(SVG)와 PDF를 만든다. */
import {Font} from './font.js';import {makePdf} from './pdf.js';import {plan,needPlan,lenOf} from './plan.js';
export {needPlan,plan,lenOf};
const MM=72/25.4,FILES={r:['Pretendard-Regular','Pretendard-Regular.ttf'],b:['Pretendard-Bold','Pretendard-Bold.ttf'],h:['NotoSansCJK','NotoSansCJK-Hanja.ttf']},fonts={};
async function load(k){if(!fonts[k]){const r=await fetch('/sheet/'+FILES[k][1]);if(!r.ok)throw new Error('font '+r.status);fonts[k]=new Font(await r.arrayBuffer(),FILES[k][0])}}
const HAN=/[\u3005-\u3007\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/;
/* 맥에서 온 파일 이름은 자모가 나뉘어 있어 합친다. 그림 문자처럼 글꼴에 없는 글자는 뺀다. */
const clean=s=>String(s==null?'':s).normalize('NFC').replace(/\r\n?/g,'\n').replace(/\t/g,' ').replace(/[\u0000-\u0009\u000b-\u001f\u200b-\u200f\ufe0e\ufe0f]/g,'');
const lost=new Set();
function runs(s,bold){const a=[],m=bold?'b':'r';for(const ch of s){const u=ch.codePointAt(0);const f=fonts[m].gid(u)?m:fonts.h&&fonts.h.gid(u)?'h':null;if(!f&&!/\p{L}|\p{N}/u.test(ch))continue;if(!f)lost.add(ch);const g=f||m,q=f?ch:'□',l=a[a.length-1];if(l&&l.f===g)l.s+=q;else a.push({f:g,s:q})}return a}
const wid=(s,size,bold)=>{let w=0;for(const r of runs(s,bold))for(const ch of r.s)w+=fonts[r.f].adv(fonts[r.f].gid(ch.codePointAt(0)));return w*size};
function wrap(s,size,bold,max){
  const out=[];
  for(const para of clean(s).split('\n')){let line='';
    for(const w of para.split(/(?<= )/)){
      if(wid((line+w).trimEnd(),size,bold)<=max){line+=w;continue}
      if(line.trim()){out.push(line.trimEnd());line=''}
      if(wid(w.trimEnd(),size,bold)<=max){line=w;continue}
      for(const ch of w){if(line&&wid(line+ch,size,bold)>max){out.push(line);line=''}line+=ch}
    }
    out.push(line.trimEnd());
  }
  while(out.length>1&&!out[out.length-1])out.pop();return out;
}
const p2=x=>String(x).padStart(2,'0');
export const hms=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600);return (h?h+':'+p2(Math.floor(s/60)%60):Math.floor(s/60))+':'+p2(s%60)};
export function clock(start,s){s=Math.round(s);const m=/^(\d{1,2}):(\d{2})$/.exec(start||'');if(!m)return Math.floor(s/3600)+':'+p2(Math.floor(s/60)%60)+':'+p2(s%60);const t=((m[1]*3600+m[2]*60+s)%86400+86400)%86400;return p2(Math.floor(t/3600))+':'+p2(Math.floor(t/60)%60)+':'+p2(t%60)}
const sec=x=>String(+(+x).toFixed(1));
export async function build(cues,o,env){
  const T=env.t,en=env.lang==='en';lost.clear();await Promise.all([load('r'),load('b')]);
  if(HAN.test(JSON.stringify([cues.map(c=>[c.name,c.note,c.phrase,c.num]),o,env.app]))||cues.some(c=>HAN.test(env.file(c)||'')))await load('h');
  const P=plan(cues,{gap:o.gap}),an=o.start&&P.rows.find(r=>r.c.id===o.anchor),zero=an&&an.at||0,by=new Map(cues.map(c=>[c.id,c])),all=o.kind!=='main',k=o.big?1.22:1;
  const W=(o.dir==='port'?210:297)*MM,H=(o.dir==='port'?297:210)*MM,M=10*MM,L=M,R=W-M,U=R-L,FS=8.6*k,SS=7.2*k,LH=1.28,PX=1.6*MM,PY=1.25*MM;
  /* 열 */
  const mm=x=>x*MM*k,blank=(o.cols||[]).map(n=>({id:'x',t:T(n),w:mm(o.dir==='port'?17:24)}));
  const fix=[{id:'num',t:T('번호'),w:mm(11)},{id:'at',t:o.start?T('시각'):T('경과'),w:mm(all?17:13)},{id:'len',t:T('길이'),w:mm(15)}],how={id:'how',t:T('시작'),w:mm(24)},snd={id:'snd',t:T('음향'),w:mm(o.dir==='port'?34:42)};
  let tail=all?[how,snd]:[];const wsum=a=>a.reduce((s,c)=>s+c.w,0),room=()=>U-wsum(fix)-wsum(tail)-wsum(blank);
  let inSnd=false,inHow=false;if(all&&room()<mm(50)){tail=[how];inSnd=true}if(all&&room()<mm(44)){tail=[];inHow=true}
  const main={id:'what',t:T('순서와 내용'),w:0},cols=[...fix,main,...tail,...blank];main.w=U-wsum(cols);let x=L;for(const c of cols){c.x=x;x+=c.w}
  const nm=c=>c?(c.num?c.num+' ':'')+c.name:'';
  const HOW={go:'GO',with:T('앞 큐와 함께'),after:T('앞 큐가 끝나면'),trigger:T('멘트를 듣고')};
  const sound=(c,r)=>{const a=[],tg=by.get(c.target),db=env.db;
    if(c.type==='audio'){if(env.missing(c))a.push(T('파일 없음'));const lv=env.lv(c);if(lv)a.push(T('자동 맞춤 ')+(lv>0?'+':'-')+Math.abs(lv).toFixed(1)+' dB');if(+c.vol)a.push((lv?T('직접 '):'')+db(+c.vol));if(+c.fadeIn)a.push(T('페이드 인 ')+sec(c.fadeIn)+T('초'));if(c.loop)a.push(T('반복'));
      if(+c.start||+c.end)a.push(T('구간 ')+hms(+c.start||0)+'~'+(+c.end?hms(+c.end):T('끝')));if(+c.rate&&+c.rate!==100)a.push(T('속도 ')+(+c.rate)+'%');if(c.env&&c.env.length)a.push(T('볼륨 곡선'))}
    if(c.type==='fade'){a.push((tg?'「'+nm(tg)+'」':T('대상 없음'))+(en?' → ':' ')+db(+c.level)+T('까지')+' '+sec(c.dur)+T('초'));if(c.stopAfter)a.push(T('끝나면 정지'))}
    if(c.type==='stop')a.push(c.target==='all'?T('모든 소리 정지'):(tg?'「'+nm(tg)+'」'+T(' 정지'):T('대상 없음')));
    if(c.type==='wait')a.push(T('대기 ')+sec(c.dur)+T('초'));
    if(+c.pre)a.push(T('시작 전 ')+sec(c.pre)+T('초'));return a.join(', ')};
  /* 줄 */
  const lines=(s,size,bold,w,c)=>clean(s).trim()?wrap(s,size,bold,w-2*PX).map(s=>({s,size,bold,c})):[];
  const rows=[];
  for(const r of P.rows){const c=r.c;
    if(c.type==='section'){rows.push({sect:true,r,name:lines(c.name,FS+.6,true,U*.8,.05),note:lines(c.note,SS,false,U,.25)});continue}
    if(!all&&c.type!=='audio'&&c.type!=='memo')continue;
    const cell={},tw=main.w,dark=.08,dim=.36,ph=env.phrases(c);
    const kind=c.type==='audio'||c.type==='memo'?'':env.types[c.type];
    const name=kind&&clean(c.name).trim()===kind?'':c.name;
    const w=[...lines((kind?'['+kind+'] ':'')+name,FS,c.type==='audio'||c.type==='memo'||c.type==='trigger',tw,dark)];
    if(ph.length)w.push(...lines(T('들을 멘트: ')+ph.map(p=>'「'+p+'」').join(' '),SS,false,tw,.15));
    w.push(...lines(c.note,SS+.3,false,tw,.15));
    const s=all?sound(c,r):'';if(inSnd&&s)w.push(...lines(s,SS,false,tw,dim));
    const h=(HOW[r.how]||'')+(all&&r.how==='go'&&env.auto(c)?' / '+T('오토큐'):'');if(inHow&&r.how!=='go')w.push(...lines(h,SS,false,tw,dim));
    const f=c.type==='audio'&&all?env.file(c):'';if(f&&clean(f).replace(/\.[^.]+$/,'').trim()!==clean(c.name).trim())w.push(...lines(T('파일: ')+f,SS-.4,false,tw,.45));
    cell.num=lines(c.num,FS,true,cols[0].w,dark);
    cell.at=r.at==null?[]:lines(all?clock(o.start,r.at-zero):clock(o.start,r.at-zero).slice(0,o.start?5:9),FS,false,cols[1].w+2,dark);
    cell.len=lines(r.guess?(r.len?(en?'~':T('약 '))+hms(r.len):r.open?T('반복'):''):r.len?hms(r.len):'',FS,false,cols[2].w+2,r.guess?dim:dark);
    cell.what=w.length?w:[{s:env.types[c.type],size:FS,bold:false,c:dark}];
    cell.how=lines(h,SS+.3,r.how==='go',how.w,r.how==='go'?dark:.25);cell.snd=lines(s,SS+.3,false,snd.w,.2);
    rows.push({r,cell});
  }
  const hOf=a=>a.reduce((s,l)=>s+l.size*LH,0),rowH=w=>w.sect?Math.max(6.4*MM*k,hOf([...w.name,...w.note])+2*PY):Math.max(7*MM*k,...cols.map(c=>hOf(w.cell[c.id]||[])+2*PY));
  const FOOT=H-M-4*MM,HEAD=5.6*MM*k,pages=[];let pg,y;
  const text=(s,x,y,size,bold,c,al)=>{const rr=runs(clean(s),bold);if(!rr.length)return;if(al){const w=wid(clean(s),size,bold);x-=al==='r'?w:w/2}pg.ops.push({k:'text',runs:rr,x,y,size,c})};
  const rect=(x,y,w,h,c)=>pg.ops.push({k:'rect',x,y,w,h,c}),line=(x,y,x2,y2,w,c)=>pg.ops.push({k:'line',x,y,x2,y2,w,c});
  const put=(ls,x,y0)=>{let yy=y0;for(const l of ls){text(l.s,x+PX,yy+l.size*.98,l.size,l.bold,l.c);yy+=l.size*LH}return yy};
  const cut=(s,size,bold,max)=>{s=clean(s);if(wid(s,size,bold)<=max)return s;while(s&&wid(s+'…',size,bold)>max)s=[...s].slice(0,-1).join('');return s+'…'};
  const title=clean(o.title).trim()||T('큐시트');let topY=0;
  const thead=()=>{rect(L,y,U,HEAD,.16);for(const c of cols)text(cut(c.t,SS+.3,true,c.w-PX),c.x+PX,y+HEAD/2+SS*.38,SS+.3,true,1);topY=y;y+=HEAD};
  const close=()=>{for(const a of pg.hl)line(L,a,R,a,.35,.72);for(const c of cols.slice(1))for(const [a,b] of pg.v)line(c.x,a,c.x,b,.35,.72);line(L,topY,L,y,.5,.3);line(R,topY,R,y,.5,.3);line(L,y,R,y,.5,.3)};
  const open=first=>{pg={w:W,h:H,ops:[],v:[],hl:[]};pages.push(pg);y=M;
    if(first){
      const big=17;const tl=wrap(title,big,true,U-32*MM);tl.forEach(s=>{text(s,L,y+big*.86,big,true,.05);y+=big*1.2});text(title===T('큐시트')?'':T('큐시트'),R,M+big*.86,11,true,.35,'r');y+=1.2*MM;
      const D=/^(\d{4})-(\d\d)-(\d\d)$/.exec(o.date||''),wd=D?new Date(+D[1],D[2]-1,+D[3]).getDay():0;
      const a=[];if(D)a.push(en?`${o.date} (${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][wd]})`:`${+D[1]}년 ${+D[2]}월 ${+D[3]}일 (${'일월화수목금토'[wd]})`);if(clean(o.place).trim())a.push(clean(o.place).trim());
      const b=[];if(o.start)b.push(T('시작 ')+o.start,T('예상 끝 ')+clock(o.start,P.total-zero).slice(0,5));b.push(T('전체 ')+(en?'':'약 ')+hms(P.total),T('음악 ')+P.songs+T('곡')+' '+hms(P.music));if(clean(o.by).trim())b.push(T('담당 ')+clean(o.by).trim());
      for(const [s,bd] of [[a.join('  |  '),true],[b.join('  |  '),false]])if(s)for(const q of wrap(s,9.4,bd,U)){text(q,L,y+9.4,9.4,bd,.2);y+=9.4*1.45}
      if(clean(o.memo).trim()){y+=1*MM;const ls=wrap(clean(o.memo).trim(),8.8,false,U-6*MM);const h=ls.length*8.8*1.35+2.4*MM;rect(L,y,U,h,.945);rect(L,y,1*MM,h,.35);let yy=y+1.2*MM;ls.forEach(s=>{text(s,L+3*MM,yy+8.8,8.8,false,.12);yy+=8.8*1.35});y+=h}
      y+=2.4*MM;
    }else{text(cut(title,8.4,true,U*.7),L,y+8,8.4,true,.3);y+=5*MM}
    thead()};
  open(true);
  if(!rows.length){text(T('큐가 없습니다'),L+PX,y+6*MM,FS,false,.4);y+=9*MM}
  for(let i=0;i<rows.length;i++){let w=rows[i],h=rowH(w);
    const nx=w.sect&&rows[i+1]&&!rows[i+1].sect?Math.min(rowH(rows[i+1]),30*MM):0,full=FOOT-(M+5*MM+HEAD);
    if(y+h+nx>FOOT&&y>topY+HEAD+1){close();open(false)}
    if(!w.sect&&h>FOOT-y){ /* 한 쪽보다 긴 줄은 나누어 이어 쓴다 */
      const max=FOOT-y-2*PY,rest={};let more=false;for(const c of cols){const a=w.cell[c.id]||[];let s=0,j=0;while(j<a.length&&s+a[j].size*LH<=max){s+=a[j].size*LH;j++}rest[c.id]=a.slice(j);if(j<a.length)more=true;w.cell[c.id]=a.slice(0,j)}
      if(more){rows.splice(i+1,0,{r:w.r,cell:rest,cont:true});h=FOOT-y}
    }
    if(w.sect){rect(L,y,U,h,.87);let yy=put(w.name,L,y+PY);put(w.note,L,yy);
      const s=[w.r.at==null?'':all?clock(o.start,w.r.at-zero):clock(o.start,w.r.at-zero).slice(0,o.start?5:9),w.r.len?hms(w.r.len):''].filter(Boolean).join('  /  ');text(s,R-PX,y+PY+(FS)*.98,FS,true,.15,'r');line(L,y,R,y,.5,.45);line(L,y+h,R,y+h,.5,.45)}
    else{if(w.r.c.type!=='audio'&&w.r.c.type!=='memo')rect(L,y,U,h,.972);for(const c of cols)put(w.cell[c.id]||[],c.x,y+PY);pg.hl.push(y+h);pg.v.push([y,y+h])}
    y+=h;
  }
  close();
  if(P.unknown&&o.hint!==false){const s=T('예정 시간을 적지 않은 순서 ')+P.unknown+T('개는 0초로 셈했습니다.');if(y+5*MM<FOOT)text(s,L,y+4*MM,7,false,.45)}
  const d=env.now,made=`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
  pages.forEach((p,i)=>{pg=p;const fy=H-M+1*MM;text(T('만든 때 ')+made+'   '+env.app,L,fy,7,false,.45);text((i+1)+' / '+pages.length,R,fy,8,true,.3,'r')});
  return {pages,P,lost:[...lost],title,cols:cols.length,now:d,app:env.app,lang:env.lang};
}
const ex=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const css=c=>{const g=typeof c==='number'?[c,c,c]:c;return 'rgb('+g.map(v=>Math.round(v*255)).join(',')+')'};
export function svg(pg){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pg.w.toFixed(1)} ${pg.h.toFixed(1)}" role="img">`+pg.ops.map(o=>o.k==='rect'?`<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" fill="${css(o.c)}"/>`:
    o.k==='line'?`<line x1="${o.x}" y1="${o.y}" x2="${o.x2}" y2="${o.y2}" stroke="${css(o.c)}" stroke-width="${o.w}"/>`:
    `<text x="${o.x}" y="${o.y}" font-size="${o.size}" fill="${css(o.c)}">`+o.runs.map(r=>`<tspan class="sf-${r.f}">${ex(r.s)}</tspan>`).join('')+'</text>').join('')+'</svg>';
}
export const pdf=b=>makePdf(b.pages,fonts,{title:b.title,app:b.app,lang:b.lang,now:b.now});
