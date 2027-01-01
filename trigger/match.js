/* 멘트 비교: 한글을 자모로 풀어, 들은 글 안에 멘트와 비슷한 토막이 있는지 0~1로 잰다 */
(function(g){
  var SINO=['영','일','이','삼','사','오','육','칠','팔','구'],U4=['','십','백','천'],UB=['','만','억','조'];
  function num(s){ if(s.length>16)return s.split('').map(function(d){return SINO[+d]}).join('');
    s=s.replace(/^0+(?=\d)/,'');if(s==='0')return '영';var out='',L=s.length,grp='';
    for(var i=0;i<L;i++){var d=+s[i],p=L-1-i;if(d)grp+=(d===1&&p%4?'':SINO[d])+U4[p%4];if(p%4===0){if(grp)out+=(grp==='일'&&p===4?'':grp)+UB[p/4];grp=''}}
    return out}
  function jamo(t){var o=[];t=String(t||'').replace(/\d+/g,num);
    for(var i=0;i<t.length;i++){var c=t.charCodeAt(i)-0xAC00;if(c<0||c>11171)continue;
      var a=(c/588)|0,b=((c%588)/28)|0,e=c%28;
      if(a!==11)o.push(a);           /* 첫소리 ㅇ은 소리가 없어 뺀다 */
      o.push(100+(V[b]||b));if(e)o.push(200+(F[e]||e));}
    return o}
  /* 소리가 거의 같은 모음과 받침을 하나로 본다 */
  var V={1:5,3:7,10:15,15:15,11:15},F={2:1,3:1,9:8,24:1,11:8,13:8,15:8,12:8,5:4,6:4,18:17,14:17,26:17,19:7,20:7,22:7,23:7,25:7,27:7,7:7,10:16};
  /* 토막 편집거리: 가장 비슷한 토막의 점수와 끝 위치 */
  function best(p,t){var n=p.length,m=t.length;if(!n)return{s:0,e:0};var prev=new Array(n+1),cur=new Array(n+1),i,j,bd=n,be=0;
    for(i=0;i<=n;i++)prev[i]=i;
    for(j=1;j<=m;j++){cur[0]=0;for(i=1;i<=n;i++){var c=p[i-1]===t[j-1]?0:((p[i-1]/100|0)===(t[j-1]/100|0)?1:1.2);
        cur[i]=Math.min(prev[i-1]+c,prev[i]+1,cur[i-1]+1)}
      if(cur[n]<bd){bd=cur[n];be=j}var x=prev;prev=cur;cur=x}
    return{s:Math.max(0,1-bd/n),e:be}}
  /* 긴 멘트는 앞부분만 듣고 먼저 시작하지 않게, 끝부분(약 여덟 글자)도 들렸는지 함께 본다 */
  var TAIL=20;
  function score(p,t){var s=best(p,t).s;return p.length>TAIL+4&&s>0.5&&best(p.slice(-TAIL),t).s<0.7?0.5:s}
  g.GPMatch={jamo:jamo,best:best,score:score,num:num};
})(typeof module==="object"?module.exports:self);
