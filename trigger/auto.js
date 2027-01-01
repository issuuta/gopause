/* 고퍼즈 오토큐: 받아쓴 말을 멈춤마다 끊고, 문맥 AI의 판단과 멈춤 길이로 시작할 때를 정한다. */
(function(g){
'use strict';
var FR=.04;            /* 글자 시각 한 칸 = 40 ms */
var SPLIT=15,OLD=1000; /* 0.6초 넘게 쉬면 말이 끊긴 것으로, 40초 지난 말은 잊는다 */
var JUDGE=.45;         /* 이만큼 조용하면 판단을 시작한다 */
/* 정도별 [시작 문턱, 확실 문턱, 확실할 때 멈춤(초), 보통일 때 멈춤(초)] */
var SENS={strict:[.9,.95,1.1,2],normal:[.8,.92,.8,1.6],loose:[.6,.85,.7,1.2]};
function pieces(ys,ts,frames,text){
  var o=[],a=0,i;
  for(i=1;i<=ts.length;i++)if(i===ts.length||ts[i]-ts[i-1]>SPLIT){if(frames-ts[i-1]<OLD){var t=text(ys.slice(a,i));if(/[가-힣A-Za-z0-9]/.test(t)){if(o.length&&t[0]!==' '&&/^[^ ]$/.test(t))o[o.length-1].t+=t;else o.push({t:t.trim(),e:ts[i-1]})}}a=i}
  return o}
function Auto(judge,o){this.judge=judge;this.o=o;this.reset()} /* judge(조각들) → [0~1, 다음 곡 이름이 들렸는지] */
Auto.prototype.reset=function(){this.key='';this.p=0;this.done=false;this.txt=''};
/* 한 덩어리를 들을 때마다 부른다. {fire,p,text,quiet} */
Auto.prototype.step=async function(ys,ts,frames,text){
  var S=pieces(ys,ts,frames,text),L=S[S.length-1],q=L?(frames-L.e)*FR:0,c=SENS[this.o.sens]||SENS.normal;
  if(!L)return{fire:false,p:0,text:'',quiet:0};
  var key=ys.length+'|'+L.e+'|'+L.t;
  if(key!==this.key){this.p=0;this.judged=false;this.key=key}
  if(!this.judged&&q>=JUDGE){var r=await this.judge(S.map(function(s){return s.t}));this.p=r[0];this.named=r[1];this.judged=true}
  /* 이름 없이 "다음 곡 들려드리겠습니다"만 들리면 곧 이름을 말할 수 있어 조금 더 기다린다 */
  var need=this.p>=c[1]&&this.named?c[2]:c[3],hot=this.judged&&this.p>=c[0];
  return{fire:hot&&q>=need-1e-6,hot:hot,maybe:this.judged&&!hot&&this.p>=c[0]-.25,p:this.p,text:L.t,quiet:q,segs:S};
};
g.GPAuto={pieces:pieces,Auto:Auto,SENS:SENS};
})(typeof module==='object'?module.exports:self);
