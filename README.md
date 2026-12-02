# FileMorph

> **Repository initialization — v0.0.0, no working build yet.**
>
> This repository is being set up. No converter, app, or build exists
> yet — everything below describes the planned product, not shipped
> functionality.

Privacy-first, offline file conversion and processing toolkit for Web
and Android. Convert, compress, inspect, and manage files locally —
your files never leave your device.

Repository: https://github.com/numoforge/FileMorph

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

### Implemented

**None yet.** This repository is at the initialization stage (Phase 0).
No converter, app, or build exists.

### Planned

- **Image conversion** — convert between common image formats, resize,
  and compress (planned).
- **PDF tools** — inspect, merge, split, and compress PDFs (planned).
- **Audio conversion** — transcode between common audio formats
  (planned).
- **Video conversion** — transcode and compress video on-device
  (planned).
- **File inspection** — metadata, format detection, and integrity
  checks (planned).
- **Batch processing** — convert or compress many files in one job
  (planned).
- **File management** — organize inputs and outputs locally (planned).

## Supported platform targets

| Platform | Status |
|----------|--------|
| Web (modern browsers) | Planned — `apps/web/` |
| Android | Planned — `apps/android/` |

Both targets share the same core conversion logic via `packages/`.

## Local-first architecture

All processing happens on the user's device:

```text
User file → platform picker → core pipeline → local engine (WASM / native)
          → output written to local storage
```

There is no server component, no upload step, and no cloud sync.
Conversion engines run as WebAssembly in the browser and as native
libraries on Android, behind a uniform engine interface. See
[docs/architecture/overview.md](docs/architecture/overview.md).

## Privacy commitments

- Files are processed locally and never leave the device.
- No telemetry, no analytics, no tracking.
- No account, no sign-in, no personal data collection.
- Job history and preferences are stored on-device only.
- Full details: [PRIVACY.md](PRIVACY.md).

## Planned technology stack

| Area | Technology |
|------|-----------|
| Web app | React, TypeScript (planned) |
| Android app | Native Android, shared core (planned) |
| Conversion engines | WebAssembly (Web), native libraries (Android) (planned) |
| Media processing | FFmpeg — pending licensing/distribution review (planned) |
| Monorepo | Shared packages under `packages/` (planned) |
| Language | TypeScript throughout the shared core (planned) |

> **FFmpeg note:** bundling FFmpeg requires a licensing and
> distribution compatibility review (LGPL/GPL configuration and codec
> considerations) before any binary is shipped. See
> `native/ffmpeg/README.md`.

## Project structure

```text
FileMorph/
├── .github/            # Workflows, issue & PR templates
│   ├── workflows/
│   ├── ISSUE_TEMPLATE/
│   └── PULL_REQUEST_TEMPLATE.md
├── apps/
│   ├── web/            # Web app (planned)
│   └── android/        # Android app (planned)
├── packages/
│   ├── core/           # Conversion pipeline (planned)
│   ├── converters/     # Format-specific converters (planned)
│   ├── engines/        # WASM / native engine wrappers (planned)
│   ├── platform/       # File-system & picker abstractions (planned)
│   ├── storage/        # On-device persistence (planned)
│   ├── shared-types/   # Shared TypeScript contracts (planned)
│   ├── ui/             # Shared UI components (planned)
│   └── config/         # Shared toolchain config (planned)
├── native/
│   ├── android/        # Native Android code (planned)
│   └── ffmpeg/         # FFmpeg integration (planned, licensing review required)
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

- **Phase 0 — Repository setup** (current): repository, structure,
  documentation skeleton, templates, placeholder CI. No working build.
- **Phase 1 — Core + first converters** (future): shared core pipeline,
  first image converter, web app skeleton, test harness.
- **Phase 2 — Android** (future): Android app sharing the core,
  native integrations, FFmpeg review completed.
- **Phase 3 — Formats & polish** (future): PDF, audio, and video
  converters, batch processing, performance work.

## Contributing

Contributions are welcome. Please read
[CONTRIBUTING.md](CONTRIBUTING.md) and the
[Code of Conduct](CODE_OF_CONDUCT.md) before opening an issue or pull
request. Security issues must be reported privately — see
[SECURITY.md](SECURITY.md).

## License

FileMorph is licensed under the [Apache License 2.0](LICENSE).

Copyright 2026 numoforge
