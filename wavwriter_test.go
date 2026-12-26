package main

import (
	"encoding/binary"
	"os"
	"path/filepath"
	"testing"
)

func TestWavWriter(t *testing.T) {
	p := filepath.Join(t.TempDir(), "a.wav")
	w, err := newWavWriter(p, 2, 44100, 16)
	if err != nil {
		t.Fatal(err)
	}
	w.write(make([]byte, 1000))
	w.write(make([]byte, 24))
	if err := w.close(); err != nil {
		t.Fatal(err)
	}
	b, _ := os.ReadFile(p)
	if len(b) != 44+1024 || string(b[0:4]) != "RIFF" || binary.LittleEndian.Uint32(b[4:]) != 36+1024 || binary.LittleEndian.Uint32(b[40:]) != 1024 || binary.LittleEndian.Uint32(b[28:]) != 44100*4 {
		t.Fatalf("bad header %v", b[:44])
	}
}
