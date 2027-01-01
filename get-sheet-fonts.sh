#!/usr/bin/env bash
# 큐시트 PDF에 넣는 글꼴을 받아 app/sheet/ 에 압축해 둔다. 받은 파일이 시험한 것과 같은지 확인한다. (한자 글꼴을 줄이려면 python3 fonttools 가 필요하다)
#  - 한글: npm pretendard 1.3.9 (SIL OFL 1.1)
#  - 한자: npm @expo-google-fonts/noto-sans-{jp,kr,sc} 0.4.4 (SIL OFL 1.1) 에서 자주 쓰는 한자만 합친 것
set -euo pipefail
cd "$(dirname "$0")"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir -p app/sheet "$T"/{p,jp,kr,sc}
curl -fsSL https://registry.npmjs.org/pretendard/-/pretendard-1.3.9.tgz | tar xz -C "$T/p"
for l in jp kr sc; do curl -fsSL https://registry.npmjs.org/@expo-google-fonts/noto-sans-$l/-/noto-sans-$l-0.4.4.tgz | tar xz -C "$T/$l"; done
cp "$T"/p/package/dist/public/static/alternative/Pretendard-{Regular,Bold}.ttf "$T"/{jp,kr,sc}/package/400Regular/NotoSans*_400Regular.ttf "$T"/
(cd "$T" && sha256sum -c -) < sheet/SHA256SUMS
python3 sheet/hanja-font.py "$T"/NotoSans{JP,KR,SC}_400Regular.ttf "$T/NotoSansCJK-Hanja.ttf"
for f in Pretendard-Regular Pretendard-Bold NotoSansCJK-Hanja; do gzip -9 -n -c "$T/$f.ttf" > "app/sheet/$f.ttf.gz"; done
ls -la app/sheet
