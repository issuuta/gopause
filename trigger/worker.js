/* 트리거 일꾼: 화면과 따로 돌면서 마이크 소리에서 멘트를 찾는다. 소리는 이 안에서만 쓰고 저장하거나 내보내지 않는다. */
'use strict';
importScripts('match.js','eng.js','cue.js','auto.js','engine.js','ort.wasm.min.js');
var M=self.GPMatch,G=self.GPEngine,model=null,meta=null,stream=null,job=null,q=[],busy=false,port=null,loading=null,ctx=null,ctxLoading=null,tokr=null;
var SR=16000,LATE=SR*4;              /* 4초 넘게 밀리면 오래된 소리는 버린다 */
var GAP=50;                          /* 2초(40 ms × 50) 넘게 끊긴 말은 이어 붙이지 않는다 */
function say(m){postMessage(m)}
function get(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.arrayBuffer()})}
function load(){
  if(loading)return loading;
  ort.env.wasm.numThreads=1;ort.env.logLevel='error';
  ort.env.wasm.wasmPaths={mjs:new URL('ort-wasm-simd-threaded.mjs',location.href).href,wasm:new URL('ort-wasm-simd-threaded.wasm',location.href).href};
  var so={executionProviders:['wasm'],graphOptimizationLevel:'all'},t0=performance.now();
  loading=Promise.all([get('encoder.int8.onnx'),get('decoder.int8.onnx'),get('joiner.int8.onnx'),fetch('tokens.txt').then(function(r){return r.text()})]).then(async function(b){
    var e=await ort.InferenceSession.create(b[0],so),d=await ort.InferenceSession.create(b[1],so),j=await ort.InferenceSession.create(b[2],so),tok=[];
    b[3].split('\n').forEach(function(l){var i=l.lastIndexOf(' ');if(i>0)tok[+l.slice(i+1)]=l.slice(0,i)});
    model=new G.Model(ort,e,d,j,tok);
    meta=e.inputMetadata.filter(function(m){return m.name!=='x'}).map(function(m){return{name:m.name,type:m.type,shape:Array.from(m.shape)}});
    stream=new G.Stream(model,meta,4);
    /* 첫 계산은 느리므로 조용한 소리 1초로 미리 한 번 돌려 둔다 */
    var t1=performance.now();await stream.push(new Float32Array(SR));stream.reset();
    say({t:'ready',load:Math.round(performance.now()-t0),warm:Math.round(performance.now()-t1)});
  });
  loading.catch(function(e){loading=null;say({t:'err',msg:String(e&&e.message||e)})});
  return loading;
}
/* 오토큐의 문맥 AI: 오토큐를 쓸 때만 읽는다 */
function loadCtx(){
  if(ctxLoading)return ctxLoading;
  ctxLoading=Promise.all([get('ctx.int8.onnx'),fetch('ctx_vocab.txt').then(function(r){if(!r.ok)throw new Error('ctx_vocab '+r.status);return r.text()})]).then(async function(b){
    ctx=await ort.InferenceSession.create(b[0],{executionProviders:['wasm'],graphOptimizationLevel:'all'});
    tokr=new self.GPCue.Tok(b[1]);await prob('준비',['준비']);});
  ctxLoading.catch(function(e){ctxLoading=null;say({t:'err',msg:String(e&&e.message||e)})});
  return ctxLoading;
}
async function prob(d,segs){
  var e=tokr.pair(d,segs),n=e.ids.length,T=function(a){return new ort.Tensor('int64',BigInt64Array.from(a.map(BigInt)),[1,n])};
  return (await ctx.run({ids:T(e.ids),tt:T(e.tt)})).p.data[0]}
function rawText(y){return y.map(function(v){return model.tok[v]||''}).join('').replace(/\u2581/g,' ')}
async function checkAuto(j){
  var h=stream.hyps[0],r=await j.auto.step(h.ys.slice(2),h.ts,stream.frames,rawText);
  if(job!==j)return;
  if(r.fire){say({t:'hit',id:j.id,p:r.p,text:r.text});if(j.once)job=null;else{stream.reset();j.auto.reset()}return}
  var k=[r.text,j.auto.judged,r.hot,r.maybe].join('|');
  if(k!==j.last){j.last=k;say({t:'heard',id:j.id,text:r.text,judged:!!(r.text&&j.auto.judged),hot:!!r.hot,maybe:!!r.maybe,p:r.p})}
}
/* 최근에 이어서 한 말만 남긴다 */
function recent(h){
  var n=h.ts.length,i=n;while(i>0&&(i===n||h.ts[i]-h.ts[i-1]<=GAP)&&n-i<60)i--;
  return stream.text({ys:[0,0].concat(h.ys.slice(2+i))});
}
function check(){
  var j=job;if(!j)return;if(j.auto)return checkAuto(j);var b={s:0,p:''},txt=recent(stream.hyps[0]);
  if(stream.frames-(stream.hyps[0].ts.slice(-1)[0]||0)>GAP)txt=''; /* 말이 끝난 지 오래면 화면에서도 비운다 */
  stream.hyps.slice(0,j.beam).forEach(function(h){var t=M.jamo(recent(h));j.pj.forEach(function(p,i){var s=M.score(p,t);if(s>b.s)b={s:s,p:j.phrases[i]}})});
  if(b.s>=j.thr){say({t:'hit',id:j.id,score:b.s,phrase:b.p,text:txt});
    if(j.once)job=null;else stream.reset()}
  else if(txt!==j.last){j.last=txt;say({t:'heard',id:j.id,score:b.s,text:txt})}
}
async function pump(){
  if(busy)return;busy=true;
  try{while(q.length){
    if(!job){q.length=0;break}
    var n=0;q.forEach(function(x){n+=x.length});
    if(n>LATE){while(n>SR){n-=q.shift().length}stream.reset();say({t:'late'})}
    if(await stream.push(q.shift()))await check();
  }}catch(e){job=null;say({t:'err',msg:String(e&&e.message||e)})}
  busy=false;
}
function audio(x){if(!job||!model)return;q.push(x);pump()}
onmessage=async function(e){
  var m=e.data;
  if(m.t==='load')load().catch(function(){});
  else if(m.t==='loadctx')load().then(loadCtx).catch(function(){});
  else if(m.t==='port'){if(port)port.onmessage=null;port=m.port;port.onmessage=function(ev){audio(ev.data)}}
  else if(m.t==='audio')audio(m.x);
  else if(m.t==='start'){
    job=null;q.length=0;try{await load()}catch(_){return}
    while(busy)await new Promise(function(r){setTimeout(r,5)});
    q.length=0;stream.reset();
    job={id:m.id,phrases:m.phrases,pj:m.phrases.map(M.jamo),thr:m.thr,once:m.once!==false,beam:m.beam||1,last:null};
    say({t:'on',id:m.id});
  }
  else if(m.t==='auto'){
    job=null;q.length=0;try{await load();await loadCtx()}catch(_){return}
    while(busy)await new Promise(function(r){setTimeout(r,5)});
    q.length=0;stream.reset();
    var cs=m.cues.map(function(c){return{al:self.GPCue.aliases(c)}}),d=self.GPCue.desc(m.cues[m.next]);
    job={id:m.id,once:m.once!==false,last:null,auto:new self.GPAuto.Auto(async function(S){
      var t=S.slice(-4).map(function(t){return self.GPCue.tag(t,cs,m.next)});return[await prob(d,t),/unused[12]\]/.test(t.slice(-2).join(' '))]},{sens:m.sens})};
    say({t:'on',id:m.id});
  }
  else if(m.t==='stop'){job=null;q.length=0}
};
