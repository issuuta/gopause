//go:build !windows && !darwin

package main

import (
	"errors"
	"os/exec"
)

// 윈도우가 아닌 곳(개발용 시험 서버)에서는 ffmpeg가 있으면 그것으로 바꾼다.
func convertToWav(src, dst string) error {
	if _, err := exec.LookPath("ffmpeg"); err != nil {
		return errors.New("WMA 변환은 윈도우에서만 됩니다")
	}
	return exec.Command("ffmpeg", "-loglevel", "error", "-y", "-i", src, "-c:a", "pcm_s16le", "-f", "wav", dst).Run()
}
