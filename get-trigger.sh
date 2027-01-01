#!/usr/bin/env bash
# 트리거(멘트 알아듣기)에 쓰는 모델과 실행기를 받아 app/trigger/ 에 압축해 둔다. 받은 파일이 시험한 것과 같은지 확인한다.
#  - 모델: huggingface.co/kairess/ko-kws-zipformer-tiny (Apache-2.0)
#  - 실행기: npm onnxruntime-web 1.31.1 (MIT)
set -euo pipefail
cd "$(dirname "$0")"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; O=app/trigger; mkdir -p "$O"
H=https://huggingface.co/kairess/ko-kws-zipformer-tiny/resolve/main
for f in encoder.int8.onnx decoder.int8.onnx joiner.int8.onnx tokens.txt; do curl -fsSL -o "$T/$f" "$H/$f"; done
curl -fsSL https://registry.npmjs.org/onnxruntime-web/-/onnxruntime-web-1.31.1.tgz | tar xz -C "$T" package/dist/ort.wasm.min.js package/dist/ort-wasm-simd-threaded.mjs package/dist/ort-wasm-simd-threaded.wasm
mv "$T"/package/dist/* "$T"/; rm -r "$T/package"
(cd "$T" && sha256sum -c -) < trigger/SHA256SUMS
for f in "$T"/*; do gzip -9 -n -c "$f" > "$O/$(basename "$f").gz"; done
ls -la "$O"
