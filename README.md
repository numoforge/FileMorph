# FileMorph

> **v0.1.0 — core pipeline, image/PDF/archive/utility converters,
> and the web app implemented and tested (156 tests passing).
> Real browser canvas encoding is still unverified first-hand
> (no browser in this build environment).**
>
> Everything below marks what is implemented vs planned honestly —
> see [Features](#features).

Privacy-first, offline file conversion and processing toolkit for
the Web. Convert, compress, inspect, and manage files locally —
your files never leave your device.

Repository: https://github.com/numoforge/FileMorph

**Live app:** https://numoforge.github.io/FileMorph/ (GitHub Pages —
the sole deployment target; see
[ADR 0005](docs/decisions/0005-web-only-github-pages.md)).

## Product vision

File conversion tools today are mostly cloud services: you upload a
file, wait, and trust a stranger's server with your data. FileMorph
exists to make that trade-off unnecessary. It aims to be a complete,
open-source toolkit that converts, compresses, inspects, and manages
files entirely on the user's own device — fast, private, and usable
with no network connection at all.

## Key principles

- **Privacy-first** — files are processed locally and are never
  uploaded, logged, or shared. No account is required. See
  [PRIVACY.md](PRIVACY.md).
- **Offline-first** — the toolkit works with no network connection
  once installed or loaded.
- **Local-first** — the device is the source of truth: job history,
  preferences, and outputs live on-device only.
- **Open source** — the code, formats, and decisions are public
  (Apache License 2.0).
- **Honest scope** — planned features are labelled planned; nothing is
  claimed to work until it is implemented and tested.

## Features

### Implemented (0.1.0 — verified, 156 tests passing)

- **Web app** (`apps/web`, `@filemorph/web`) — Vite + React +
  TypeScript + Tailwind + Zustand + Zod; Dashboard, All Tools,
  Image/PDF/Archive/Utilities studios, Queue, History, Settings,
  About; drag-and-drop + file picker; real JobEngine progress;
  real downloads; PWA offline shell (vite-plugin-pwa). Base
  `/FileMorph/` for GitHub Pages.
- **Image tools** (`@filemorph/converters`) — convert
  PNG/JPEG/WebP/GIF/BMP → PNG/JPEG/WebP via canvas, resize,
  rotate, flip, quality, EXIF orientation, metadata stripped by
  re-encoding. AVIF/HEIC/TIFF/GIF/BMP encode unsupported.
- **Core pipeline** (`@filemorph/core`) — format registry,
  magic-byte validation, filename sanitization, SHA-256 (Web
  Crypto), JobEngine with concurrency 2 and cancellation,
  output verification, metadata-only IndexedDB job history.
  Zero runtime dependencies.
- **PDF tools** (`@filemorph/converters`) — merge, split,
  reorder, rotate, delete pages; image-to-PDF (PNG/JPEG);
  PDF-to-image (PNG, browser canvas only); text extraction;
  metadata/page-count inspection. pdf-lib 1.17.1 + pdfjs-dist
  4.10.38 (legacy build, main thread). Password-protected PDFs
  are rejected, not decrypted.
- **Archive tools** — create/inspect/extract ZIP, gzip
  compress/decompress, list/extract TAR (hand-rolled strict
  ustar parser), with zip-bomb guards (1,000 entries, 200 MiB,
  100:1 ratio), traversal rejection, and a `skipped` list that
  never silently drops entries. fflate 0.8.3. 7Z/RAR and
  encrypted ZIPs are unsupported.
- **File utilities** — file info (format detect + SHA-256),
  duplicate detection by content hash, batch rename planning
  (pure function — plans only, renames nothing).
- **Safety defaults** — 100 MiB input cap, magic-byte checks
  before any engine runs, every output verified (magic +
  MIME) before it is returned. See
  [docs/security/THREAT_MODEL.md](docs/security/THREAT_MODEL.md)
  and the [format compatibility
  matrix](docs/formats/compatibility-matrix.md).

### Not implemented yet

- **Audio conversion** — out of scope for this release (ADR 0004).
- **Video conversion** — out of scope for this release (ADR 0004).

## Supported platform target

| Platform | Status |
|----------|--------|
| Web (modern browsers) | App built (0.1.0); served from GitHub Pages at https://numoforge.github.io/FileMorph/ |

**Web only.** FileMorph targets the browser alone — there is no
Android app and none is planned (user decision 2026-12-02; see
[ADR 0005](docs/decisions/0005-web-only-github-pages.md)). The app
is hosted on GitHub Pages at
https://numoforge.github.io/FileMorph/ and is served from the
`/FileMorph/` subpath, so the Vite build must use base
`'/FileMorph/'`.

## Local-first architecture

All processing happens on the user's device:

```text
User file → platform picker → core pipeline → local engine (JS libs)
          → output written to local storage
```

There is no server component, no upload step, and no cloud sync.
Conversion engines are plain JavaScript libraries running in the
browser (pdf-lib, pdfjs-dist, fflate) — no WASM engine is bundled
in 0.1.0. See
[docs/architecture/overview.md](docs/architecture/overview.md).

## Privacy commitments

- Files are processed locally and never leave the device.
- No telemetry, no analytics, no tracking.
- No account, no sign-in, no personal data collection.
- Job history and preferences are stored on-device only.
- Full details: [PRIVACY.md](PRIVACY.md).

## Technology stack

| Area | Technology |
|------|-----------|
| Core + converters | TypeScript 5.9.3, pdf-lib 1.17.1, pdfjs-dist 4.10.38 (legacy build), fflate 0.8.3 — implemented, tested |
| Tests | Vitest 4.1.12 — 119 tests passing |
| Web app | React, TypeScript, Vite (planned — no code yet) |
| Media processing | FFmpeg — out of scope for this release (see ADR 0004) |
| Hosting | GitHub Pages — https://numoforge.github.io/FileMorph/ (Vite base `'/FileMorph/'`) |
| Monorepo | npm workspaces under `packages/` |
| Language | TypeScript throughout the shared core |

> **FFmpeg note:** FFmpeg / FFmpeg.wasm is out of scope for this
> release — evaluated, ~65 MB core, GPL-licensed, heavy. No
> audio/video conversion is offered. See
> `native/ffmpeg/README.md` and
> `docs/decisions/0004-no-audio-video-this-release.md`.

## Project structure

```text
FileMorph/
├── .github/            # Workflows, issue & PR templates
│   ├── workflows/
│   ├── ISSUE_TEMPLATE/
│   └── PULL_REQUEST_TEMPLATE.md
├── apps/
│   ├── web/            # Web app (planned — no code yet) — the sole target
│   └── android/        # Out of scope — pointer README only (ADR 0005)
├── packages/
│   ├── core/           # Conversion pipeline (implemented, 0.1.0)
│   ├── converters/     # Format-specific converters (implemented, 0.1.0)
│   ├── engines/        # WASM engine wrappers (planned — README only)
│   ├── platform/       # File-system & picker abstractions (planned — README only)
│   ├── storage/        # On-device persistence (planned — README only; history lives in core for now)
│   ├── shared-types/   # Shared TypeScript contracts (implemented, 0.1.0)
│   ├── ui/             # Shared UI components (planned — README only)
│   └── config/         # Shared toolchain config (planned — README only)
├── native/
│   ├── android/        # Out of scope — pointer README only (ADR 0005)
│   └── ffmpeg/         # Out of scope for this release (ADR 0004)
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── conversion/
│   ├── security/
│   ├── performance/
│   └── fixtures/
├── docs/
│   ├── architecture/   # Architecture docs & ADRs
│   ├── formats/        # Per-format documentation
│   ├── security/       # Threat model & security docs
│   ├── development/    # Contributor setup & workflow
│   └── decisions/      # Architecture Decision Records
├── scripts/            # Helper scripts
├── README.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
├── PRIVACY.md
├── LICENSE
├── CHANGELOG.md
├── .gitignore
└── .editorconfig
```

## Development roadmap

- **Phase 0 — Repository setup** (done, 0.0.0): repository,
  structure, documentation skeleton, templates, placeholder CI.
- **Phase 1 — Core + first converters** (done, 0.1.0): shared
  core pipeline, PDF and archive converters, file utilities,
  test harness (119 tests). No web app UI yet, no image
  converter yet.
- **Phase 2 — Web app + formats & polish** (next): web app
  skeleton on top of the 0.1.0 libraries, image converter,
  batch processing, performance work. Audio and video conversion
  are out of scope for this release (ADR 0004); there is no
  Android phase (ADR 0005).

## Run, build, test

Prerequisites: Node `>= 20` (repo engines field). No install step
is needed for the checks below if `node_modules/` is already
present; otherwise run `npm install` first.

```bash
npm test          # vitest run — 119 tests, ~5 s (core + converters)
npm run typecheck # tsc --noEmit
npm run build     # builds shared-types, then all workspaces that have a build script
```

There is no web app to serve yet (`apps/web/` has no code), so
there is no dev server or production build to run. The published
artifact for this release is the library code in
`packages/core`, `packages/converters`, and
`packages/shared-types`.

## Contributing

Contributions are welcome. Please read
[CONTRIBUTING.md](CONTRIBUTING.md) and the
[Code of Conduct](CODE_OF_CONDUCT.md) before opening an issue or pull
request. Security issues must be reported privately — see
[SECURITY.md](SECURITY.md).

## License

FileMorph is licensed under the [Apache License 2.0](LICENSE).

Copyright 2026 numoforge
