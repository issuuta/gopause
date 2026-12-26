#!/usr/bin/env bash
# 오프라인 빌드용 Go 의존성을 dep/ 에 받는다 (빌드 때 쓰던 커밋 그대로)
set -e
cd "$(dirname "$0")"
get(){ [ -d "dep/$1" ] && return; git clone -q "$2" "dep/$1"; git -C "dep/$1" checkout -q "$3"; echo "dep/$1 @ $3"; }
get go-webview2  https://github.com/jchv/go-webview2  56598839c808a2340edee99204db479f410e9bf4
get go-winloader https://github.com/jchv/go-winloader c1995be93bd1362cba4d3d0ba6bfe0efdd0bcaf8
get sys          https://github.com/golang/sys        863b3c4ac4975ff758815fa8d01acb6771f37177   # v0.30.0
