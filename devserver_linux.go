//go:build linux

// 리눅스에서 서버 기능만 시험하는 용도(창 없이 주소만 연다).
package main

import (
	"embed"
	"io/fs"
	"net/http"
	"os"
)

//go:embed app
var appFS embed.FS

func main() {
	d := os.Getenv("GOPAUSE_LIB")
	os.MkdirAll(d, 0o755)
	sub, _ := fs.Sub(appFS, "app")
	http.ListenAndServe(addr, newMux(sub, d))
}
