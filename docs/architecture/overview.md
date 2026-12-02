# Architecture Overview

> **Status: partially implemented (0.1.0, 2026-12-02).**
> `packages/core`, `packages/converters`, and
> `packages/shared-types` are implemented and tested (119 tests).
> `apps/web`, `packages/engines`, `packages/platform`,
> `packages/storage`, `packages/ui`, and `packages/config` do not
> exist yet beyond pointer READMEs — the data-flow steps below
> that touch them (UI picker, WASM engines, PWA) describe the
> intended architecture, not running code.

## Principles

- **Local-first:** all processing happens on the user's device. There is
  no server component, no upload step, and no account.
- **Offline-first:** the toolkit works with no network connection once
  loaded.
- **Privacy-first:** files are never transmitted, logged, or shared by
  FileMorph.
- **Web-only:** the sole target is the web app, hosted on GitHub
  Pages (see ADR 0005).

## Hosting

The web app is deployed as a static build to GitHub Pages at
https://numoforge.github.io/FileMorph/ via
`.github/workflows/deploy-pages.yml` (build `apps/web` on push to
`main`, deploy `apps/web/dist`). The app is served from the
`/FileMorph/` subpath, so the Vite build must use base
`'/FileMorph/'`. There is no server component: hosting serves static
files only, and all conversion runs client-side in the browser.

## System layout

```text
apps/web        React + TypeScript UI, WASM engines (planned — no code yet)
packages/core   Job model, format detection, conversion pipeline (implemented, 0.1.0)
packages/converters  Format-specific conversion adapters (implemented, 0.1.0)
packages/engines     WASM engine wrappers (planned — README only; no WASM engine is bundled in 0.1.0)
packages/platform    File-system and picker abstractions (planned — README only)
packages/storage     On-device persistence only (planned — README only; history currently lives in core)
packages/shared-types  Shared contracts (implemented, 0.1.0)
packages/ui      Shared UI components (planned — README only)
native/          Placeholder only — FFmpeg out of scope (ADR 0004),
                 Android out of scope (ADR 0005)
```

## Data flow (planned — UI steps not built yet; core + converter steps implemented)

1. User picks a file (browser file picker). *(Planned — no web app yet.)*
2. `core` detects the format and validates the file locally. *(Implemented.)*
3. The converter registry selects a converter for the requested
   output format. *(Implemented — registry + validation; no UI calls it yet.)*
4. The converter runs the appropriate engine entirely
   on-device, in the browser. *(Implemented for PDF/archives/utils
   as plain JavaScript libraries — pdf-lib, pdfjs-dist, fflate.
   No WASM engine is bundled in 0.1.0; the "WASM engine" wording
   in earlier revisions of this document referred to a future
   layer, not to shipped code.)*
5. Output is written to local storage (download / File System Access
   API); the original file is untouched unless the user explicitly
   deletes or replaces it. *(Planned — no web app yet.)*

## What was removed — web-only decision (ADR 0005, 2026-12-02)

Per user decision, FileMorph dropped all Android and native work:

- **Removed:** `apps/android` (native Android app), `native/android`
  (Kotlin plugins, Storage Access Framework, native processing),
  Capacitor/Kotlin/Android build work of any kind, and the Android
  phase of the roadmap.
- **Why:** no Android toolchain or build environment exists on this
  project to build or verify it, and the web app already covers the
  product — including offline use via a future PWA service worker
  (not implemented in 0.1.0) — without the cost of a second platform.
- **Kept as pointers:** `apps/android/README.md` and
  `native/android/README.md` record the decision; no code is added
  to those directories.
- **Related:** audio/video conversion stays out of scope for this
  release (ADR 0004) — no FFmpeg/FFmpeg.wasm, no native codecs — so
  there is no WASM engine layer in 0.1.0; the converters that exist
  are plain JavaScript libraries running in the browser.

## Trust boundaries

- User files never cross a network boundary.
- Third-party engines (WASM) run sandboxed and only receive the
  file bytes required for the requested conversion.
- See `docs/security/` for the full threat model.
