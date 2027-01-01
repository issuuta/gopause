// 큐시트: 화면이 만든 PDF를 다운로드 폴더에 저장하고, 방금 저장한 파일이나 그 폴더를 연다.
package main

import (
	"bytes"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"sync"
)

func sheetRoutes(mux *http.ServeMux, guard func(http.HandlerFunc) http.HandlerFunc, writeJSON func(http.ResponseWriter, interface{}), dir func() string, open func(string)) {
	var mu sync.Mutex
	last := "" // 이번에 켠 뒤 마지막으로 저장한 큐시트. 이 파일과 그 폴더만 열 수 있다.
	mux.HandleFunc("/api/sheet/save", guard(func(w http.ResponseWriter, r *http.Request) {
		b, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 50<<20))
		if err != nil || !bytes.HasPrefix(b, []byte("%PDF-")) {
			http.Error(w, "bad pdf", 400)
			return
		}
		name := cleanName(r.URL.Query().Get("name"))
		name = strings.TrimSpace(strings.TrimSuffix(name, filepath.Ext(name)))
		if rs := []rune(name); len(rs) > 100 {
			name = strings.TrimSpace(string(rs[:100]))
		}
		d := dir()
		os.MkdirAll(d, 0o755)
		p := filepath.Join(d, freeName(d, name+".pdf"))
		if err := os.WriteFile(p, b, 0o644); err != nil {
			http.Error(w, err.Error(), 500)
			return
		}
		mu.Lock()
		last = p
		mu.Unlock()
		writeJSON(w, map[string]string{"name": filepath.Base(p), "dir": d})
	}))
	mux.HandleFunc("/api/sheet/open", guard(func(w http.ResponseWriter, r *http.Request) {
		mu.Lock()
		p := last
		mu.Unlock()
		if p == "" {
			http.Error(w, "no file", 404)
			return
		}
		if r.URL.Query().Get("what") == "folder" {
			p = filepath.Dir(p)
		}
		if _, err := os.Stat(p); err != nil {
			http.Error(w, "gone", 404)
			return
		}
		open(p)
		writeJSON(w, map[string]bool{"ok": true})
	}))
}
