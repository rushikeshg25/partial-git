package repository

import (
	"context"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
)

func TestDownloadRejectsSymlinkEscape(t *testing.T) {
	t.Chdir(t.TempDir())
	outside := t.TempDir()
	target := filepath.Join(outside, "victim")
	if err := os.WriteFile(target, []byte("original"), 0600); err != nil {
		t.Fatal(err)
	}
	if err := os.Mkdir("repo", 0700); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(target, "repo/victim"); err != nil {
		t.Skip(err)
	}
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { w.Write([]byte("overwrite")) }))
	defer server.Close()
	d := NewDownloader(nil, "owner", "repo", "", "")
	if err := d.downloadFile(context.Background(), server.URL, "victim"); err == nil {
		t.Error("download followed an escaping symlink")
	}
	data, err := os.ReadFile(target)
	if err != nil {
		t.Fatal(err)
	}
	if string(data) != "original" {
		t.Fatal("outside file overwritten")
	}
}

func TestDownloadRejectsTraversalPaths(t *testing.T) {
	d := NewDownloader(nil, "owner", "repo", "", "")
	for _, path := range []string{"../outside", "/outside", "a/../../outside"} {
		if _, err := d.getExactPath("", path); err == nil {
			t.Errorf("accepted %q", path)
		}
	}
	if _, err := d.getExactPath("src", "other/file"); err == nil {
		t.Fatal("accepted file outside requested subtree")
	}
}

func TestDownloadPaths(t *testing.T) {
	d := NewDownloader(nil, "owner", "repo", "", "")
	for _, tc := range []struct{ base, path, want string }{{"", "a/b", "repo/a/b"}, {"src/pkg", "src/pkg/a", "pkg/a"}, {"src/a", "src/a", "a"}} {
		if got, err := d.getExactPath(tc.base, tc.path); err != nil || got != filepath.FromSlash(tc.want) {
			t.Errorf("%q: %q, %v", tc.path, got, err)
		}
	}
}

func TestFailedDownloadPreservesFile(t *testing.T) {
	t.Chdir(t.TempDir())
	if err := os.WriteFile("file", []byte("original"), 0600); err != nil {
		t.Fatal(err)
	}
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Length", "100")
		w.Write([]byte("short"))
	}))
	defer server.Close()
	d := NewDownloader(nil, "owner", "repo", "file", "")
	if err := d.downloadFile(context.Background(), server.URL, "file"); err == nil {
		t.Fatal("short response accepted")
	}
	if b, err := os.ReadFile("file"); err != nil || string(b) != "original" {
		t.Fatal("lost original file")
	}
}
