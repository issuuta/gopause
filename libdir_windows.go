//go:build windows

package main

import (
	"os"
	"path/filepath"

	"golang.org/x/sys/windows"
)

// 곡 라이브러리 폴더: 음악\GoPause\라이브러리 (예전 음악\winqlab 이 있으면 그대로 사용) (음악 폴더가 OneDrive 등으로 옮겨져 있어도 그 위치를 따른다)
func libDir() string {
	music, err := windows.KnownFolderPath(windows.FOLDERID_Music, 0)
	if err != nil || music == "" {
		music = filepath.Join(os.Getenv("USERPROFILE"), "Music")
	}
	d := pick(keepOld(music, "winqlab", "GoPause"), "라이브러리", "Library")
	os.MkdirAll(d, 0o755)
	return d
}
