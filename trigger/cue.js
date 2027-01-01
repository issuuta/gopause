/* 고퍼즈 오토큐: 들은 말에서 큐 이름을 찾아 표시하고, 문맥 AI에 넣을 글로 바꾼다.
   큐 이름은 파일 이름 투("03_MR_벚꽃엔딩(2키다운)")여도 되고, 소리만 비슷하게 들려도 찾는다. */
(function(g){
'use strict';
var EN=g.GPEng||(typeof require==='function'?require('./eng.js').GPEng:{}),M=g.GPMatch||(typeof require==='function'?require('./match.js').GPMatch:null);
var V={1:5,3:7,10:15,11:15},F={2:1,3:1,9:8,24:1,11:8,13:8,15:8,12:8,5:4,6:4,18:17,14:17,26:17,19:7,20:7,22:7,23:7,25:7,27:7,10:16};
function jamo(t){var o=[],ix=[];
  for(var i=0;i<t.length;i++){var k=t.charCodeAt(i)-0xAC00;
    if(k>=0&&k<11172){var a=(k/588)|0,b=((k%588)/28)|0,e=k%28;
      o.push(1+a);ix.push(i);o.push(32+(V[b]||b));ix.push(i);if(e){o.push(64+(F[e]||e));ix.push(i)}}
    else if(t[i]!==' '){o.push(200+t[i].toLowerCase().charCodeAt(0)%1000);ix.push(i)}}
  return{j:o,ix:ix}}
var JUNK=/(^|[^a-z가-힣])(mr|inst|instrumental|ar|ver|version|final|최종본?|수정본?|mp3|wav|m4a|mp4|aiff?|flac|ogg|엠알|반주|bgm|키다운|키업|원키|key|live|full|edit|remix|track|트랙|cue|큐)\.?(?![a-z가-힣])/gi;
var EXT=/\.(mp3|wav|m4a|mp4|aiff?|flac|ogg|mov|aac|opus)$/i;
var STOP={};('음악 영상 공연 무대 노래 순서 시간 배경음악 배경 효과음 연주 인사 소개 마무리 시작 오늘 여러분 우리 함께 다음 이번 첫곡 마지막 오프닝 엔딩 파트 버전 라이브 단체 전체 대표 일부 이부 삼부 있는 하는 위한 그리고 나의 너의 그대 사랑 하나 모든 아주 정말').split(' ').forEach(function(w){STOP[w]=1});
/* 영어 제목은 자주 쓰는 낱말의 한글 읽기로 바꾼다. 모르는 낱말이 있으면 null */
function read(p){
  var w=p.toLowerCase().replace(/['’]/g,'').match(/[a-z]+|[가-힣]+|\d+/g);if(!w||!/[a-z]/i.test(p))return null;
  var o=[];for(var i=0;i<w.length;i++){if(/[a-z]/.test(w[i])){if(!EN[w[i]])return null;o.push(EN[w[i]])}else o.push(/\d/.test(w[i])?M.num(w[i]):w[i])}
  return o.join(' ')}
function clean(t){
  t=String(t||'').replace(EXT,'').replace(/^\s*\d{1,3}\s*[_\-.)]\s*/,'');
  return t.split(/[_()[\]\/·,|~+&\n「」『』"“”]|\s[-–]\s|([가-힣])[-–](?=[가-힣])/).reduce(function(a,p){ /* 한글 사이의 줄표도 나눈다 */
    if(p===undefined)return a;if(p.length===1&&/[가-힣]/.test(p)&&a.length&&a.hy){a[a.length-1]+=p;a.hy=0;return a}a.push(p);a.hy=1;return a},[]).map(function(p){
    p=p.replace(/[+\-]?\d+\s*(키|key)\s*(다운|업|down|up)?|(한|두|반|세)\s*키\s*(다운|업)/gi,'');
    p=p.replace(JUNK,'$1 ').replace(JUNK,'$1 ').replace(/\d+/g,function(d){return M.num(d)}).replace(/['’]/g,'').replace(/[^0-9A-Za-z가-힣 ]/g,' ').replace(/\s+/g,' ').trim();return p}).filter(Boolean)}
/* 큐 하나를 부르는 여러 이름: k = N 이름, n 이름 속 낱말, A 가수·메모, a 그 속 낱말 */
function aliases(c){
  var o=[],seen={};
  function add(a,k,m){var h=a.replace(/[^가-힣A-Za-z]/g,'').toLowerCase();if((h.length>=2||(h.length===1&&m&&/[가-힣]/.test(h)&&'이일삼사오육칠팔구십그저아어나너내제네자음'.indexOf(h)<0))&&!seen[h]){seen[h]=1;o.push({h:h,k:k,a:a,p:jamo(h).j})}}
  function put(list,K,q){list.forEach(function(p){
    var r=read(p);if(r)add(r,K,1);else add(p,K,1);
    var w=p.split(' ');if(w.length>1)w.forEach(function(x){if(x.length>=(K==='N'?3:2)&&!STOP[x]&&/[가-힣]/.test(x))add(x,q,0)})})}
  put(clean(c.name),'N','n');
  String(c.say||'').split(/[,\n]/).forEach(function(s){put(clean(s),'A','a')});
  return o}
function spans(txt,al){
  var J=jamo(txt),T=J.j,ix=J.ix,out=[];if(!T.length)return out;
  al.forEach(function(q){var P=q.p,n=P.length,L=q.h.length;if(!n)return;
    var th=L<=1?.99:L===2?.9:L===3?.8:L===4?.74:.7;if(q.k==='n'||q.k==='a')th=Math.max(th,.85);
    var d=[],st=[],best=[],i,j;for(i=0;i<=n;i++){d[i]=i;st[i]=0}
    for(j=1;j<=T.length;j++){var pd=d,ps=st;d=[0];st=[j];
      for(i=1;i<=n;i++){var c0=pd[i-1]+(P[i-1]!==T[j-1]?1:0),c1=d[i-1]+1,c2=pd[i]+1;
        if(c0<=c1&&c0<=c2){d[i]=c0;st[i]=ps[i-1]}else if(c1<=c2){d[i]=c1;st[i]=st[i-1]}else{d[i]=c2;st[i]=ps[i]}}
      var s=1-d[n]/n;if(s>=th&&st[n]<j)best.push([s,st[n],j])}
    best.sort(function(a,b){return b[0]-a[0]||(a[2]-a[1])-(b[2]-b[1])});var used=[];
    best.forEach(function(b){var x=ix[b[1]],y=ix[b[2]-1]+1;
      if(used.some(function(u){return x<u[1]&&y>u[0]}))return;
      if(L<=2&&((x>0&&txt[x-1]!==' ')||txt.slice(x,y).indexOf(' ')>=0))return; /* 짧은 이름은 낱말 첫머리에서만 */
      used.push([x,y]);out.push({s:b[0],x:x,y:y,k:q.k,L:L,a:q.a})})});
  return out}
var U={N:1,A:2,P:3,L:4};
/* 큐 목록(부르는 이름을 미리 풀어 둔 것)과 다음 큐 번호로 글에 표시를 단다. 잘못 들린 이름은 큐 이름으로 바로잡는다 */
function tag(txt,cues,nx){
  var S=[],u=[],o='',p=0;
  cues.forEach(function(c,i){spans(txt,c.al).forEach(function(q){var w=i===nx?'N':i<nx?'P':'L',sub=q.k==='n'||q.k==='a';if(w==='N'&&(q.k==='A'||q.k==='a'))w='A';
    S.push({r:q.L*q.s+(i===nx?.6:0)+(sub?0:.5),x:q.x,y:q.y,w:w,a:q.a})})});
  S.sort(function(a,b){return b.r-a.r||b.x-a.x}).forEach(function(r){if(!u.some(function(q){return r.x<q.y&&r.y>q.x}))u.push(r)});
  u.sort(function(a,b){return a.x-b.x}).forEach(function(q){o+=txt.slice(p,q.x)+' [unused'+U[q.w]+'] '+q.a;p=q.y});
  return (o+txt.slice(p)).replace(/\s+/g,' ').trim()}
function desc(c){function f(p){return read(p)||p}
  var o=[clean(c.name).map(f).join(' ')].concat(String(c.say||'').split(/[,\n]/).map(function(s){return clean(s).map(f).join(' ')}));return o.filter(Boolean).join(' / ')||'제목 없음'}
/* 낱말 조각 나누기(BERT WordPiece) */
function Tok(vocab){this.v=new Map();vocab.split('\n').forEach(function(w,i){if(w)this.v.set(w,i)},this);var v=this.v;this.cls=v.get('[CLS]');this.sep=v.get('[SEP]');this.unk=v.get('[UNK]')}
Tok.prototype.ids=function(t){var o=[],v=this.v,unk=this.unk;
  (t.match(/\[unused\d\]|[0-9A-Za-z가-힣]+|[^\s]/g)||[]).forEach(function(w){
    if(v.has(w)){o.push(v.get(w));return}var a=0,r=[];
    while(a<w.length){var b=w.length,k=-1;for(;b>a;b--){var q=(a?'##':'')+w.slice(a,b);if(v.has(q)){k=v.get(q);break}}if(k<0){r=[unk];break}r.push(k);a=b}
    o=o.concat(r)});return o};
/* 문맥 AI에 넣을 숫자들. segs = 멈춤마다 끊은 표시 단 글(마지막이 방금 한 말) */
Tok.prototype.pair=function(d,segs){
  var t=segs.slice(-4).join(' [unused5] ')+' [unused5]';if(t.length>220)t=t.slice(-220);
  var a=this.ids(d).slice(0,40),b=this.ids(t).slice(-120),I=[this.cls].concat(a,[this.sep],b,[this.sep]);
  return{ids:I,tt:I.map(function(_,i){return i<a.length+2?0:1})}};
g.GPCue={jamo:jamo,clean:clean,read:read,aliases:aliases,spans:spans,tag:tag,desc:desc,Tok:Tok};
})(typeof module==='object'?module.exports:self);
