/* 그리기 목록(선, 칸, 글)을 A4 PDF로 만든다. 글은 그림이 아니라 글자로 들어가서 찾고 복사할 수 있다. */
import {join} from './font.js';
const enc=new TextEncoder(),N=x=>+x.toFixed(2),X4=g=>g.toString(16).padStart(4,'0');
async function deflate(d){return new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer())}
const u16=s=>'<FEFF'+[...Array(s.length)].map((_,i)=>X4(s.charCodeAt(i))).join('')+'>';
export async function makePdf(pages,fonts,info){
  const objs=[],add=()=>objs.push(null),dict=(i,s)=>{objs[i-1]=[enc.encode(s)]};
  const stream=async(i,d,ex='')=>{const z=await deflate(typeof d==='string'?enc.encode(d):d);objs[i-1]=[enc.encode(`<</Length ${z.length}/Filter/FlateDecode${ex}>>\nstream\n`),z,enc.encode('\nendstream')]};
  const cat=add(),tree=add(),inf=add(),res=add(),F={};
  Object.values(fonts).forEach(f=>f.used=new Map([[0,'']]));
  const kids=[];
  for(const pg of pages){
    let s='';
    for(const o of pg.ops){
      const y=v=>N(pg.h-v),col=(c,op)=>{const g=typeof c==='number'?[c,c,c]:c;return g.map(N).join(' ')+' '+op+' '};
      if(o.k==='rect')s+=col(o.c,'rg')+`${N(o.x)} ${y(o.y+o.h)} ${N(o.w)} ${N(o.h)} re f\n`;
      else if(o.k==='line')s+=col(o.c,'RG')+`${N(o.w)} w ${N(o.x)} ${y(o.y)} m ${N(o.x2)} ${y(o.y2)} l S\n`;
      else{s+='BT '+col(o.c,'rg');let first=true;for(const r of o.runs){const f=fonts[r.f];let h='';for(const ch of r.s){const g=f.gid(ch.codePointAt(0));f.used.set(g,ch);h+=X4(g)}s+=`/${r.f} ${N(o.size)} Tf `+(first?`1 0 0 1 ${N(o.x)} ${y(o.y)} Tm `:'')+`<${h}> Tj `;first=false}s+='ET\n'}
    }
    const p=add(),c=add();kids.push(p);await stream(c,s);dict(p,`<</Type/Page/Parent ${tree} 0 R/MediaBox[0 0 ${N(pg.w)} ${N(pg.h)}]/Resources ${res} 0 R/Contents ${c} 0 R>>`);
  }
  for(const [k,f] of Object.entries(fonts)){
    if(f.used.size<2)continue;const a=add(),d=add(),ds=add(),ff=add(),tu=add(),e=1000/f.em,g=[...f.used.keys()].sort((x,y)=>x-y),name=k.toUpperCase().padEnd(6,'A').slice(0,6)+'+'+f.name;F[k]=a;
    const W=g.map(x=>`${x}[${Math.round(f.adv(x)*1000)}]`).join(''),m=g.filter(x=>x);let cm='/CIDInit/ProcSet findresource begin 12 dict begin begincmap/CIDSystemInfo<</Registry(Adobe)/Ordering(UCS)/Supplement 0>>def/CMapName/Adobe-Identity-UCS def/CMapType 2 def 1 begincodespacerange<0000><FFFF>endcodespacerange\n';
    for(let i=0;i<m.length;i+=100){const q=m.slice(i,i+100);cm+=q.length+' beginbfchar\n'+q.map(x=>{const c=f.used.get(x);return `<${X4(x)}><${[...Array(c.length)].map((_,j)=>X4(c.charCodeAt(j))).join('')}>`}).join('\n')+'\nendbfchar\n'}
    cm+='endcmap CMapName currentdict/CMap defineresource pop end end';
    const b=f.subset();await stream(ff,b,`/Length1 ${b.length}`);await stream(tu,cm);
    dict(a,`<</Type/Font/Subtype/Type0/BaseFont/${name}/Encoding/Identity-H/DescendantFonts[${d} 0 R]/ToUnicode ${tu} 0 R>>`);
    dict(d,`<</Type/Font/Subtype/CIDFontType2/BaseFont/${name}/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor ${ds} 0 R/CIDToGIDMap/Identity/DW 1000/W[${W}]>>`);
    dict(ds,`<</Type/FontDescriptor/FontName/${name}/Flags 4/FontBBox[${f.box.map(x=>Math.round(x*e)).join(' ')}]/ItalicAngle 0/Ascent ${Math.round(f.asc*e)}/Descent ${Math.round(f.desc*e)}/CapHeight 700/StemV ${k==='b'?120:80}/FontFile2 ${ff} 0 R>>`);
  }
  dict(res,`<</Font<<${Object.entries(F).map(([k,a])=>`/${k} ${a} 0 R`).join('')}>>>>`);
  dict(tree,`<</Type/Pages/Count ${kids.length}/Kids[${kids.map(k=>k+' 0 R').join(' ')}]>>`);
  dict(cat,`<</Type/Catalog/Pages ${tree} 0 R/Lang(${info.lang})/ViewerPreferences<</DisplayDocTitle true/PrintScaling/None>>>>`);
  const p2=x=>String(x).padStart(2,'0'),d=info.now;
  dict(inf,`<</Title ${u16(info.title)}/Producer ${u16(info.app)}/Creator ${u16(info.app)}/CreationDate(D:${d.getFullYear()}${p2(d.getMonth()+1)}${p2(d.getDate())}${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())})>>`);
  const out=[enc.encode('%PDF-1.7\n'),new Uint8Array([37,226,227,207,211,10])],at=[];let pos=15;const put=x=>{out.push(x);pos+=x.length};
  objs.forEach((o,i)=>{at.push(pos);put(enc.encode(`${i+1} 0 obj\n`));o.forEach(put);put(enc.encode('\nendobj\n'))});
  const xr=pos;put(enc.encode(`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+at.map(a=>String(a).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${objs.length+1}/Root ${cat} 0 R/Info ${inf} 0 R>>\nstartxref\n${xr}\n%%EOF\n`));
  return join(out);
}
