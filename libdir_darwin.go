//go:build darwin

package main

import (
	"os"
	"path/filepath"
)

// 맥 표시 언어는 창을 띄우는 쪽(Electron)이 알려 준다.
func init() { uiKo = os.Getenv("GOPAUSE_LANG") == "ko" }

// 곡 라이브러리 폴더: 음악(Music)/GoPause/라이브러리
func libDir() string {
	home, _ := os.UserHomeDir()
	d := pick(filepath.Join(home, "Music", "GoPause"), "라이브러리", "Library")
	os.MkdirAll(d, 0o755)
	return d
}
