from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
NAVY='#0E223D'; GREEN='#1DC44A'
# P 마크: 한 줄로 이어진 굵은 선 (원본 이미지 좌표계)
MARK=f'''<path d="M560 418V245A93 93 0 0 1 653 152H800A102 102 0 0 1 800 356H702A41 41 0 0 0 661 397V418" fill="none" stroke="{{P}}" stroke-width="58" stroke-linejoin="round"/>
<path d="M655 213L727 256L655 299Z" fill="{GREEN}" stroke="{GREEN}" stroke-width="14" stroke-linejoin="round"/>
<rect x="753" y="213" width="27" height="86" rx="13.5" fill="{{P}}"/><rect x="793" y="213" width="27" height="86" rx="13.5" fill="{{P}}"/>'''
MB=(531,123,931,418)  # 마크 경계
def mark(color=NAVY): return MARK.replace('{P}',color)
def svg(w,h,vb,body): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}">{body}</svg>'
# 글자: Poppins Bold 윤곽선
f=TTFont('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf');gs=f.getGlyphSet();cmap=f.getBestCmap();upm=f['head'].unitsPerEm
def word(parts,size,track=-0.015):
    x=0;out=[];asc=None
    for txt,col in parts:
        d=''
        for ch in txt:
            g=cmap[ord(ch)];pen=SVGPathPen(gs)
            tp=TransformPen(pen,(size/upm,0,0,-size/upm,x,0));gs[g].draw(tp);d+=pen.getCommands()
            x+=gs[g].width*size/upm+track*size
        out.append(f'<path d="{d}" fill="{col}"/>')
    return ''.join(out),x-track*size
CAP=0.70  # Poppins 대문자 높이 비율(대략)
def lockup(mark_col=NAVY,go=GREEN,pause=NAVY):
    # 마크 높이 295 → 글자 크기는 마크 높이의 0.78배
    mh=MB[3]-MB[1];size=mh*0.80;wd,ww=word([('Go',go),('Pause',pause)],size)
    gap=60;tx=MB[2]+gap;base=MB[1]+mh/2+size*CAP/2
    body=mark(mark_col)+f'<g transform="translate({tx},{base})">{wd}</g>'
    W=tx+ww-MB[0]+20
    return body,(MB[0]-10,MB[1]-10,W+20,mh+20)
import json
open('gopause-mark.svg','w').write(svg(400,300,f'{MB[0]-6} {MB[1]-6} {MB[2]-MB[0]+12} {MB[3]-MB[1]+12}',mark()))
open('gopause-mark-white.svg','w').write(svg(400,300,f'{MB[0]-6} {MB[1]-6} {MB[2]-MB[0]+12} {MB[3]-MB[1]+12}',mark('#FFFFFF')))
# 앱 아이콘: 남색 둥근 사각 위 흰 마크
cx=(MB[0]+MB[2])/2;cy=(MB[1]+MB[3])/2;S=560
tile=f'<rect x="{cx-S/2}" y="{cy-S/2}" width="{S}" height="{S}" rx="{S*0.22}" fill="{NAVY}"/><g transform="translate({cx} {cy}) scale(1.1) translate({-cx} {-cy+4})">{mark("#FFFFFF")}</g>'
open('gopause-icon.svg','w').write(svg(512,512,f'{cx-S/2} {cy-S/2} {S} {S}',tile))
b,vb=lockup();open('gopause-lockup.svg','w').write(svg(int(vb[2]),int(vb[3]),' '.join(map(str,vb)),b))
b,vb=lockup('#FFFFFF',GREEN,'#FFFFFF');open('gopause-lockup-dark.svg','w').write(svg(int(vb[2]),int(vb[3]),' '.join(map(str,vb)),b))
wd,ww=word([('Go',GREEN),('Pause',NAVY)],100)
open('gopause-wordmark.svg','w').write(svg(int(ww),100,f'0 -78 {ww+2} 100',f'<g>{wd}</g>'))
wd,ww=word([('Go',GREEN),('Pause','#FFFFFF')],100)
open('gopause-wordmark-dark.svg','w').write(svg(int(ww),100,f'0 -78 {ww+2} 100',f'<g>{wd}</g>'))
print('ok')
