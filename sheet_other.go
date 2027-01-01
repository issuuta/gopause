//go:build !windows

package main

import (
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
)

func downloadDir() string {
	if d := os.Getenv("GOPAUSE_DL"); d != "" { // 시험할 때 쓰는 폴더
		return d
	}
	home, _ := os.UserHomeDir()
	return filepath.Join(home, "Downloads")
}

func openPath(p string) {
	if runtime.GOOS == "darwin" {
		exec.Command("open", p).Start()
	}
}
