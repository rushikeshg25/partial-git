package repository

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"github.com/google/go-github/v57/github"
)

var (
	ErrTookTooLong = errors.New("download took too long")
)

// maxConcurrentRequests caps the number of in-flight GitHub API / download
// requests so large trees don't trip GitHub's secondary rate limits.
const maxConcurrentRequests = 15

type Downloader struct {
	client          *GitHubClient
	httpClient      *http.Client
	owner           string
	repo            string
	basePath        string
	branch          string
	quiet           bool
	downloadedCount int
	totalCount      int
	mu              sync.Mutex
	cancel          context.CancelCauseFunc
	sem             chan struct{}
}

func NewDownloader(client *GitHubClient, owner, repo, basePath, branch string) *Downloader {
	return NewDownloaderWithOptions(client, owner, repo, basePath, branch, false)
}

func NewDownloaderWithOptions(client *GitHubClient, owner, repo, basePath, branch string, quiet bool) *Downloader {
	httpClient := &http.Client{
		Timeout: 30 * time.Second,
		Transport: &http.Transport{
			MaxIdleConns:        100,
			MaxIdleConnsPerHost: 10,
			IdleConnTimeout:     90 * time.Second,
		},
	}

	return &Downloader{
		client:     client,
		httpClient: httpClient,
		owner:      owner,
		repo:       repo,
		basePath:   basePath,
		branch:     branch,
		sem:        make(chan struct{}, maxConcurrentRequests),
	}
}

// acquire blocks until a request slot is free or the context is done. A slot is
// only ever held around a single network call, never while waiting on child
// goroutines, so the recursion cannot deadlock on itself.
func (d *Downloader) acquire(ctx context.Context) error {
	select {
	case d.sem <- struct{}{}:
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

func (d *Downloader) release() {
	<-d.sem
}

func (d *Downloader) Download(ctx context.Context) error {
	timeoutCtx, cancelTimeout := context.WithTimeout(ctx, 60*time.Second)
	defer cancelTimeout()

	// A cancelable context whose cause carries the first download error, so the
	// first failure tears down every in-flight goroutine instead of leaving them
	// to keep writing files.
	dlCtx, cancel := context.WithCancelCause(timeoutCtx)
	defer cancel(nil)
	d.cancel = cancel

	wg := &sync.WaitGroup{}
	wg.Add(1)
	go d.downloadContents(dlCtx, wg, d.basePath)
	wg.Wait()

	switch cause := context.Cause(dlCtx); {
	case cause == nil:
		return nil
	case errors.Is(cause, context.DeadlineExceeded):
		return ErrTookTooLong
	default:
		return cause
	}
}

func (d *Downloader) downloadContents(ctx context.Context, wg *sync.WaitGroup, path string) {
	defer wg.Done()

	if ctx.Err() != nil {
		return
	}

	opts := &github.RepositoryContentGetOptions{}
	if d.branch != "" {
		opts.Ref = d.branch
	}

	if err := d.acquire(ctx); err != nil {
		return
	}
	fileContent, directoryContent, err := d.client.GetContents(ctx, d.owner, d.repo, path, opts)
	d.release()
	if err != nil {
		d.fail(fmt.Errorf("failed to get contents for path '%s': %w", path, err))
		return
	}

	if fileContent != nil {
		if err := d.downloadFile(ctx, fileContent.GetDownloadURL(), fileContent.GetPath()); err != nil {
			d.fail(err)
		}
		return
	}

	if directoryContent != nil {
		d.processDirectoryContents(ctx, wg, directoryContent)
	}
}

func (d *Downloader) processDirectoryContents(ctx context.Context, wg *sync.WaitGroup, contents []*github.RepositoryContent) {
	for _, content := range contents {
		if ctx.Err() != nil {
			return
		}

		wg.Add(1)
		go func(content *github.RepositoryContent) {
			defer wg.Done()

			switch content.GetType() {
			case "file":
				if err := d.downloadFile(ctx, content.GetDownloadURL(), content.GetPath()); err != nil {
					d.fail(err)
				}
			case "dir":
				wg.Add(1)
				go d.downloadContents(ctx, wg, content.GetPath())
			}
		}(content)
	}
}

func (d *Downloader) downloadFile(ctx context.Context, downloadURL, path string) error {
	if err := d.acquire(ctx); err != nil {
		return err
	}
	defer d.release()

	fmt.Printf("Downloading: %s\n", path)

	req, err := http.NewRequestWithContext(ctx, "GET", downloadURL, nil)
	if err != nil {
		return fmt.Errorf("failed to create request for %s: %w", path, err)
	}

	resp, err := d.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("failed to download %s: %w", path, err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("failed to download %s: received HTTP %d %s", path, resp.StatusCode, http.StatusText(resp.StatusCode))
	}

	localPath, err := d.getExactPath(d.basePath, path)
	if err != nil {
		return fmt.Errorf("failed to determine local path for %s: %w", path, err)
	}

	root, err := os.OpenRoot(".")
	if err != nil {
		return err
	}
	defer root.Close()
	// Never start a download through an existing link to a different tree.
	top, _, _ := strings.Cut(localPath, string(filepath.Separator))
	if info, err := root.Lstat(top); err == nil && info.Mode()&os.ModeSymlink != 0 {
		return fmt.Errorf("linked download destination %q", top)
	}
	if top != localPath {
		if err := root.Mkdir(top, 0755); err != nil && !errors.Is(err, os.ErrExist) {
			return err
		}
		sub, err := root.OpenRoot(top)
		if err != nil {
			return err
		}
		defer sub.Close()
		root = sub
		localPath = localPath[len(top)+1:]
	}
	dir := filepath.Dir(localPath)
	if err := root.MkdirAll(dir, 0755); err != nil {
		return err
	}
	if info, err := root.Lstat(localPath); err == nil && !info.Mode().IsRegular() {
		return fmt.Errorf("not a regular file: %q", localPath)
	}
	// Replace only after the full response arrives, leaving previous files intact on failure.
	tmp := filepath.Join(dir, ".pgit-"+rand.Text())
	file, err := root.OpenFile(tmp, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0600)
	if err != nil {
		return err
	}
	defer root.Remove(tmp)
	_, writeErr := io.Copy(file, resp.Body)
	if err := errors.Join(writeErr, file.Close()); err != nil {
		return err
	}
	return root.Rename(tmp, localPath)
}

func (d *Downloader) getExactPath(base, path string) (string, error) {
	if !fs.ValidPath(path) || path == "." || strings.Contains(path, "\\") || !filepath.IsLocal(path) {
		return "", fmt.Errorf("invalid repository path %q", path)
	}
	if base == "" {
		if !filepath.IsLocal(d.repo) || filepath.Base(d.repo) != d.repo || d.repo == "." {
			return "", errors.New("invalid repository name")
		}
		return filepath.Join(d.repo, path), nil
	}
	if !fs.ValidPath(base) || base == "." || strings.Contains(base, "\\") || !filepath.IsLocal(base) ||
		(path != base && !strings.HasPrefix(path, base+"/")) {
		return "", fmt.Errorf("path %q outside requested subtree %q", path, base)
	}
	if path == base {
		return filepath.Base(base), nil
	}
	return filepath.Join(filepath.Base(base), strings.TrimPrefix(path, base+"/")), nil
}

// fail records the first error and cancels the download context's cause, which
// stops every other in-flight goroutine. Later calls are no-ops because the
// first cause wins.
func (d *Downloader) fail(err error) {
	d.cancel(err)
}
