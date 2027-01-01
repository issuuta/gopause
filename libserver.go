// 곡 라이브러리 폴더를 다루는 로컬 서버 기능. 창(WebView2)과 같은 주소에서 제공한다.
// 쓰기 요청은 X-GoPause 헤더가 있어야 받는다(다른 웹페이지가 몰래 보내는 요청 차단).
// 주소가 이 프로그램의 것이 아닌 요청은 모두 거절한다(다른 사이트가 이름만 바꿔 접근하는 것 차단).
package main

import (
	"encoding/json"
	"io"
	"io/fs"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"sort"
	"strconv"
	"strings"
)

// 저장 데이터(IndexedDB)는 주소 기준으로 묶이므로 포트를 고정한다.
const addr = "127.0.0.1:47831"

// 새 버전을 받는 곳
const releasePage = "https://github.com/issuuta/gopause/releases/latest"

var audioExt = map[string]bool{".wav": true, ".wave": true, ".mp3": true, ".m4a": true, ".aac": true, ".ogg": true, ".oga": true, ".flac": true, ".opus": true, ".webm": true}

// 파일 이름에 쓸 수 없는 글자를 지우고 경로가 아닌 이름만 남긴다.
func cleanName(n string) string {
	n = filepath.Base(strings.ReplaceAll(n, "\\", "/"))
	n = strings.Map(func(r rune) rune {
		if r < 32 || strings.ContainsRune(`<>:"/\|?*`, r) {
			return -1
		}
		return r
	}, n)
	n = strings.TrimSpace(strings.Trim(n, ". "))
	if n == "" || n == "." || n == ".." {
		n = L("곡", "track")
	}
	return n
}

// dir 안에서 쓰이지 않은 파일 이름(이미 있으면 " (2)" 등을 붙임)
func freeName(dir, name string) string {
	ext := filepath.Ext(name)
	base := strings.TrimSuffix(name, ext)
	final := name
	for i := 2; ; i++ {
		if _, err := os.Stat(filepath.Join(dir, final)); err != nil {
			return final
		}
		final = base + " (" + strconv.Itoa(i) + ")" + ext
	}
}

// 폴더 안의 WMA 하나를 WAV로 바꾸고 원본은 「원본 WMA」 폴더로 옮긴다. 만든 WAV 이름을 돌려준다.
func convertWma(dir, name string) (string, error) {
	src := filepath.Join(dir, name)
	out := freeName(dir, strings.TrimSuffix(name, filepath.Ext(name))+".wav")
	if err := convertToWav(src, filepath.Join(dir, out)); err != nil {
		return "", err
	}
	od := pick(dir, "원본 WMA", "Original WMA")
	os.MkdirAll(od, 0o755)
	os.Rename(src, filepath.Join(od, freeName(od, name)))
	return out, nil
}

func newMux(app fs.FS, dir string) http.Handler {
	mux := http.NewServeMux()
	files := http.FileServer(http.FS(app))
	mux.Handle("/", files)
	mux.Handle("/trigger/", triggerFiles(app))
	mux.Handle("/sheet/", triggerFiles(app))
	mux.Handle("/loud/", triggerFiles(app))
	mux.Handle("/lib/", http.StripPrefix("/lib/", http.FileServer(http.Dir(dir))))

	writeJSON := func(w http.ResponseWriter, v interface{}) {
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		json.NewEncoder(w).Encode(v)
	}
	guard := func(h http.HandlerFunc) http.HandlerFunc {
		return func(w http.ResponseWriter, r *http.Request) {
			if r.Method != http.MethodPost || r.Header.Get("X-GoPause") != "1" {
				http.Error(w, "forbidden", http.StatusForbidden)
				return
			}
			h(w, r)
		}
	}

	sheetRoutes(mux, guard, writeJSON, downloadDir, openPath)
	mux.HandleFunc("/api/lib/info", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, map[string]string{"dir": dir})
	})
	// 폴더 안 곡 목록(하위 폴더 제외)
	mux.HandleFunc("/api/lib/scan", func(w http.ResponseWriter, r *http.Request) {
		type item struct {
			Name string `json:"name"`
			Size int64  `json:"size"`
		}
		out := []item{}
		// 폴더에 직접 넣은 WMA는 먼저 WAV로 바꾼다
		if ents, err := os.ReadDir(dir); err == nil {
			for _, e := range ents {
				if !e.IsDir() && strings.EqualFold(filepath.Ext(e.Name()), ".wma") {
					convertWma(dir, e.Name())
				}
			}
		}
		ents, _ := os.ReadDir(dir)
		for _, e := range ents {
			if e.IsDir() || !audioExt[strings.ToLower(filepath.Ext(e.Name()))] {
				continue
			}
			if fi, err := e.Info(); err == nil {
				out = append(out, item{e.Name(), fi.Size()})
			}
		}
		sort.Slice(out, func(i, j int) bool { return out[i].Name < out[j].Name })
		writeJSON(w, out)
	})
	// 곡 저장: 같은 이름·같은 크기면 기존 파일을 쓰고, 이름만 같으면 " (2)"를 붙인다.
	mux.HandleFunc("/api/lib/save", guard(func(w http.ResponseWriter, r *http.Request) {
		name := cleanName(r.URL.Query().Get("name"))
		size, _ := strconv.ParseInt(r.URL.Query().Get("size"), 10, 64)
		ext := filepath.Ext(name)
		base := strings.TrimSuffix(name, ext)
		final := name
		for i := 2; ; i++ {
			fi, err := os.Stat(filepath.Join(dir, final))
			if err != nil {
				break
			}
			if size > 0 && fi.Size() == size {
				io.Copy(io.Discard, r.Body)
				writeJSON(w, map[string]interface{}{"name": final, "existed": true})
				return
			}
			final = base + " (" + strconv.Itoa(i) + ")" + ext
		}
		tmp, err := os.CreateTemp(dir, ".upload-*")
		if err != nil {
			http.Error(w, err.Error(), 500)
			return
		}
		_, err = io.Copy(tmp, r.Body)
		tmp.Close()
		if err == nil {
			err = os.Rename(tmp.Name(), filepath.Join(dir, final))
		}
		if err != nil {
			os.Remove(tmp.Name())
			http.Error(w, err.Error(), 500)
			return
		}
		writeJSON(w, map[string]interface{}{"name": final, "existed": false})
	}))
	// 올려 둔 WMA를 WAV로 변환
	mux.HandleFunc("/api/lib/convert", guard(func(w http.ResponseWriter, r *http.Request) {
		name := cleanName(r.URL.Query().Get("name"))
		if !strings.EqualFold(filepath.Ext(name), ".wma") {
			http.Error(w, L("WMA 파일만 변환합니다", "Only WMA files can be converted"), 400)
			return
		}
		out, err := convertWma(dir, name)
		if err != nil {
			w.Header().Set("Content-Type", "application/json; charset=utf-8")
			w.WriteHeader(500)
			json.NewEncoder(w).Encode(map[string]string{"error": err.Error()})
			return
		}
		writeJSON(w, map[string]string{"name": out})
	}))
	// 라이브러리에서 지운 곡은 지우지 않고 "삭제됨" 폴더로 옮긴다.
	mux.HandleFunc("/api/lib/trash", guard(func(w http.ResponseWriter, r *http.Request) {
		name := cleanName(r.URL.Query().Get("name"))
		td := pick(dir, "삭제됨", "Deleted")
		os.MkdirAll(td, 0o755)
		dst := filepath.Join(td, name)
		if _, err := os.Stat(dst); err == nil {
			ext := filepath.Ext(name)
			dst = filepath.Join(td, strings.TrimSuffix(name, ext)+" ("+strconv.FormatInt(int64(os.Getpid()), 10)+")"+ext)
		}
		if err := os.Rename(filepath.Join(dir, name), dst); err != nil && !os.IsNotExist(err) {
			http.Error(w, err.Error(), 500)
			return
		}
		writeJSON(w, map[string]bool{"ok": true})
	}))
	// 곡 목록·이벤트 목록 사본(사람이 열어 볼 수 있는 JSON)
	mux.HandleFunc("/api/lib/index", guard(func(w http.ResponseWriter, r *http.Request) {
		b, err := io.ReadAll(io.LimitReader(r.Body, 20<<20))
		if err != nil || !json.Valid(b) {
			http.Error(w, "bad json", 400)
			return
		}
		p := pick(dir, "winqlab-라이브러리.json", "winqlab-library.json") // 예전 이름의 파일이 있으면 그대로 쓴다
		if _, err := os.Stat(p); err != nil {
			p = pick(dir, "GoPause-라이브러리.json", "GoPause-library.json")
		}
		if err := os.WriteFile(p+".tmp", b, 0o644); err == nil {
			os.Rename(p+".tmp", p)
		}
		writeJSON(w, map[string]bool{"ok": true})
	}))
	mux.HandleFunc("/api/lib/open", guard(func(w http.ResponseWriter, r *http.Request) {
		if runtime.GOOS == "windows" {
			exec.Command("explorer.exe", dir).Start()
		}
		writeJSON(w, map[string]bool{"ok": true})
	}))
	// 새 버전 안내에서 「받기」를 누르면 정해진 페이지만 기본 브라우저로 연다
	mux.HandleFunc("/api/update/open", guard(func(w http.ResponseWriter, r *http.Request) {
		if runtime.GOOS == "windows" {
			exec.Command("rundll32", "url.dll,FileProtocolHandler", releasePage).Start()
		}
		writeJSON(w, map[string]bool{"ok": true})
	}))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Host != addr {
			http.Error(w, "forbidden", http.StatusForbidden)
			return
		}
		w.Header().Set("Cache-Control", "no-store")
		mux.ServeHTTP(w, r)
	})
}
