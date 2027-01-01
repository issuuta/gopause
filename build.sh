#!/bin/bash
# GoPause 빌드: VERSION 파일의 번호 하나가 exe 파일 정보, 창 제목, 화면 상태줄에 모두 들어간다.
set -e
cd "$(dirname "$0")"
export PATH=$PATH:/usr/local/go/bin
V=$(cat VERSION)
sed -i -E "s/GoPause [0-9.]+ 웹/GoPause $V 웹/g" web-source.html
python3 - "$V" <<'PY'
import sys
v=sys.argv[1]
s=open('web-source.html').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:50],s.count(a)); s=s.replace(a,b)
i=s.index('<link rel="preconnect"'); j=s.index('<style>'); s=s[:i]+s[j:]
ff=''.join("@font-face{font-family:\"Barlow Semi Condensed\";font-weight:%d;font-style:normal;font-display:swap;src:url(fonts/barlow-semi-condensed-latin-%d-normal.woff2) format(\"woff2\")}\n"%(w,w) for w in (500,600,700))
rep('<style>\n','<style>\n'+ff)
rep('--ui:"Gothic A1","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;','--ui:"Malgun Gothic","맑은 고딕","Segoe UI",system-ui,sans-serif;')
rep('--fig:"Barlow Semi Condensed","Gothic A1",system-ui,sans-serif;','--fig:"Barlow Semi Condensed","Segoe UI","Malgun Gothic",sans-serif;')
rep("'이 브라우저에 저장됨'","'이 PC에 저장됨'")
import re
assert len(re.findall(r'GoPause [0-9.]+ 웹',s))==2
s=re.sub(r'GoPause [0-9.]+ 웹','GoPause '+v,s)
assert 'googleapis' not in s
open('app/index.html','w').write(s)
c=v.replace('.',',')+',0'
open('gopause.rc','w').write('''1 ICON "gopause.ico"
1 VERSIONINFO
FILEVERSION %s
PRODUCTVERSION %s
BEGIN
  BLOCK "StringFileInfo"
  BEGIN
    BLOCK "040904B0"
    BEGIN
      VALUE "FileDescription", "GoPause"
      VALUE "ProductName", "GoPause"
      VALUE "InternalName", "GoPause"
      VALUE "OriginalFilename", "GoPause.exe"
      VALUE "LegalCopyright", "(c) 2026 issuuta"
      VALUE "FileVersion", "%s"
      VALUE "ProductVersion", "%s"
    END
  END
  BLOCK "VarFileInfo"
  BEGIN
    VALUE "Translation", 0x0409, 1200
  END
END
'''%(c,c,v,v))
PY
# 출력 장치 이름을 읽으려고 잠깐 요청하는 마이크 권한을 묻지 않고 허용(녹음은 하지 않음)
W=dep/go-webview2/webview.go
grep -q 'PermissionKindMicrophone, edge.CoreWebView2PermissionStateAllow' "$W" || \
  sed -i 's/\(\tchromium.SetPermission(edge.CoreWebView2PermissionKindClipboardRead, edge.CoreWebView2PermissionStateAllow)\)/\1\n\tchromium.SetPermission(edge.CoreWebView2PermissionKindMicrophone, edge.CoreWebView2PermissionStateAllow)/' "$W"
grep -q 'PermissionKindMicrophone, edge.CoreWebView2PermissionStateAllow' "$W"
mkdir -p app/loud; cp loud/*.js app/loud/   # 음량 맞춤
cp sheet/*.js app/sheet/   # 큐시트: 직접 쓴 코드. 글꼴(.ttf.gz)은 get-sheet-fonts.sh 가 받아 둔다
[ -f app/sheet/Pretendard-Regular.ttf.gz ] || ./get-sheet-fonts.sh
cp trigger/*.js app/trigger/   # 트리거: 직접 쓴 코드 + get-trigger.sh 가 받아 둔 모델과 실행기(.gz)
[ -f app/trigger/encoder.int8.onnx.gz ] || ./get-trigger.sh
llvm-rc /FO gopause.res gopause.rc
llvm-cvtres /machine:x64 /out:rsrc_windows_amd64.syso gopause.res
GOPROXY=off GONOSUMDB='*' GOFLAGS=-mod=mod GOOS=windows GOARCH=amd64 CGO_ENABLED=0 \
  go build -trimpath -ldflags "-H windowsgui -s -w -X main.version=$V" -o "GoPause_v$V.exe" .
echo "built GoPause_v$V.exe"
