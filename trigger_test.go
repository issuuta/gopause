package main

import (
	"compress/gzip"
	"io"
	"net/http"
	"net/http/httptest"
	"testing"
	"testing/fstest"
)

func TestTriggerFiles(t *testing.T) {
	sub := fstest.MapFS{"trigger/worker.js": {Data: []byte("let a")}, "trigger/tokens.txt.gz": {Data: gz("<blk> 0")}, "index.html": {Data: []byte("x")}, "trigger/secret.bin": {Data: []byte("x")}}
	h := newMux(sub, t.TempDir())
	get := func(p, host string) *httptest.ResponseRecorder {
		r := httptest.NewRequest("GET", "http://"+host+p, nil)
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		return w
	}
	if w := get("/trigger/worker.js", addr); w.Code != 200 || w.Header().Get("Content-Type") != "text/javascript; charset=utf-8" || w.Header().Get("Content-Encoding") != "" {
		t.Fatal(w.Code, w.Header())
	}
	w := get("/trigger/tokens.txt", addr)
	if w.Code != 200 || w.Header().Get("Content-Encoding") != "gzip" {
		t.Fatal(w.Code, w.Header())
	}
	z, _ := gzip.NewReader(w.Body)
	if b, _ := io.ReadAll(z); string(b) != "<blk> 0" {
		t.Fatal(string(b))
	}
	for _, p := range []string{"/trigger/none.js", "/trigger/secret.bin", "/trigger/../index.html"} {
		if w := get(p, addr); w.Code == http.StatusOK {
			t.Fatal(p, w.Code)
		}
	}
	if w := get("/trigger/worker.js", "evil.example"); w.Code != http.StatusForbidden {
		t.Fatal(w.Code)
	}
}

func gz(s string) []byte {
	r, w := io.Pipe()
	go func() { z := gzip.NewWriter(w); io.WriteString(z, s); z.Close(); w.Close() }()
	b, _ := io.ReadAll(r)
	return b
}
