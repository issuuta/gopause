//go:build darwin

package main

import (
	"errors"
	"os"
	"os/exec"
	"path/filepath"
)

// 맥에는 WMA를 읽는 기능이 없어, 앱에 함께 넣은 wma2wav(ffmpeg 최소판)로 바꾼다.
func convertToWav(src, dst string) error {
	self, err := os.Executable()
	if err != nil {
		return err
	}
	part := dst + ".part"
	c := exec.Command(filepath.Join(filepath.Dir(self), "wma2wav"), "-nostdin", "-loglevel", "error", "-y", "-i", src, "-vn", "-map", "0:a:0", "-c:a", "pcm_s16le", "-f", "wav", part)
	if err := c.Run(); err != nil {
		os.Remove(part)
		return errors.New(L("이 WMA 파일은 풀 수 없습니다(복사 방지가 걸렸거나 손상된 파일일 수 있습니다)", "This WMA file cannot be decoded (it may be copy-protected or damaged)"))
	}
	return os.Rename(part, dst)
}
