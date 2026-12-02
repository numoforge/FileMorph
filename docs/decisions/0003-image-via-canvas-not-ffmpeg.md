# ADR 0003: Image conversion via Canvas, not FFmpeg

## Status

Accepted

## Context

Phase 1 image conversion needs a decode → transform → encode
pipeline that runs entirely in the browser (ADR 0002). Two candidate
engines:

- **Browser Canvas API** (`createImageBitmap` + `canvas.toBlob` /
  `OffscreenCanvas.convertToBlob`): zero dependencies, zero download,
  hardware-accelerated in most browsers.
- **FFmpeg.wasm** (`@ffmpeg/ffmpeg` + `@ffmpeg/core`): full codec
  coverage, but a ~65 MB WASM payload (see below).

Evaluation (2026-12-02, `docs/development/dependency-evaluation.md`):

- `@ffmpeg/core` unpacked is **~64.7 MB** (`@ffmpeg/core-mt`
  ~65.7 MB); the wrapper `@ffmpeg/ffmpeg` 0.12.15 has had no release
  since 2025-01-07, and the `ffmpeg.wasm` package name no longer
  exists on npm. The core is **GPL-2.0-or-later**, which conflicts
  with the Apache-2.0 project until the licensing review in
  `native/ffmpeg/README.md` is completed.
- The multithreaded core needs `SharedArrayBuffer` and therefore
  COOP/COEP cross-origin isolation headers; the dev machine has
  ~1.2 GiB RAM available.
- Canvas encode reality (verified by web search, Oct–Nov 2026
  probes of Chrome 155 / Edge 155 / Firefox 158 / Safari): canvas
  natively encodes only **PNG, JPEG, WebP** (WebP except Safari).
  Requests for AVIF, HEIC, TIFF, GIF, or BMP **silently return a
  PNG** — no throw, no null — per the HTML spec. Detection is only
  possible by checking `blob.type` after the call.

## Decision

Image conversion in this release uses the **browser Canvas pipeline**
(decode with `createImageBitmap`, draw, encode with `toBlob` /
`convertToBlob`) in a Web Worker. FFmpeg.wasm is **not** used for
images.

Rules the implementation must follow:

1. The encode allowlist is exactly the runtime-verified set
   (PNG/JPEG/WebP, probed per browser at startup) — never a hardcoded
   assumption.
2. Every encode result must assert `blob.type === requestedType`;
   a silent PNG fallback is a failed conversion, never a delivered
   file.
3. AVIF / HEIC / TIFF output is **unsupported in this release**, not
   emulated. HEIC decode outside Safari and AVIF encode need a WASM
   codec in a later phase.
4. Canvas drops EXIF/GPS metadata on `drawImage`; metadata
   preservation is a separate, explicit step (read before decode,
   write back after encode) — not silently lost, not silently kept.

## Consequences

- **Positive:** zero-dependency image pipeline; instant startup, no
  65 MB download, no GPL payload, no COOP/COEP requirement, low
  memory use.
- **Positive:** the silent-fallback hazard is handled by design
  (allowlist + `blob.type` assertion) instead of discovered by users
  receiving mislabelled PNGs.
- **Negative:** output formats limited to PNG/JPEG/WebP in this
  release; AVIF/HEIC/TIFF output and HEIC input (non-Safari) are
  unavailable until a WASM codec lands.
- **Negative:** no lossless PNG quality knob (`toBlob` ignores
  quality for PNG); resize/quality semantics differ per format and
  must be documented per format.
- **Neutral:** the pipeline shape (decode → pixels → encode) is the
  same shape a future WASM codec plugs into, so adding one later
  does not redesign the converter.

## Alternatives considered

- **FFmpeg.wasm for images:** rejected for this release — size,
  memory, GPL licensing, and stale maintenance (see dependency
  evaluation). Revisit only after the licensing review and with a
  lazy-load design that downloads the core on demand.
- **WASM encoders per format (e.g. libaom AVIF, libheif):**
  deferred, not rejected — the right long-term path for AVIF/HEIC,
  but out of scope for Phase 1; each codec is a separate evaluation.

## References

- `docs/development/dependency-evaluation.md` (FFmpeg rejection,
  browser codec reality check)
- `docs/formats/compatibility-matrix.md`
- `native/ffmpeg/README.md` (licensing review requirement)
