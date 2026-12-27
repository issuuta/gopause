#!/usr/bin/env bash
# 맥에서: 임시 서명(개발자 계정 없음)을 하고 dmg를 만든다. 필요: pip install dmgbuild
set -euo pipefail
cd "$(dirname "$0")/.."
V=$(cat VERSION); A=out/GoPause.app
xattr -cr "$A"
for b in gopause-server wma2wav; do codesign --force -s - "$A/Contents/Resources/bin/$b"; done
codesign --force --deep -s - "$A"
codesign --verify --deep --strict "$A"
sed "s/{VER}/$V/g" mac/읽어주세요_README.txt > out/읽어주세요_README.txt
rm -f "out/GoPause-MAC-v$V.dmg"
python3 -m dmgbuild -s mac/dmg.py -D app="$A" -D readme=out/읽어주세요_README.txt "GoPause $V" "out/GoPause-MAC-v$V.dmg"
ls -la out/*.dmg; shasum -a 256 out/*.dmg
