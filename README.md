# pgit

A fast, concurrent GitHub repository downloader that lets you download specific files, directories, or entire repositories without cloning the full git history.


https://github.com/user-attachments/assets/d8c7862a-3f07-42ad-af70-3891f4326e4f


## Features

- 🚀 **Fast concurrent downloads** using Go goroutines
- 📁 **Selective downloads** - files, directories, or entire repos
- 🔐 **GitHub token support** for private repos and higher rate limits
- ⏱️ **Smart timeouts** and cancellation support
- 🌳 **Branch/ref support** - download from specific branches or commits
- 💾 **Efficient** - only downloads what you need, no git history

## Installation

### Quick Install (Recommended)

**Using curl:**

```bash
curl -fsSL https://raw.githubusercontent.com/rushikeshg25/partial-git/main/scripts/install.sh | bash
```

**Using wget:**

```bash
wget -qO- https://raw.githubusercontent.com/rushikeshg25/partial-git/main/scripts/install.sh | bash
```

### Manual Installation

1. Download the latest binary for your platform from [Releases](https://github.com/rushikeshg25/partial-git/releases)
2. Make it executable: `chmod +x pgit`
3. Move to your PATH: `sudo mv pgit /usr/local/bin/`

### Supported Platforms

- Linux (amd64, arm64)
- macOS (amd64, arm64)
- Windows (amd64)

## Usage

Downloads stay inside the selected output directory. A linked output directory or file is rejected. A failed transfer leaves an existing file intact.

Repository names may contain dots (for example `next.js`), and HTTPS clone URLs ending in `.git` are accepted. Pasted surrounding whitespace is trimmed. URLs containing credentials, relative path segments, or `tree`/`blob` without a ref are rejected. Use the token command for authentication. A ref in a URL is read as one path segment; branch names containing slashes are not resolved automatically.

### Basic Usage

```bash
# Download entire repository
pgit https://github.com/user/repo

# Download specific directory
pgit https://github.com/user/repo/tree/main/src

# Download specific file
pgit https://github.com/user/repo/blob/main/README.md

# Download from specific branch
pgit https://github.com/user/repo/tree/develop
```

### GitHub Token Setup

For private repositories or higher rate limits:

```bash
# Set your GitHub Personal Access Token
pgit --set your_github_token_here

# Check token status
pgit --check

# View authenticated user info
pgit --auth

# Remove token
pgit --unset
```

### Examples

```bash
# Download VS Code's common utilities
pgit https://github.com/microsoft/vscode/tree/main/src/vs/base/common

# Download React's source code
pgit https://github.com/facebook/react/tree/main/packages/react/src

# Download a specific config file
pgit https://github.com/vercel/next.js/blob/canary/packages/next/package.json
```

## How It Works

1. **GitHub API Integration**: Uses GitHub's Contents API to fetch repository metadata
2. **Concurrent Downloads**: Downloads multiple files simultaneously using goroutines
3. **Smart Path Handling**: Automatically detects files vs directories and handles nested structures
4. **Rate Limiting**: Respects GitHub's API rate limits with optional authentication
5. **Timeout Protection**: 60-second timeout prevents hanging downloads

## Configuration

### Environment Variables

- `PGIT_GITHUB_TOKEN` - Your GitHub Personal Access Token (optional)

### Token Storage

Tokens are stored in your shell profile (`~/.zshrc` or `~/.bashrc`) for persistence across sessions.

## Development

Use Go 1.27.5 or newer to build with the patched standard library.

### Building from Source

```bash
git clone https://github.com/rushikeshg25/partial-git.git
cd partial-git
go build -o pgit .
```

### Running Tests

```bash
go test ./...
```

### Releases

Create a draft GitHub release with a full commit SHA as its target, then run the
**Release** workflow from that same commit with the draft's `vX.Y.Z` tag. Each
platform runs tests and uploads its binary and SHA256 checksum directly to the
draft. Publish only after all five builds pass and the uploaded checksums match.
Release uploads do not use Actions artifact storage.

### 1.0.2 (2026-12-10)

- Accept dotted repository names and pasted HTTPS clone URLs.
- Reject credential-bearing URLs, relative path segments, and missing refs.
- Handle short tokens safely and cancel remaining downloads after a failure.
- Bound concurrent downloads and report the correct CLI version in release builds.
- Build with Go 1.27.5 and include checksums for all five supported platforms.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
