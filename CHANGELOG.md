# Changelog

All notable changes to FileMorph will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html)
once releases begin.

## [0.1.0] — 2026-12-02

### Added

- `@filemorph/core` — format registry, magic-byte validation
  (PNG/JPEG/GIF/WebP/BMP/PDF/ZIP/gzip/TAR), filename
  sanitization, SHA-256 via Web Crypto, JobEngine (concurrency 2,
  cancellation via AbortController), output verification
  (magic + MIME), metadata-only IndexedDB job history. Zero
  runtime dependencies.
- `@filemorph/converters` — image tools (convert PNG/JPEG/WebP/
  GIF/BMP → PNG/JPEG/WebP via canvas, resize, rotate, flip,
  quality, EXIF orientation; 21 tests) and PDF tools (merge, split, reorder,
  rotate, delete pages, image-to-PDF, PDF-to-image as PNG,
  text extraction, metadata/page count) on pdf-lib 1.17.1 +
  pdfjs-dist 4.10.38 (legacy build); archives (create/inspect/
  extract ZIP, gzip compress/decompress, list/extract TAR via a
  strict hand-rolled ustar parser) on fflate 0.8.3, with
  zip-bomb guards (1,000 entries, 200 MiB, 100:1 ratio),
  traversal rejection, and a `skipped` list; file utilities
  (file info, SHA-256, duplicate detection, batch rename plan).
- Web app (`apps/web`, `@filemorph/web`) — Vite + React +
  TypeScript + Tailwind + Zustand + Zod; Dashboard, All Tools,
  Image/PDF/Archive/Utilities studios, Queue, History, Settings,
  About; PWA offline shell; base `/FileMorph/` for GitHub Pages;
  16 tests.
- Format compatibility matrix verified against the implemented
  code (`docs/formats/compatibility-matrix.md`) and a threat
  model (`docs/security/THREAT_MODEL.md`).
- 156 tests passing (core 58, converters 82, web 16) on vitest 4.1.12
  and TypeScript 5.9.3 — see the addendum in
  `docs/development/dependency-evaluation.md` for why these
  pinned versions differ from the earlier evaluation.

### Not in this release (honest scope)

- No image→AVIF/HEIC/TIFF/GIF/BMP encoding; no real-browser
  canvas encode verified first-hand (no browser in this build
  environment — pipeline exercised with an injected fake canvas).
- Password-protected PDFs are rejected; 7Z/RAR, encrypted ZIPs,
  and ZIP64 are unsupported; audio/video conversion is out of
  scope (ADR 0004); there is no Android build (ADR 0005).

## [0.0.0] — 2026-12-02

### Added

- Repository initialization: initial directory structure, documentation
  skeleton, issue/PR templates, and placeholder CI workflows.
- Apache License 2.0.
- README, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, and PRIVACY documents.

> Note: no working build or converter exists yet. This release marks the
> repository setup only (Phase 0).
