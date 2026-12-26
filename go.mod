module gopause

go 1.24

require (
	github.com/jchv/go-webview2 v0.0.0
	github.com/jchv/go-winloader v0.0.0
	golang.org/x/sys v0.0.0
)

replace github.com/jchv/go-webview2 => ./dep/go-webview2

replace github.com/jchv/go-winloader => ./dep/go-winloader

replace golang.org/x/sys => ./dep/sys
