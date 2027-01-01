/* 큐 목록 → 큐시트 줄. 소리를 내지 않고 예정 시각만 셈한다. */
const num=x=>+x||0;
export const lenOf=c=>c.type==='audio'?Math.max(0,((c.end>0?num(c.end):num(c.len))-num(c.start)))/Math.max(.5,Math.min(2,(num(c.rate)||100)/100)):c.type==='fade'||c.type==='wait'?num(c.dur):0;
/* 길이를 앱이 알 수 없어 사람이 예정 시간을 적어야 하는 순서 */
export const needPlan=c=>c.type==='memo'||c.type==='trigger'||(c.type==='audio'&&(!!c.loop||!lenOf(c)));
export function plan(cues,{gap=0}={}){
  const by=new Map(cues.map(c=>[c.id,c])),rows=[];let t=0,busy=0,song=false,prev=null,pAct=0,pEnd=0,sect=null;
  for(const c of cues){
    if(c.type==='section'){sect={c,at:null,songs:0};rows.push(sect);continue}
    const pre=num(c.pre),need=needPlan(c),pl=need?num(c.plan):0,len=lenOf(c),tg=by.get(c.target);
    /* 트리거 앞에서는 이어지지 않는다(앱과 같음) */
    const link=prev&&c.type!=='trigger'?prev.cont:'none';let how=!prev?'go':prev.type==='trigger'?'trigger':link==='continue'?'with':link==='follow'?'after':'go';
    /* GO로 누르는 페이드와 정지는 곡이 나오는 도중에 쓰므로 시각을 정할 수 없다. 배경 음악(반복)을 줄이는 것만 순서로 센다. */
    const hand=(c.type==='fade'||c.type==='stop')&&how==='go'&&!(tg&&tg.loop);
    let fire;
    if(how==='with')fire=pAct;else if(how==='after')fire=pEnd;
    else{if(song&&!hand){busy+=gap;song=false}fire=busy}
    const act=fire+pre,open=c.type==='audio'&&c.loop;
    const dur=need?pl:len,end=act+dur;
    if(!hand)busy=Math.max(busy,c.type==='stop'?act:end);
    if(c.type==='audio'&&!open&&len)song=true;
    const at=hand?null:fire;
    if(sect){if(sect.at==null&&at!=null)sect.at=at;if(c.type==='audio')sect.songs++}
    rows.push({c,how,at,len:need?(pl||null):len,guess:need,open});
    prev=c;pAct=act;pEnd=end;t=Math.max(t,busy);
  }
  const ss=rows.filter(r=>r.c.type==='section');ss.forEach((s,i)=>{const nx=ss.slice(i+1).find(x=>x.at!=null);s.len=s.at==null?null:(nx?nx.at:t)-s.at});
  const songs=cues.filter(c=>c.type==='audio'&&!c.loop);
  return {rows,total:t,songs:songs.length,music:songs.reduce((a,c)=>a+lenOf(c),0),unknown:cues.filter(c=>needPlan(c)&&!num(c.plan)).length};
}
