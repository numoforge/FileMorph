# FileMorph Android

The planned native Android application for FileMorph: the same
privacy-first, offline file conversion and processing toolkit, packaged
for Android devices.

**Status: planned — not implemented.** There is no code here yet. The
Android app is planned to share the core conversion logic with the web
app (see `packages/`) and to use native components where the platform
requires them (for example, native FFmpeg builds for media processing).

Planned scope:

- On-device conversion, compression, inspection, and management.
- No account, no uploads, no telemetry — files stay on the device.
- Native integrations (share sheet, file picker) via `native/android/`.
