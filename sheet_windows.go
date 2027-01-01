//go:build windows

package main

import (
	"os"
	"path/filepath"

	"golang.org/x/sys/windows"
)

// 다운로드 폴더(다른 드라이브로 옮겨 두었어도 그 위치)
func downloadDir() string {
	if d, err := windows.KnownFolderPath(windows.FOLDERID_Downloads, 0); err == nil && d != "" {
		return d
	}
	return filepath.Join(os.Getenv("USERPROFILE"), "Downloads")
}

// 윈도우에서 두 번 누른 것처럼 기본 프로그램으로 연다
func openPath(p string) {
	v, _ := windows.UTF16PtrFromString("open")
	f, err := windows.UTF16PtrFromString(p)
	if err == nil {
		windows.ShellExecute(0, v, f, nil, nil, windows.SW_SHOWNORMAL)
	}
}
