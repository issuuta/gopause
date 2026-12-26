package main

import (
	"encoding/binary"
	"os"
)

// PCM WAV 파일을 순서대로 쓰고, 끝날 때 머리 정보의 크기 칸을 채운다.
type wavWriter struct {
	f     *os.File
	path  string
	bytes uint32
}

func newWavWriter(path string, ch, rate, bits int) (*wavWriter, error) {
	f, err := os.Create(path + ".part")
	if err != nil {
		return nil, err
	}
	align := ch * bits / 8
	h := make([]byte, 44)
	copy(h[0:], "RIFF")
	copy(h[8:], "WAVEfmt ")
	binary.LittleEndian.PutUint32(h[16:], 16)
	binary.LittleEndian.PutUint16(h[20:], 1)
	binary.LittleEndian.PutUint16(h[22:], uint16(ch))
	binary.LittleEndian.PutUint32(h[24:], uint32(rate))
	binary.LittleEndian.PutUint32(h[28:], uint32(rate*align))
	binary.LittleEndian.PutUint16(h[32:], uint16(align))
	binary.LittleEndian.PutUint16(h[34:], uint16(bits))
	copy(h[36:], "data")
	if _, err := f.Write(h); err != nil {
		f.Close()
		os.Remove(path + ".part")
		return nil, err
	}
	return &wavWriter{f: f, path: path}, nil
}

func (w *wavWriter) write(b []byte) error {
	n, err := w.f.Write(b)
	w.bytes += uint32(n)
	return err
}

func (w *wavWriter) close() error {
	var s [4]byte
	binary.LittleEndian.PutUint32(s[:], 36+w.bytes)
	w.f.WriteAt(s[:], 4)
	binary.LittleEndian.PutUint32(s[:], w.bytes)
	w.f.WriteAt(s[:], 40)
	if err := w.f.Close(); err != nil {
		return err
	}
	return os.Rename(w.path+".part", w.path)
}

func (w *wavWriter) abort() { w.f.Close(); os.Remove(w.path + ".part") }
