package repository

import "testing"

func TestParseGitHubURL(t *testing.T) {
	tests := []struct {
		name       string
		url        string
		wantOwner  string
		wantRepo   string
		wantPath   string
		wantBranch string
	}{
		{
			name:      "owner and repo only",
			url:       "https://github.com/owner/repo",
			wantOwner: "owner",
			wantRepo:  "repo",
		},
		{
			name:       "tree with branch and path",
			url:        "https://github.com/owner/repo/tree/main/src/pkg",
			wantOwner:  "owner",
			wantRepo:   "repo",
			wantBranch: "main",
			wantPath:   "src/pkg",
		},
		{
			name:       "blob with branch and file",
			url:        "https://github.com/owner/repo/blob/dev/README.md",
			wantOwner:  "owner",
			wantRepo:   "repo",
			wantBranch: "dev",
			wantPath:   "README.md",
		},
		{
			name:      "direct path without branch",
			url:       "https://github.com/owner/repo/some/dir",
			wantOwner: "owner",
			wantRepo:  "repo",
			wantPath:  "some/dir",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := ParseGitHubURL(tt.url)
			if err != nil {
				t.Fatalf("ParseGitHubURL(%q) returned error: %v", tt.url, err)
			}
			if got.Owner != tt.wantOwner || got.Repository != tt.wantRepo ||
				got.Path != tt.wantPath || got.Branch != tt.wantBranch {
				t.Errorf("ParseGitHubURL(%q) = {Owner:%q Repo:%q Branch:%q Path:%q}, want {Owner:%q Repo:%q Branch:%q Path:%q}",
					tt.url, got.Owner, got.Repository, got.Branch, got.Path,
					tt.wantOwner, tt.wantRepo, tt.wantBranch, tt.wantPath)
			}
		})
	}
}

func TestParseGitHubURLErrors(t *testing.T) {
	tests := []struct {
		name string
		url  string
	}{
		{"empty", ""},
		{"non-github host", "https://gitlab.com/owner/repo"},
		{"missing scheme", "github.com/owner/repo"},
		{"missing repo", "https://github.com/owner"},
		{"invalid owner name", "https://github.com/-bad-/repo"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if _, err := ParseGitHubURL(tt.url); err == nil {
				t.Errorf("ParseGitHubURL(%q) = nil error, want error", tt.url)
			}
		})
	}
}

func TestDottedRepositoryURLs(t *testing.T) {
	for _, input := range []string{"https://github.com/owner/repo.name", "https://github.com/owner/repo.name.git", " https://github.com/owner/repo.name "} {
		got, err := ParseGitHubURL(input)
		if err != nil || got.Repository != "repo.name" {
			t.Fatalf("%q: got %v, error %v", input, got, err)
		}
	}
}

func TestAmbiguousAndCredentialURLsAreRejected(t *testing.T) {
	for _, input := range []string{"https://user:secret@github.com/owner/repo", "https://github.com/owner/repo/tree", "https://github.com/owner/repo/blob", "https://github.com/owner/repo/tree/main/../secret"} {
		if _, err := ParseGitHubURL(input); err == nil {
			t.Fatalf("accepted invalid URL %q", input)
		}
	}
}
