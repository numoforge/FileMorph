# ADR 0002: Local-only processing

## Status

Accepted

## Context

FileMorph's product promise is privacy-first file conversion:
"your files never leave your device." That promise is only credible
if the architecture makes uploading impossible by construction, not
merely by policy. There is no server component, no account system, no
telemetry, and no cloud sync in the planned product (see `PRIVACY.md`
and `docs/architecture/overview.md`).

The decision to record is that this is an architectural invariant,
not a default that a later feature can quietly relax: every converter,
engine, and storage path must work with no network connection, and no
code path may transmit file bytes (or file-derived content such as
thumbnails, hashes of content, or OCR text) off the device.

## Decision

All file processing happens **locally on the user's device only**.
No uploads, no server round-trips, no telemetry, no analytics, no
account. Job history, preferences, and outputs live on-device only.
Any future feature that would require network access to file content
needs a new ADR that supersedes this one and explicit user consent at
runtime — it cannot be added as an implementation detail.

## Consequences

- **Positive:** the privacy claim is structural; a network outage or
  a missing server cannot break conversion. No backend to operate,
  secure, or pay for.
- **Positive:** format support is bounded by what can run on-device
  (WASM / native engines), which keeps scope honest — see ADR 0003
  and ADR 0004.
- **Negative:** features that inherently need a server (cloud sync,
  shared links, server-side OCR/translation) are out of scope unless
  this ADR is superseded.
- **Negative:** all compute cost (CPU, memory, battery) falls on the
  user's device; large-file handling must be streaming/chunked and
  must degrade gracefully on low-memory devices.
- **Neutral:** fetching the app itself (PWA install, updates) and
  fetching engine WASM payloads at install time still use the
  network; the invariant covers *file content*, not app delivery.

## Alternatives considered

- **Optional cloud fallback for unsupported formats:** rejected —
  it would create a second, server-dependent code path and weaken the
  core promise. Unsupported formats are reported as unsupported
  (see `docs/formats/compatibility-matrix.md`).
- **Anonymous telemetry for usage stats:** rejected — no telemetry
  of any kind, per `PRIVACY.md`.

## References

- `PRIVACY.md`
- `docs/architecture/overview.md`
- `docs/formats/compatibility-matrix.md`
