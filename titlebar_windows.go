//go:build windows

package main

import (
	"syscall"
	"unsafe"
)

// 창 제목줄을 앱 테마에 맞춰 어둡게.
// Windows 10(1809 이후)·11: 다크 모드 제목줄(DWMWA_USE_IMMERSIVE_DARK_MODE, 구버전 번호 19도 시도)
// Windows 11: 제목줄 바탕·글자·테두리 색까지 지정(지원하지 않는 버전에서는 조용히 무시됨)
func darkTitleBar(hwnd uintptr) {
	if hwnd == 0 {
		return
	}
	dwm := syscall.NewLazyDLL("dwmapi.dll")
	set := dwm.NewProc("DwmSetWindowAttribute")
	if set.Find() != nil {
		return
	}
	attr := func(a uintptr, v uint32) uintptr {
		r, _, _ := set.Call(hwnd, a, uintptr(unsafe.Pointer(&v)), 4)
		return r
	}
	if attr(20, 1) != 0 {
		attr(19, 1)
	}
	attr(35, 0x001B1815) // 제목줄 바탕 #15181b (COLORREF = 0x00BBGGRR)
	attr(36, 0x00E4DED7) // 제목 글자 #d7dee4
	attr(34, 0x00322C26) // 창 테두리 #262c32
	// 이미 그려진 창 틀을 새 색으로 다시 그림
	syscall.NewLazyDLL("user32.dll").NewProc("SetWindowPos").Call(hwnd, 0, 0, 0, 0, 0, 0x0001|0x0002|0x0004|0x0010|0x0020)
}
