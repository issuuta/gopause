#!/usr/bin/env bash
# 리눅스에서: 임시 서명(개발자 계정 없음)을 하고 시험용 ZIP을 만든다. 맥이 없을 때 쓴다. 필요: rcodesign(cargo install apple-codesign), zip
set -euo pipefail
cd "$(dirname "$0")/.."
V=$(cat VERSION); A=out/GoPause.app; R=${RCODESIGN:-rcodesign}
for b in gopause-server wma2wav; do "$R" sign "$A/Contents/Resources/bin/$b"; done
"$R" sign "$A"
sed "s/{VER}/$V/g; s/^1\. GoPause를 옆의 Applications(응용 프로그램) 폴더로/1. 압축을 풀고 GoPause를 응용 프로그램(Applications) 폴더로/" mac/읽어주세요_README.txt > out/읽어주세요_README.txt
rm -f "out/GoPause-MAC-v$V-beta.zip"; (cd out && zip -qry -9 "GoPause-MAC-v$V-beta.zip" GoPause.app 읽어주세요_README.txt)
ls -la out/*.zip
