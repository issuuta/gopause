package main

import (
	"os"
	"path/filepath"
)

// PC 프로그램 쪽 문구 언어: 윈도우 표시 언어가 한국어면 한국어, 아니면 영어(lang_windows.go 에서 정함)
var uiKo = true

func L(ko, en string) string {
	if uiKo {
		return ko
	}
	return en
}

// 폴더·파일 이름: 예전에 만든 한국어 이름이 이미 있으면 그대로 쓰고, 없으면 표시 언어에 맞는 이름
func pick(parent, ko, en string) string {
	if _, err := os.Stat(filepath.Join(parent, ko)); err == nil {
		return filepath.Join(parent, ko)
	}
	return filepath.Join(parent, L(ko, en))
}

// 이름을 WinQLab → GoPause 로 바꾸기 전에 만든 폴더가 있으면 그 폴더를 계속 쓴다(곡·이벤트·설정 유지)
func keepOld(parent, old, now string) string {
	if fi, err := os.Stat(filepath.Join(parent, old)); err == nil && fi.IsDir() {
		return filepath.Join(parent, old)
	}
	return filepath.Join(parent, now)
}
