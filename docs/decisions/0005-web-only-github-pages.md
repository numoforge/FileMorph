# ADR 0005: Web-only, hosted on GitHub Pages

## Status

Accepted

## Context

FileMorph was initially sketched as a two-target product: a web app
(`apps/web/`) and a native Android app (`apps/android/`,
`native/android/`), sharing the core conversion logic via
`packages/`. The Android path assumed Capacitor/Kotlin work,
Storage Access Framework integration, and native media processing
(FFmpeg builds) that no one on this project can build or verify —
there is no JDK / Android SDK on the dev machine, and no Android
build environment exists to test against (see ADR 0004).

Meanwhile the web app is the only target with a concrete, working
delivery path: a static Vite build that can be served from free
static hosting with no server component, no account, and no upload
step — exactly matching the privacy-first, local-first principles
(ADR 0002). The repository already lives on GitHub
(`numoforge/FileMorph`), so GitHub Pages is the zero-cost,
zero-maintenance host for it.

On 2026-12-02 the user decided: **no Android app at all.**
FileMorph is web-only, hosted via GitHub Pages at
https://numoforge.github.io/FileMorph/.

## Decision

- **FileMorph is web-only.** The sole target platform is the web app
  in `apps/web/` (package `@filemorph/web`), built with React +
  TypeScript + Vite.
- **Hosting is GitHub Pages** at
  https://numoforge.github.io/FileMorph/, deployed by GitHub
  Actions (`.github/workflows/deploy-pages.yml`) on every push to
  `main` (plus manual `workflow_dispatch`).
- **Vite base is `/FileMorph/`** — the app is served from a
  project-pages subpath, so all asset URLs must be relative to that
  base. The web app build must set `base: '/FileMorph/'` in its
  Vite config.
- **No Android work of any kind:** no `apps/android` app, no
  `native/android` Kotlin plugins, no Storage Access Framework
  integration, no Capacitor, no native processing, no Android
  builds in CI.
- **No native codecs:** audio/video conversion stays out of scope
  for this release (ADR 0004); FFmpeg/FFmpeg.wasm is not bundled.
- The `apps/android/` and `native/android/` directories are
  retained only as pointer READMEs recording this decision — no
  code is added to them.

## Consequences

- **Positive:** one target to build, test, and ship; no Android
  toolchain, signing, or store process; deployment is a static
  build pushed by Actions — free and automatic.
- **Positive:** the web app keeps working offline once loaded
  (PWA service worker, `vite-plugin-pwa`), which covers most of
  what an installed Android app would have offered.
- **Positive:** no COOP/COEP requirement (no FFmpeg.wasm), so the
  app deploys on plain static hosting without special headers.
- **Negative:** no installable native app, no share-sheet / SAF
  integration, no Play Store presence; users reach FileMorph only
  through the browser.
- **Negative:** file access is limited to what the browser File
  System Access / picker APIs allow — no direct filesystem paths.
- **Neutral:** the GitHub Pages URL is fixed to the
  `/FileMorph/` subpath; the Vite base must stay in sync with the
  repository name, and any future custom domain would require a
  base change.

## Alternatives considered

- **Keep Android as a planned target:** rejected by the user
  decision — no Android app at all.
- **Capacitor-wrapped web app for Android:** rejected — still an
  Android build, still needs the Android toolchain and store
  process, with no one to build or verify it.
- **Self-hosted / other static host (Netlify, Vercel, Cloudflare
  Pages):** rejected — GitHub Pages is free, needs no extra
  account or service, and the repo is already on GitHub.
- **Custom domain:** deferred — the default
  `numoforge.github.io/FileMorph/` URL is sufficient for now.

## References

- `apps/android/README.md` (out-of-scope pointer)
- `native/android/README.md` (out-of-scope pointer)
- `native/ffmpeg/README.md` (FFmpeg out of scope for this release)
- `docs/decisions/0004-no-audio-video-this-release.md`
- `docs/decisions/0002-local-only-processing.md`
- `.github/workflows/deploy-pages.yml`
