//go:build windows

// WMA → WAV 변환: 윈도우에 들어 있는 Media Foundation으로 PCM을 꺼내 WAV로 쓴다.
// (윈도우 N 에디션은 「미디어 기능 팩」이 있어야 한다.)
package main

import (
	"errors"
	"fmt"
	"runtime"
	"syscall"
	"unsafe"
)

type guid struct {
	D1 uint32
	D2 uint16
	D3 uint16
	D4 [8]byte
}

var (
	mfplat      = syscall.NewLazyDLL("mfplat.dll")
	mfreadwrite = syscall.NewLazyDLL("mfreadwrite.dll")
	ole32       = syscall.NewLazyDLL("ole32.dll")

	pMFStartup                   = mfplat.NewProc("MFStartup")
	pMFShutdown                  = mfplat.NewProc("MFShutdown")
	pMFCreateMediaType           = mfplat.NewProc("MFCreateMediaType")
	pMFCreateSourceReaderFromURL = mfreadwrite.NewProc("MFCreateSourceReaderFromURL")
	pCoInitializeEx              = ole32.NewProc("CoInitializeEx")
	pCoUninitialize              = ole32.NewProc("CoUninitialize")

	mtMajorType   = guid{0x48eba18e, 0xf8c9, 0x4687, [8]byte{0xbf, 0x11, 0x0a, 0x74, 0xc9, 0xf9, 0x6a, 0x8f}}
	mtSubtype     = guid{0xf7e34c9a, 0x42e8, 0x4714, [8]byte{0xb7, 0x4b, 0xcb, 0x29, 0xd7, 0x2c, 0x35, 0xe5}}
	mediaAudio    = guid{0x73647561, 0x0000, 0x0010, [8]byte{0x80, 0x00, 0x00, 0xaa, 0x00, 0x38, 0x9b, 0x71}}
	audioPCM      = guid{0x00000001, 0x0000, 0x0010, [8]byte{0x80, 0x00, 0x00, 0xaa, 0x00, 0x38, 0x9b, 0x71}}
	mtChannels    = guid{0x37e48bf5, 0x645e, 0x4c5b, [8]byte{0x89, 0xde, 0xad, 0xa9, 0xe2, 0x9b, 0x69, 0x6a}}
	mtSampleRate  = guid{0x5faeeae7, 0x0290, 0x4c31, [8]byte{0x9e, 0x8a, 0xc5, 0x34, 0xf6, 0x8d, 0x9d, 0xba}}
	mtBitsPerSamp = guid{0xf2deb57f, 0x40fa, 0x4764, [8]byte{0xaa, 0x33, 0xed, 0x4f, 0x2d, 0x1f, 0xf6, 0x69}}
)

const (
	mfVersion        = 0x20070
	firstAudioStream = 0xFFFFFFFD
	flagEndOfStream  = 0x2
)

// COM 객체의 n번째 메서드를 부른다.
func comCall(obj uintptr, n int, args ...uintptr) uintptr {
	vtbl := *(*uintptr)(unsafe.Pointer(obj))
	fn := *(*uintptr)(unsafe.Pointer(vtbl + uintptr(n)*unsafe.Sizeof(uintptr(0))))
	r, _, _ := syscall.SyscallN(fn, append([]uintptr{obj}, args...)...)
	return r
}
func release(obj uintptr) {
	if obj != 0 {
		comCall(obj, 2)
	}
}
func failed(hr uintptr) bool { return int32(hr) < 0 }

func convertToWav(src, dst string) (err error) {
	done := make(chan error, 1)
	go func() {
		runtime.LockOSThread()
		defer runtime.UnlockOSThread()
		done <- convertOnThread(src, dst)
	}()
	return <-done
}

func convertOnThread(src, dst string) error {
	if err := mfplat.Load(); err != nil {
		return errors.New(L("이 PC에 Media Foundation이 없습니다(윈도우 N 에디션이면 미디어 기능 팩 설치 필요)", "Media Foundation is not available on this PC (on Windows N editions, install the Media Feature Pack)"))
	}
	pCoInitializeEx.Call(0, 0)
	defer pCoUninitialize.Call()
	if hr, _, _ := pMFStartup.Call(mfVersion, 0); failed(hr) {
		return fmt.Errorf(L("Media Foundation 시작 실패(0x%08x)", "Could not start Media Foundation (0x%08x)"), uint32(hr))
	}
	defer pMFShutdown.Call()

	u, _ := syscall.UTF16PtrFromString(src)
	var reader uintptr
	if hr, _, _ := pMFCreateSourceReaderFromURL.Call(uintptr(unsafe.Pointer(u)), 0, uintptr(unsafe.Pointer(&reader))); failed(hr) || reader == 0 {
		return fmt.Errorf(L("파일을 열지 못했습니다(0x%08x)", "Could not open the file (0x%08x)"), uint32(hr))
	}
	defer release(reader)

	var want uintptr
	if hr, _, _ := pMFCreateMediaType.Call(uintptr(unsafe.Pointer(&want))); failed(hr) {
		return fmt.Errorf(L("형식 준비 실패(0x%08x)", "Could not prepare the format (0x%08x)"), uint32(hr))
	}
	defer release(want)
	comCall(want, 24, uintptr(unsafe.Pointer(&mtMajorType)), uintptr(unsafe.Pointer(&mediaAudio))) // SetGUID
	comCall(want, 24, uintptr(unsafe.Pointer(&mtSubtype)), uintptr(unsafe.Pointer(&audioPCM)))
	if hr := comCall(reader, 7, firstAudioStream, 0, want); failed(hr) { // SetCurrentMediaType
		return fmt.Errorf(L("PCM으로 풀 수 없는 파일입니다(0x%08x)", "This file cannot be decoded to PCM (0x%08x)"), uint32(hr))
	}
	var cur uintptr
	if hr := comCall(reader, 6, firstAudioStream, uintptr(unsafe.Pointer(&cur))); failed(hr) || cur == 0 { // GetCurrentMediaType
		return fmt.Errorf(L("형식 확인 실패(0x%08x)", "Could not read the format (0x%08x)"), uint32(hr))
	}
	var ch, rate, bits uint32
	comCall(cur, 7, uintptr(unsafe.Pointer(&mtChannels)), uintptr(unsafe.Pointer(&ch))) // GetUINT32
	comCall(cur, 7, uintptr(unsafe.Pointer(&mtSampleRate)), uintptr(unsafe.Pointer(&rate)))
	comCall(cur, 7, uintptr(unsafe.Pointer(&mtBitsPerSamp)), uintptr(unsafe.Pointer(&bits)))
	release(cur)
	if ch == 0 || rate == 0 || bits == 0 {
		return errors.New(L("오디오 형식을 알 수 없습니다", "Unknown audio format"))
	}

	w, err := newWavWriter(dst, int(ch), int(rate), int(bits))
	if err != nil {
		return err
	}
	ok := false
	defer func() {
		if !ok {
			w.abort()
		}
	}()
	for {
		var idx, flags uint32
		var ts int64
		var sample uintptr
		hr := comCall(reader, 9, firstAudioStream, 0, uintptr(unsafe.Pointer(&idx)), uintptr(unsafe.Pointer(&flags)), uintptr(unsafe.Pointer(&ts)), uintptr(unsafe.Pointer(&sample))) // ReadSample
		if failed(hr) {
			return fmt.Errorf(L("읽는 중 오류(0x%08x)", "Read error (0x%08x)"), uint32(hr))
		}
		if sample != 0 {
			var buf uintptr
			if hr := comCall(sample, 41, uintptr(unsafe.Pointer(&buf))); !failed(hr) && buf != 0 { // ConvertToContiguousBuffer
				var p uintptr
				var max, n uint32
				if hr := comCall(buf, 3, uintptr(unsafe.Pointer(&p)), uintptr(unsafe.Pointer(&max)), uintptr(unsafe.Pointer(&n))); !failed(hr) { // Lock
					if n > 0 {
						err = w.write(unsafe.Slice((*byte)(unsafe.Pointer(p)), n))
					}
					comCall(buf, 4) // Unlock
				}
				release(buf)
			}
			release(sample)
			if err != nil {
				return err
			}
		}
		if flags&flagEndOfStream != 0 {
			break
		}
	}
	if err := w.close(); err != nil {
		return err
	}
	ok = true
	return nil
}
