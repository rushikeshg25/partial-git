# pgit website

A responsive Next.js landing page for the pgit CLI, using React 19, Tailwind CSS 4,
Geist Mono, and the original Liquid Glass UI controls. The ivory-and-forest
theme pairs Georgia headings with a system sans-serif body. A two-pane file
explorer leads into compact installation and command-reference sections.
Body copy and commands use larger type; decorative captions are omitted.
Navigation and installation resources use simple text links. Main actions and
the demo use glass buttons, while
the selected command sits on a compact tinted GlassCard. Copy buttons share the forest-green palette.

## Develop

Use Node.js 22 and Bun 1.4.3 (the version used to update `bun.lockb`).

```sh
cd ui
bun install --frozen-lockfile
bun run dev
```

The site is a static landing page. It needs no environment variables or backend.
The command preview selects illustrative examples; it does not download files in
the browser. Copy a command and run it in your terminal after installing pgit.

## Verify

```sh
bun run typecheck
bun run build
bunx playwright install chromium
bun run test:e2e
```

The browser suite starts the production build on `127.0.0.1:4192`, then stops it.
Keep that port free. It covers desktop and mobile rendering, command selection,
keyboard navigation, clipboard success/failure, installation methods, responsive
widths and breakpoint boundaries, stable command/copy feedback layouts, reduced
motion, WebGL fallback, and automated WCAG checks.

If Chromium is already installed elsewhere, set
`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to its executable when running the suite.
The checks use software WebGL to exercise the glass engine in headless Chromium.
Browser tests do not replace visual checks on physical devices or other browsers.

The existing `lint` script has no ESLint configuration in this repository; it is
not part of the verified checks. Builds now enforce TypeScript validation.

## Design and maintenance

- Page structure: `app/page.tsx`; theme and responsive layout: `app/globals.css`.
- Interactive examples: `components/command-explorer.tsx`.
- Install commands: `components/install-panel.tsx`.
- Shared clipboard feedback: `components/code-block.tsx`.
- The header and footer retain documentation, GitHub, and release links.
- The demo is an explicit link to the existing recording, without autoplay or
  remote video loading on page entry.

`components/liquid-glass/` contains the upstream button, tabs, and rendering engine.
These files follow upstream, with only comment punctuation adjusted. Customize
through documented props and classes.
The engine provides its own reduced-motion and no-WebGL fallbacks. Keep the
`@ui-sdk/core` and `@ui-sdk/react` versions pinned together. The upstream engine
requires a TypeScript target of at least ES2018.

Source: [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass).
See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for its MIT license.
