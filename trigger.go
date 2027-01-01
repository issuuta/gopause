// 트리거(멘트 알아듣기)에 쓰는 모델과 실행기, 큐시트에 쓰는 글꼴을 화면에 건넨다. 압축한 채로 넣어 두고 압축한 채로 보낸다(브라우저가 푼다).
package main

import (
	"io/fs"
	"net/http"
	"path"
	"strings"
)

var triggerType = map[string]string{".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".wasm": "application/wasm", ".txt": "text/plain; charset=utf-8", ".onnx": "application/octet-stream", ".ttf": "font/ttf"}

func triggerFiles(app fs.FS) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		name := strings.TrimPrefix(path.Clean(r.URL.Path), "/")
		ct := triggerType[path.Ext(name)]
		if ct == "" {
			http.NotFound(w, r)
			return
		}
		b, err := fs.ReadFile(app, name)
		if err != nil {
			if b, err = fs.ReadFile(app, name+".gz"); err != nil {
				http.NotFound(w, r)
				return
			}
			w.Header().Set("Content-Encoding", "gzip")
		}
		w.Header().Set("Content-Type", ct) // 윈도우 설정에 따라 .js 종류가 바뀌는 일을 막는다
		w.Write(b)
	})
}
