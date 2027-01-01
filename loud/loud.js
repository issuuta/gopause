/* 소리 크기 재기: ITU-R BS.1770-4(방송과 음악 서비스가 쓰는 방식). 0.1초마다의 크기와 가장 큰 순간을 남겨 두면, 큐의 구간이 바뀌어도 다시 풀지 않고 셈할 수 있다. */
export const HOP=.1;
/* K-가중 필터 계수. 표준의 48kHz 값을 다른 표본 속도에도 맞게 만든다. */
function coef(fs){
  let f0=1681.974450955533,G=3.999843853973347,Q=.7071752369554196,K=Math.tan(Math.PI*f0/fs);const Vh=10**(G/20),Vb=Vh**.4996667741545416;let a0=1+K/Q+K*K;
  const s=[(Vh+Vb*K/Q+K*K)/a0,2*(K*K-Vh)/a0,(Vh-Vb*K/Q+K*K)/a0,2*(K*K-1)/a0,(1-K/Q+K*K)/a0];
  f0=38.13547087602444;Q=.5003270373238773;K=Math.tan(Math.PI*f0/fs);a0=1+K/Q+K*K;return [s,[1,-2,1,2*(K*K-1)/a0,(1-K/Q+K*K)/a0]];
}
/* 표본 사이의 봉우리까지 보는 4배 촘촘한 필터 */
const TP=(()=>{const T=12,P=4,o=[];for(let p=1;p<P;p++){const h=[];let s=0;for(let i=0;i<T;i++){const x=i-(T/2-1)-p/P,w=.5+.5*Math.cos(Math.PI*x/(T/2+.5)),v=(x===0?1:Math.sin(Math.PI*x)/(Math.PI*x))*w;h.push(v);s+=v}o.push(h.map(v=>v/s))}return o})();
export function measure(chs,fs){
  const n=chs[0].length,hop=Math.round(fs*HOP),N=Math.ceil(n/hop),z=new Float32Array(N),pk=new Float32Array(N),[a,b]=coef(fs);
  for(const x of chs){
    let x1=0,x2=0,y1=0,y2=0,w1=0,w2=0;
    for(let k=0;k<N;k++){
      const s0=k*hop,s1=Math.min(n,s0+hop);let e=0,m=0;
      for(let i=s0;i<s1;i++){const v=x[i],y=a[0]*v+a[1]*x1+a[2]*x2-a[3]*y1-a[4]*y2,w=y-2*y1+y2-b[3]*w1-b[4]*w2;x2=x1;x1=v;y2=y1;y1=y;w2=w1;w1=w;e+=w*w;const q=v<0?-v:v;if(q>m)m=q}
      if(!(Math.abs(w1)>1e-20)){w1=w2=0}
      let t=m;const th=m*.7;
      if(m>.02)for(let i=s0;i<s1;i++){const v=x[i];if(v<th&&v>-th)continue;for(const h of TP){let r=0;for(let j=0;j<12;j++){const q=i-5+j;if(q>=0&&q<n)r+=x[q]*h[j]}if(r<0)r=-r;if(r>t)t=r}}
      z[k]+=e/hop;if(t>pk[k])pk[k]=t;
    }
  }
  return {z,pk};
}
const L=e=>e>0?-.691+10*Math.log10(e):-Infinity;
/* 구간(초)의 크기(LUFS)와 가장 큰 순간(dBTP). 조용한 앞뒤와 쉬는 곳은 표준대로 뺀다. */
export function range(m,from=0,to=0){
  const N=m.z.length,a=Math.max(0,Math.min(N-1,Math.floor(from/HOP))),b=Math.max(a+1,Math.min(N,to>0?Math.ceil(to/HOP):N));let p=0;for(let i=a;i<b;i++)if(m.pk[i]>p)p=m.pk[i];
  let bl=[];if(b-a<4){let s=0;for(let i=a;i<b;i++)s+=m.z[i];bl=[s/(b-a)]}else for(let i=a;i+4<=b;i++)bl.push((m.z[i]+m.z[i+1]+m.z[i+2]+m.z[i+3])/4);
  const mean=q=>q.reduce((s,x)=>s+x,0)/q.length;let g=bl.filter(e=>L(e)>-70);if(!g.length)return {lufs:-Infinity,peak:p>0?20*Math.log10(p):-Infinity};
  const th=L(mean(g))-10;g=g.filter(e=>L(e)>th);return {lufs:L(mean(g)),peak:20*Math.log10(p)};
}
export const CEIL=-1,UP=15,DOWN=-30;
/* 목표 크기까지 얼마나 올리고 내릴지. 가장 큰 순간이 -1 dB를 넘지 않는 데까지만 올려 소리가 찢어지지 않게 한다. */
export function match(r,target){
  if(!isFinite(r.lufs))return {db:0,short:0,silent:true};
  const want=target-r.lufs;let db=Math.max(DOWN,Math.min(UP,want));if(db>0)db=Math.max(0,Math.min(db,CEIL-r.peak));
  db=Math.round(db*10)/10;const short=Math.round((want-db)*10)/10;return {db,short:short>.5?short:0};
}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)self.onmessage=e=>{try{const r=measure(e.data.ch,e.data.fs);postMessage({id:e.data.id,z:r.z,pk:r.pk},[r.z.buffer,r.pk.buffer])}catch(x){postMessage({id:e.data.id,err:String(x)})}};
