//go:build darwin

package main

import (
	"net/http/httptest"
	"testing"
	"testing/fstest"
)

func TestMacOpen(t *testing.T) {
	for _, c := range []struct {
		host, path, method, hdr string
		code                    int
		opened                  string
	}{
		{addr, "/api/lib/open", "POST", "1", 200, "DIR"},
		{addr, "/api/lib/open", "POST", "", 403, ""},
		{addr, "/api/lib/open", "GET", "1", 403, ""},
		{"evil.example", "/api/update/open", "POST", "1", 403, ""},
		{addr, "/api/update/open", "POST", "1", 200, releasePage},
		{addr, "/api/update/open?v=1.24.0", "POST", "1", 200, "https://github.com/issuuta/gopause/releases/tag/v1.24.0"},
		{addr, "/api/update/open?v=../../x", "POST", "1", 200, releasePage},
		{"evil.example", "/", "GET", "", 403, ""},
	} {
		got := ""
		h := macMux(fstest.MapFS{}, "DIR", func(s string) { got = s })
		r := httptest.NewRequest(c.method, "http://x"+c.path, nil)
		r.Host = c.host
		if c.hdr != "" {
			r.Header.Set("X-GoPause", c.hdr)
		}
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		if w.Code != c.code || got != c.opened {
			t.Errorf("%+v: code %d opened %q", c, w.Code, got)
		}
	}
}
