# ADR 0004: No audio/video conversion in this release

## Status

Accepted

## Context

The README roadmap lists audio and video conversion as planned
features, and `native/ffmpeg/README.md` reserves a place for FFmpeg
integration. But no audio/video work exists yet, and the only
available in-browser engine for it is FFmpeg.wasm.

Evaluation (2026-12-02, `docs/development/dependency-evaluation.md`):

- `@ffmpeg/ffmpeg` 0.12.15 (MIT wrapper) has had no release since
  2025-01-07; `@ffmpeg/core` 0.12.10 is **GPL-2.0-or-later** and
  **~64.7 MB unpacked** (~65.7 MB multithreaded). The `ffmpeg.wasm`
  package name no longer exists on npm.
- The multithreaded core requires `SharedArrayBuffer` (COOP/COEP
  headers); the single-thread core is slower and still memory-hungry.
  The dev machine has ~1.2 GiB RAM available; low-end Android targets
  are worse.
- The GPL licensing/distribution review flagged in
  `native/ffmpeg/README.md` has not been done. No FFmpeg binary may
  be distributed with FileMorph until it is complete.
- No Android native build is possible on this machine (no JDK /
  Android SDK), so a native-FFmpeg Android path cannot be built or
  verified here either.

Shipping audio/video now would mean bundling a stale, GPL-licensed,
65 MB payload that most target devices cannot comfortably run, before
the core image/PDF product exists.

## Decision

**Audio and video conversion are out of scope for this release.**
Phase 1 covers image conversion (Canvas pipeline, ADR 0003), PDF
tools (pdf-lib + pdfjs-dist), and ZIP handling (fflate). Audio/video
converters, and any FFmpeg integration, are deferred to a later
phase, gated on:

1. Completion of the FFmpeg licensing/distribution review, recorded
   as a new ADR.
2. A lazy-load design (core downloaded on demand, never in the
   initial bundle) with measured memory behaviour on low-end devices.
3. A native Android build environment for the Android path.

Until those gates are met, audio/video inputs must be reported as
unsupported — never partially converted, never sent anywhere
(ADR 0002).

## Consequences

- **Positive:** Phase 1 stays shippable and honest: image + PDF +
  ZIP on a lean, MIT/Apache-only dependency set, with no GPL payload
  and no 65 MB download.
- **Positive:** no COOP/COEP requirement, which keeps the PWA
  deployable on plain static hosting.
- **Negative:** the two most-requested converter categories (audio,
  video) are unavailable; the compatibility matrix must say so
  plainly rather than implying "coming soon" as a promise.
- **Neutral:** `native/ffmpeg/` stays a placeholder; the engine
  interface in `packages/engines` should be designed so a future
  FFmpeg engine plugs in without redesigning the core pipeline.

## Alternatives considered

- **Ship FFmpeg.wasm now, lazy-loaded:** rejected — lazy loading
  fixes the initial bundle but not the size, memory, GPL licensing,
  or stale maintenance.
- **Per-format WASM codecs (e.g. Opus, H.264) instead of FFmpeg:**
  deferred — each codec is its own evaluation; none is mature enough
  as a drop-in to justify in Phase 1.
- **Native Android FFmpeg first, web later:** rejected for this
  phase — no Android build environment exists here to verify it.

## References

- `docs/development/dependency-evaluation.md` (FFmpeg rejection)
- `docs/decisions/0003-image-via-canvas-not-ffmpeg.md`
- `native/ffmpeg/README.md`
- `docs/formats/compatibility-matrix.md`
