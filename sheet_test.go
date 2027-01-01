package main

import (
	"io/fs"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"testing/fstest"
)

func TestSheetSave(t *testing.T) {
	d := t.TempDir()
	mux := http.NewServeMux()
	opened := []string{}
	guard := func(h http.HandlerFunc) http.HandlerFunc { return h }
	js := func(w http.ResponseWriter, v interface{}) {}
	sheetRoutes(mux, guard, js, func() string { return d }, func(p string) { opened = append(opened, p) })
	do := func(u, body string) int {
		w := httptest.NewRecorder()
		mux.ServeHTTP(w, httptest.NewRequest("POST", u, strings.NewReader(body)))
		return w.Code
	}
	if c := do("/api/sheet/open?what=file", ""); c != 404 {
		t.Fatal("저장 전에 열림", c)
	}
	if c := do("/api/sheet/save?name=a.pdf", "MZ..."); c != 400 {
		t.Fatal("PDF가 아닌 것을 받음", c)
	}
	for i := 0; i < 2; i++ {
		if c := do("/api/sheet/save?name=..%2F..%2F%EB%B4%84%3A%20%EC%9D%8C%EC%95%85%ED%9A%8C.exe", "%PDF-1.7 x"); c != 200 {
			t.Fatal(c)
		}
	}
	for _, n := range []string{"봄 음악회.pdf", "봄 음악회 (2).pdf"} {
		if _, err := os.Stat(filepath.Join(d, n)); err != nil {
			t.Fatal(err)
		}
	}
	do("/api/sheet/open?what=file", "")
	do("/api/sheet/open?what=folder", "")
	if len(opened) != 2 || filepath.Base(opened[0]) != "봄 음악회 (2).pdf" || opened[1] != d {
		t.Fatal(opened)
	}
}

func TestSheetGuard(t *testing.T) {
	var app fs.FS = fstest.MapFS{"sheet/x.ttf.gz": {Data: []byte("z")}}
	h := newMux(app, t.TempDir())
	r := httptest.NewRequest("POST", "http://"+addr+"/api/sheet/save?name=a", strings.NewReader("%PDF-"))
	w := httptest.NewRecorder()
	h.ServeHTTP(w, r)
	if w.Code != 403 {
		t.Fatal("표시 없는 요청을 받음", w.Code)
	}
	w = httptest.NewRecorder()
	h.ServeHTTP(w, httptest.NewRequest("GET", "http://"+addr+"/sheet/x.ttf", nil))
	if w.Code != 200 || w.Header().Get("Content-Encoding") != "gzip" {
		t.Fatal(w.Code, w.Header())
	}
}
