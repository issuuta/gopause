//go:build windows

package main

import "syscall"

func init() {
	r, _, _ := syscall.NewLazyDLL("kernel32.dll").NewProc("GetUserDefaultUILanguage").Call()
	uiKo = r&0x3ff == 0x12 // LANG_KOREAN
}
