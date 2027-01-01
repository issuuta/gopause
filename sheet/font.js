/* 큐시트 PDF에 넣는 글꼴(TTF)을 읽고, 쓰는 글자만 남긴다. */
export class Font{
  constructor(buf,name){
    this.b=new Uint8Array(buf);this.v=new DataView(buf);this.name=name;this.t={};const v=this.v,n=v.getUint16(4);
    for(let i=0;i<n;i++){const p=12+i*16;this.t[String.fromCharCode(...this.b.subarray(p,p+4))]=[v.getUint32(p+8),v.getUint32(p+12)]}
    const h=this.t.head[0];this.em=v.getUint16(h+18);this.longLoca=v.getInt16(h+50);this.box=[36,38,40,42].map(o=>v.getInt16(h+o));
    this.asc=v.getInt16(this.t.hhea[0]+4);this.desc=v.getInt16(this.t.hhea[0]+6);this.nh=v.getUint16(this.t.hhea[0]+34);this.n=v.getUint16(this.t.maxp[0]+4);
    this.used=new Map([[0,'']]);this.memo=new Map();
    const c=this.t.cmap[0],m=v.getUint16(c+2);let best=0;
    for(let i=0;i<m;i++){const p=c+4+i*8,pl=v.getUint16(p),en=v.getUint16(p+2),o=c+v.getUint32(p+4),f=v.getUint16(o);if(f===12||(f===4&&!best&&(pl===3||pl===0))){best=o;if(f===12)break}}
    this.cm=best;this.cf=v.getUint16(best);
  }
  /* 글자 번호 → 글꼴 안의 모양 번호(없으면 0) */
  gid(u){
    let g=this.memo.get(u);if(g!==undefined)return g;const v=this.v,o=this.cm;g=0;
    if(this.cf===12){let a=0,b=v.getUint32(o+12)-1;while(a<=b){const m=(a+b)>>1,p=o+16+m*12;if(u<v.getUint32(p))b=m-1;else if(u>v.getUint32(p+4))a=m+1;else{g=v.getUint32(p+8)+u-v.getUint32(p);break}}}
    else if(u<65536){const s=v.getUint16(o+6);for(let i=0;i<s;i+=2){if(u>v.getUint16(o+14+i))continue;const st=v.getUint16(o+16+s+i);if(u<st)break;
      const d=v.getUint16(o+16+2*s+i),rp=o+16+3*s+i,r=v.getUint16(rp);g=r?v.getUint16(rp+r+(u-st)*2):u;if(g)g=(g+d)&65535;break}}
    this.memo.set(u,g);return g;
  }
  adv(g){return this.v.getUint16(this.t.hmtx[0]+Math.min(g,this.nh-1)*4)/this.em}
  loca(g){const l=this.t.loca[0];return this.longLoca?[this.v.getUint32(l+g*4),this.v.getUint32(l+g*4+4)]:[this.v.getUint16(l+g*2)*2,this.v.getUint16(l+g*2+2)*2]}
  /* 쓴 모양만 남긴 글꼴 파일. 모양 번호는 그대로 둔다. */
  subset(){
    const keep=new Set(this.used.keys()),todo=[...keep],gl=this.t.glyf[0],v=this.v;
    while(todo.length){const g=todo.pop(),[a,b]=this.loca(g);if(b<=a||v.getInt16(gl+a)>=0)continue;let p=gl+a+10,f;
      do{f=v.getUint16(p);const c=v.getUint16(p+2);if(!keep.has(c)){keep.add(c);todo.push(c)}p+=4+(f&1?4:2)+(f&8?2:f&64?4:f&128?8:0)}while(f&32)}
    const loca=new DataView(new ArrayBuffer((this.n+1)*4)),parts=[];let off=0;
    for(let g=0;g<this.n;g++){loca.setUint32(g*4,off);if(keep.has(g)){const [a,b]=this.loca(g);if(b>a){const d=this.b.subarray(gl+a,gl+b),pad=(4-d.length%4)%4;parts.push(d);if(pad)parts.push(new Uint8Array(pad));off+=d.length+pad}}}
    loca.setUint32(this.n*4,off);
    const hm=this.b.slice(this.t.hmtx[0],this.t.hmtx[0]+this.t.hmtx[1]);for(let g=0;g<this.nh;g++)if(!keep.has(g))hm.fill(0,g*4,g*4+4);
    const head=this.b.slice(this.t.head[0],this.t.head[0]+54);new DataView(head.buffer).setInt16(50,1);
    const T={head,hmtx:hm,loca:new Uint8Array(loca.buffer),glyf:join(parts)};
    for(const k of ['hhea','maxp','cvt ','fpgm','prep'])if(this.t[k])T[k]=this.b.subarray(this.t[k][0],this.t[k][0]+this.t[k][1]);
    const names=Object.keys(T).sort(),n=names.length,e=Math.floor(Math.log2(n)),H=new DataView(new ArrayBuffer(12+n*16)),out=[new Uint8Array(H.buffer)];
    H.setUint32(0,0x10000);H.setUint16(4,n);H.setUint16(6,16<<e);H.setUint16(8,e);H.setUint16(10,n*16-(16<<e));let o=12+n*16;
    names.forEach((k,i)=>{const d=T[k],p=12+i*16;for(let j=0;j<4;j++)H.setUint8(p+j,k.charCodeAt(j));H.setUint32(p+4,sum(d));H.setUint32(p+8,o);H.setUint32(p+12,d.length);out.push(d);const pad=(4-d.length%4)%4;if(pad)out.push(new Uint8Array(pad));o+=d.length+pad});
    return join(out);
  }
}
function sum(d){let s=0;for(let i=0;i<d.length;i+=4)s=(s+((d[i]<<24)|((d[i+1]||0)<<16)|((d[i+2]||0)<<8)|(d[i+3]||0)))>>>0;return s}
export function join(a){let n=0;for(const x of a)n+=x.length;const o=new Uint8Array(n);n=0;for(const x of a){o.set(x,n);n+=x.length}return o}
