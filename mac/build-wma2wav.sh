#!/usr/bin/env bash
# wma2wav: ffmpeg 최소판(WMA 읽기 → WAV 쓰기만). 리눅스에서 zig로 맥 두 종류를 만들고 하나로 합친다.
# 쓰는 법: build-wma2wav.sh <ffmpeg 소스 폴더> <만들 파일>   (필요: pip install ziglang, llvm)
set -euo pipefail
SRC=$(cd "$1" && pwd); OUT=$2; LL=${LLVM_BIN:-$(ls -d /usr/lib/llvm*/bin | tail -1)}
W=$(mktemp -d)
CONF=(--disable-everything --disable-autodetect --disable-doc --disable-network --disable-debug --disable-asm
 --disable-ffplay --disable-ffprobe --disable-avdevice --disable-swscale --enable-small
 --enable-protocol=file --enable-demuxer=asf --enable-decoder=wmav1,wmav2,wmapro,wmalossless,wmavoice
 --enable-encoder=pcm_s16le --enable-muxer=wav --enable-filter=aresample,aformat,anull
 --enable-cross-compile --target-os=darwin --pkg-config=false)
one(){ a=$1; mkdir "$W/$a"; cd "$W/$a"
  cat > cc <<C
#!/bin/bash
A=(); for x in "\$@"; do [ "\$x" = "-Wl,-dynamic,-search_paths_first" ] || A+=("\$x"); done
exec python3 -m ziglang cc -target $a-macos.11.0 "\${A[@]}"
C
  printf '#!/bin/sh\nexec python3 -m ziglang ar "$@"\n' > ar; printf '#!/bin/sh\nexec python3 -m ziglang ranlib "$@"\n' > ranlib; chmod +x cc ar ranlib
  "$SRC/configure" "${CONF[@]}" --arch=$a --cc="$PWD/cc" --ar="$PWD/ar" --ranlib="$PWD/ranlib" --nm="$LL/llvm-nm" --extra-ldflags=-s > conf.log 2>&1 || { tail -n 20 conf.log; return 1; }
  make -j4 ffmpeg_g > make.log 2>&1 || { tail -n 30 make.log; return 1; }; }
one aarch64 & p=$!; one x86_64 & q=$!; wait $p; wait $q
"$LL/llvm-lipo" -create "$W/aarch64/ffmpeg_g" "$W/x86_64/ffmpeg_g" -output "$OUT"; ls -la "$W"/*/ffmpeg_g "$OUT"; echo "$W"
