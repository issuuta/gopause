/* 마이크 소리를 100 ms씩 모아 일꾼에게 바로 넘긴다(화면이 바빠도 끊기지 않게). 크기만 화면에 알린다. */
class GPMic extends AudioWorkletProcessor{
  constructor(){super();this.b=new Float32Array(1600);this.n=0;this.p=null;this.port.onmessage=e=>{this.p=e.data.port}}
  process(inp){
    const c=inp[0];if(!c||!c.length)return true;
    const len=c[0].length;
    for(let i=0;i<len;i++){let v=0;for(let k=0;k<c.length;k++)v+=c[k][i];this.b[this.n++]=v/c.length;
      if(this.n===1600){let pk=0;for(const x of this.b){const a=x<0?-x:x;if(a>pk)pk=a}
        this.port.postMessage(pk);if(this.p){const o=this.b;this.p.postMessage(o,[o.buffer]);this.b=new Float32Array(1600)}this.n=0}}
    return true}
}
registerProcessor('gp-mic',GPMic);
