# 큐시트 PDF의 한자용 글꼴: Noto Sans JP, KR, SC(OFL)에서 자주 쓰는 한자만 골라 하나로 합친다.
# 쓰는 법: python3 hanja-font.py JP.ttf KR.ttf SC.ttf 나올파일.ttf
import sys,os,tempfile
from fontTools import subset,merge
def table(enc,a0,a1):
    s=set()
    for a in range(a0,a1):
        for b in range(0xa1,0xff):
            try:s.add(ord(bytes([a,b]).decode(enc)))
            except (UnicodeDecodeError,TypeError):pass
    return s
han=lambda s:{x for x in s if 0x3400<=x<=0x9fff or 0xf900<=x<=0xfaff or 0x3005<=x<=0x3007}
ks=han(table('euc_kr',0xca,0xfe));jis=han(table('euc_jp',0xb0,0xf5))|{0x3005,0x3006,0x3007};gb=han(table('gb2312',0xb0,0xd8))
jp,kr,sc,out=sys.argv[1:];done=set();parts=[];T=tempfile.mkdtemp()
for i,(p,want) in enumerate([(jp,ks|jis),(kr,ks),(sc,gb)]):
    o=subset.Options();o.layout_features=[];o.hinting=False;o.notdef_outline=True;o.glyph_names=False
    o.drop_tables+=['BASE','STAT','vhea','vmtx','GDEF','GSUB','GPOS','VORG','prep','gasp']
    f=subset.load_font(p,o);u=(want-done)&set(f.getBestCmap());done|=u;s=subset.Subsetter(o);s.populate(unicodes=u);s.subset(f)
    q=os.path.join(T,f'{i}.ttf');f.save(q);parts.append(q);print(os.path.basename(p),len(u))
m=merge.Merger().merge(parts);m.save(out);print('모두',len(done),'빠진 글자',len((ks|jis|gb)-done))
