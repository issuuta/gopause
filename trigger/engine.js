/* 고퍼즈 트리거: 컴퓨터 안에서 한국어 말소리를 글로 바꾸는 부분.
   소리(16 kHz) → 멜 필터 80칸 → 스트리밍 Zipformer(ONNX) → 빔 탐색. 인터넷을 쓰지 않는다. */
(function(g){
'use strict';
var SR=16000,WIN=400,HOP=160,NFFT=512,NMEL=80;
function Fbank(){
  this.buf=new Float32Array(SR*4);this.n=0;this.base=0;this.next=0;this.pos=0;
  var i,w=this.win=new Float64Array(WIN);for(i=0;i<WIN;i++)w[i]=Math.pow(0.5-0.5*Math.cos(2*Math.PI*i/(WIN-1)),0.85);
  function mel(f){return 1127*Math.log(1+f/700)}
  var lo=mel(20),hi=mel(SR/2-400),d=(hi-lo)/(NMEL+1);this.bins=[];
  for(var b=0;b<NMEL;b++){var L=lo+b*d,C=L+d,R=C+d,st=-1,ws=[];
    for(i=0;i<NFFT/2;i++){var m=mel(i*SR/NFFT);if(m>L&&m<R){if(st<0)st=i;ws.push(m<=C?(m-L)/(C-L):(R-m)/(R-C))}else if(st>=0)break}
    this.bins.push({s:st<0?0:st,w:Float64Array.from(ws)})}
  this.re=new Float64Array(NFFT);this.im=new Float64Array(NFFT);this.fr=new Float64Array(WIN);
  this.cos=new Float64Array(NFFT/2);this.sin=new Float64Array(NFFT/2);
  for(i=0;i<NFFT/2;i++){this.cos[i]=Math.cos(2*Math.PI*i/NFFT);this.sin[i]=-Math.sin(2*Math.PI*i/NFFT)}
  this.rev=new Uint16Array(NFFT);for(i=0;i<NFFT;i++){var r=0,x=i;for(var k=0;k<9;k++){r=(r<<1)|(x&1);x>>=1}this.rev[i]=r}
}
/* 소리를 받아 새로 완성된 프레임을 out 배열에 더한다 */
Fbank.prototype.push=function(x,out){
  if(this.n+x.length>this.buf.length){var nb=new Float32Array((this.n+x.length)*2);nb.set(this.buf.subarray(0,this.n));this.buf=nb}
  this.buf.set(x,this.n);this.n+=x.length;
  for(;;){var st=this.next*HOP+HOP/2-WIN/2-this.base; /* 프레임 가운데가 맞도록(처음은 뒤집어 채움) */
    if(st+WIN>this.n)break;out.push(this.frame(st));this.next++}
  var keep=this.next*HOP+HOP/2-WIN/2-this.base;
  if(keep>SR){this.buf.copyWithin(0,keep,this.n);this.n-=keep;this.base+=keep}
};
Fbank.prototype.frame=function(st){
  var f=this.fr,re=this.re,im=this.im,i,s=0;
  for(i=0;i<WIN;i++){var j=st+i;if(j<0)j=-j-1;f[i]=this.buf[j];s+=f[i]}
  s/=WIN;for(i=0;i<WIN;i++)f[i]-=s;
  for(i=WIN-1;i>0;i--)f[i]-=0.97*f[i-1];f[0]-=0.97*f[0];
  re.fill(0);im.fill(0);for(i=0;i<WIN;i++)re[this.rev[i]]=f[i]*this.win[i];
  for(var len=2;len<=NFFT;len<<=1){var h=len>>1,step=NFFT/len;
    for(i=0;i<NFFT;i+=len)for(var k=0;k<h;k++){var c=this.cos[k*step],sn=this.sin[k*step],a=i+k,b=a+h,tr=re[b]*c-im[b]*sn,ti=re[b]*sn+im[b]*c;
      re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti}}
  var o=new Float32Array(NMEL);
  for(var m=0;m<NMEL;m++){var bn=this.bins[m],e=0;for(i=0;i<bn.w.length;i++){var q=bn.s+i;e+=bn.w[i]*(re[q]*re[q]+im[q]*im[q])}o[m]=Math.log(Math.max(e,1.1920929e-7))}
  return o;
};

function numel(s){return s.reduce(function(a,b){return a*b},1)}
/* 모델 세 개와 낱말표. 한 번만 만들고 듣기(Stream)마다 다시 쓴다 */
function Model(ort,enc,dec,join,tokens){
  this.ort=ort;this.enc=enc;this.dec=dec;this.join=join;this.tok=tokens;this.dc=new Map();
}
Model.T=45;Model.SHIFT=32;
/* 처음 상태(모두 0). 모양은 모델마다 정해져 있다 */
Model.states=function(ort,meta){
  var o={};meta.forEach(function(m){var d=m.shape.map(function(v){return typeof v==='number'?v:1});
    o[m.name]=m.type==='int64'?new ort.Tensor('int64',new BigInt64Array(numel(d)),d):new ort.Tensor('float32',new Float32Array(numel(d)),d)});return o};
Model.prototype.decOut=async function(a,b){
  var k=a*4096+b,v=this.dc.get(k);if(v)return v;
  var r=await this.dec.run({y:new this.ort.Tensor('int64',BigInt64Array.from([BigInt(a),BigInt(b)]),[1,2])});
  v=Float32Array.from(r.decoder_out.data);if(this.dc.size>4000)this.dc.clear();this.dc.set(k,v);return v;
};
function Stream(model,meta,beam){
  this.m=model;this.meta=meta;this.beam=beam||4;this.reset();
}
Stream.prototype.reset=function(){
  this.fb=new Fbank();this.q=[];this.st=Model.states(this.m.ort,this.meta);
  this.hyps=[{ys:[0,0],ts:[],lp:0}];this.frames=0;
};
/* 소리를 넣고, 새로 알아들은 것이 있으면 true */
Stream.prototype.push=async function(x){
  this.fb.push(x,this.q);var did=false;
  while(this.q.length>=Model.T){await this.chunk();this.q.splice(0,Model.SHIFT);did=true}
  return did;
};
Stream.prototype.chunk=async function(){
  var ort=this.m.ort,X=new Float32Array(Model.T*NMEL),i,j;
  for(i=0;i<Model.T;i++)X.set(this.q[i],i*NMEL);
  var feed=Object.assign({x:new ort.Tensor('float32',X,[1,Model.T,NMEL])},this.st);
  var r=await this.m.enc.run(feed),eo=r.encoder_out,D=eo.dims[2],N=eo.dims[1];
  this.meta.forEach(function(s){this.st[s.name]=r['new_'+s.name]},this);
  for(var t=0;t<N;t++){
    var H=this.hyps,n=H.length,e=eo.data.subarray(t*D,t*D+D),E=new Float32Array(n*D),P=new Float32Array(n*D);
    for(i=0;i<n;i++){var ys=H[i].ys;E.set(e,i*D);P.set(await this.m.decOut(ys[ys.length-2],ys[ys.length-1]),i*D)}
    var jo=(await this.m.join.run({encoder_out:new ort.Tensor('float32',E,[n,D]),decoder_out:new ort.Tensor('float32',P,[n,D])})).logit.data,V=jo.length/n;
    var top=[];
    for(i=0;i<n;i++){var mx=-1e9,z=0,o=i*V;for(j=0;j<V;j++)if(jo[o+j]>mx)mx=jo[o+j];for(j=0;j<V;j++)z+=Math.exp(jo[o+j]-mx);
      var nz=mx+Math.log(z);
      for(j=0;j<V;j++){var s=H[i].lp+jo[o+j]-nz;if(top.length<this.beam||s>top[top.length-1].s){top.push({s:s,h:i,y:j});top.sort(function(a,b){return b.s-a.s});if(top.length>this.beam)top.pop()}}}
    var nx=new Map(),f=this.frames;
    top.forEach(function(c){var h=H[c.h],nh=(c.y===0||c.y===2)?{ys:h.ys,ts:h.ts,lp:c.s}:{ys:h.ys.concat(c.y),ts:h.ts.concat(f),lp:c.s},k=nh.ys.join();
      var p=nx.get(k);if(p){var a=Math.max(p.lp,nh.lp),b=Math.min(p.lp,nh.lp);p.lp=a+Math.log1p(Math.exp(b-a))}else nx.set(k,nh)});
    this.hyps=Array.from(nx.values()).sort(function(a,b){return b.lp-a.lp});this.frames++;
  }
  /* 오래 들어도 느려지지 않게 앞부분은 버린다(멘트는 길어야 몇 초) */
  var best=this.hyps[0];if(best.ys.length>140){var z0=best.lp;this.hyps=[best];best.ys=best.ys.slice(-80);best.ts=best.ts.slice(-78);best.lp=0}
};
Stream.prototype.text=function(h){
  var T=this.m.tok;return (h||this.hyps[0]).ys.slice(2).map(function(y){return T[y]||''}).join('').replace(/\u2581/g,' ').trim();
};
g.GPEngine={Fbank:Fbank,Model:Model,Stream:Stream};
})(typeof module==='object'?module.exports:self);
