//go:build windows

// GoPause: 내장한 큐 플레이어 화면을 로컬 주소로 띄우고 WebView2 창에 표시한다.
package main

import (
	"embed"
	"io/fs"
	"net"
	"net/http"
	"os"
	"os/exec"
	"syscall"
	"unsafe"

	webview2 "github.com/jchv/go-webview2"
	"golang.org/x/sys/windows/registry"
)

//go:embed app
var appFS embed.FS

// 빌드할 때 VERSION 파일의 값으로 채워진다.
var version = "dev"

func hasWebView2() bool {
	const id = `{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}`
	keys := []struct {
		root registry.Key
		path string
	}{
		{registry.LOCAL_MACHINE, `SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\` + id},
		{registry.LOCAL_MACHINE, `SOFTWARE\Microsoft\EdgeUpdate\Clients\` + id},
		{registry.CURRENT_USER, `Software\Microsoft\EdgeUpdate\Clients\` + id},
	}
	for _, k := range keys {
		h, err := registry.OpenKey(k.root, k.path, registry.QUERY_VALUE)
		if err != nil {
			continue
		}
		v, _, err := h.GetStringValue("pv")
		h.Close()
		if err == nil && v != "" && v != "0.0.0.0" {
			return true
		}
	}
	return false
}

func msgBox(text string) {
	t, _ := syscall.UTF16PtrFromString(text)
	c, _ := syscall.UTF16PtrFromString("GoPause")
	syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(t)), uintptr(unsafe.Pointer(c)), 0x40)
}

func main() {
	sub, _ := fs.Sub(appFS, "app")
	if ln, err := net.Listen("tcp", addr); err == nil {
		go http.Serve(ln, newMux(sub, libDir()))
	}
	url := "http://" + addr + "/"

	if !hasWebView2() {
		exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start()
		msgBox(L("이 PC에 WebView2 런타임이 없어 기본 브라우저에서 열었습니다.\n사용을 마친 뒤 [확인]을 누르면 GoPause가 종료됩니다.", "The WebView2 runtime is not installed on this PC, so GoPause opened in your default browser.\nClick OK when you are finished to close GoPause."))
		return
	}

	data := keepOld(os.Getenv("LOCALAPPDATA"), "winqlab", "GoPause") // 예전(WinQLab) 화면 데이터가 있으면 그대로 사용
	os.MkdirAll(data, 0o755)
	w := webview2.NewWithOptions(webview2.WebViewOptions{
		AutoFocus: true,
		DataPath:  data,
		WindowOptions: webview2.WindowOptions{Title: "GoPause " + version, Width: 1280, Height: 800, IconId: 1, Center: true},
	})
	if w == nil {
		msgBox(L("창을 만들지 못했습니다. 다시 실행해 주세요.", "Could not create the window. Please start GoPause again."))
		return
	}
	defer w.Destroy()
	darkTitleBar(uintptr(w.Window()))
	w.SetSize(900, 560, webview2.HintMin)
	w.Navigate(url)
	w.Run()
}
