#!/usr/bin/env bash
# 맥 앱 묶음 만들기(리눅스): 화면 + Go 서버 + Electron(애플 실리콘·인텔) → out/GoPause.app (서명 전, 유니버설)
# 서명과 dmg 만들기는 맥에서 mac/finish.sh 가 한다. 필요: Go 1.24+, Node, Python 3, llvm, unzip
set -euo pipefail
cd "$(dirname "$0")/.."
V=$(cat VERSION); E=${ELECTRON:-$(cat mac/ELECTRON)}; LIPO=${LIPO:-$(ls /usr/lib/llvm*/bin/llvm-lipo | tail -1)}
./get-deps.sh
python3 mac/make-page.py "$V"
mkdir -p app/loud; cp loud/*.js app/loud/   # 음량 맞춤
cp sheet/*.js app/sheet/; [ -f app/sheet/Pretendard-Regular.ttf.gz ] || ./get-sheet-fonts.sh   # 큐시트
cp trigger/*.js app/trigger/; [ -f app/trigger/encoder.int8.onnx.gz ] || ./get-trigger.sh   # 트리거
W=$PWD/out; rm -rf "$W"; mkdir -p "$W/bin"
for a in arm64 amd64; do
  GOPROXY=off GONOSUMDB='*' GOFLAGS=-mod=mod GOOS=darwin GOARCH=$a CGO_ENABLED=0 go build -trimpath -buildvcs=false -ldflags "-s -w -X main.version=$V" -o "$W/srv-$a" .
done
"$LIPO" -create "$W/srv-arm64" "$W/srv-amd64" -output "$W/bin/gopause-server"; cp mac/bin/wma2wav "$W/bin/"; chmod +x "$W"/bin/*; rm "$W"/srv-*
cp -r mac/app "$W/src"; python3 - "$W/src/package.json" "$V" <<'PY'
import json,sys; p,v=sys.argv[1:]; d=json.load(open(p)); d['version']=v; json.dump(d,open(p,'w'),indent=2)
PY
npm i --prefix "$W/tool" --no-audit --no-fund --silent @electron/packager@18 @electron/fuses@1
cat > "$W/tool/run.mjs" <<'JS'
import { packager } from '@electron/packager';
import { flipFuses, FuseVersion, FuseV1Options as F } from '@electron/fuses';
const [W, V, E] = process.argv.slice(2);
for (const arch of ['arm64', 'x64']) {
  const [dir] = await packager({ dir: `${W}/src`, out: `${W}/pk`, name: 'GoPause', platform: 'darwin', arch, electronVersion: E, appVersion: V, buildVersion: V,
    appBundleId: 'io.github.issuuta.gopause', helperBundleId: 'io.github.issuuta.gopause.helper', appCategoryType: 'public.app-category.music', appCopyright: '© 2026 issuuta',
    icon: `${W}/../mac/icon/gopause.icns`, extendInfo: { NSMicrophoneUsageDescription: '오토큐나 트리거가 멘트를 들을 때만 마이크를 씁니다. 소리는 이 맥 안에서만 쓰고 저장하지 않습니다. / Used only to listen for Auto Go and trigger lines, on this Mac.' }, extraResource: [`${W}/bin`], prune: false, asar: true, overwrite: true, quiet: true });
  await flipFuses(`${dir}/GoPause.app`, { version: FuseVersion.V1, strictlyRequireAllFuses: false, [F.RunAsNode]: false, [F.EnableNodeOptionsEnvironmentVariable]: false, [F.EnableNodeCliInspectArguments]: false });
}
JS
node "$W/tool/run.mjs" "$W" "$V" "$E"
python3 mac/merge.py "$W/pk/GoPause-darwin-arm64" "$W/pk/GoPause-darwin-x64" "$W/GoPause.app" "$LIPO"
rm -rf "$W/pk" "$W/tool" "$W/src"; du -sh "$W/GoPause.app"
