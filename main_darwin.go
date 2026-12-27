//go:build darwin

// GoPause 맥용: 곡 폴더를 다루는 서버만 연다. 창은 mac/app/main.js(Electron)가 띄우고, 이 서버를 켜고 끈다.
package main

import (
	"embed"
	"fmt"
	"io"
	"io/fs"
	"net"
	"net/http"
	"os"
	"os/exec"
	"regexp"
)

//go:embed app
var appFS embed.FS

// 빌드할 때 VERSION 파일의 값으로 채워진다.
var version = "dev"

var verRe = regexp.MustCompile(`^\d{1,4}\.\d{1,4}\.\d{1,4}$`)

// 폴더 열기와 받는 페이지 열기만 맥 방식으로 처리하고, 나머지는 윈도우용과 같은 서버(libserver.go)를 쓴다.
func macMux(app fs.FS, dir string, open func(string)) http.Handler {
	next := newMux(app, dir)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/api/lib/open" && r.URL.Path != "/api/update/open" {
			next.ServeHTTP(w, r)
			return
		}
		if r.Host != addr || r.Method != http.MethodPost || r.Header.Get("X-GoPause") != "1" {
			http.Error(w, "forbidden", http.StatusForbidden)
			return
		}
		if r.URL.Path == "/api/lib/open" {
			open(dir)
		} else if v := r.URL.Query().Get("v"); verRe.MatchString(v) {
			open("https://github.com/issuuta/gopause/releases/tag/v" + v)
		} else {
			open(releasePage)
		}
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		io.WriteString(w, `{"ok":true}`)
	})
}

func main() {
	if len(os.Args) > 1 && os.Args[1] == "--version" {
		fmt.Println(version)
		return
	}
	ln, err := net.Listen("tcp", addr)
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(3)
	}
	sub, _ := fs.Sub(appFS, "app")
	go http.Serve(ln, macMux(sub, libDir(), func(t string) { exec.Command("/usr/bin/open", t).Run() }))
	io.Copy(io.Discard, os.Stdin) // 앱이 끝나거나 멈추면 입력이 닫혀 서버도 함께 끝난다
}
