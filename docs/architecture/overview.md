# Architecture Overview

> **Status: planned.** This document describes the intended architecture.
> No implementation exists yet.

## Principles

- **Local-first:** all processing happens on the user's device. There is
  no server component, no upload step, and no account.
- **Offline-first:** the toolkit works with no network connection once
  installed/loaded.
- **Privacy-first:** files are never transmitted, logged, or shared by
  FileMorph.

## System layout

```text
apps/web        React + TypeScript UI, WASM engines (planned)
apps/android    Native Android UI, shared core (planned)
packages/core   Job model, format detection, conversion pipeline
packages/converters  Format-specific conversion adapters
packages/engines     WASM / native engine wrappers
packages/platform    File-system and picker abstractions
packages/storage     On-device persistence only
packages/shared-types  Shared contracts
packages/ui      Shared UI components
native/          Android native code + FFmpeg integration
```

## Data flow (planned)

1. User picks a file (platform picker).
2. `core` detects the format and validates the file locally.
3. The converter registry selects a converter for the requested
   output format.
4. The converter runs the appropriate engine (WASM on Web, native on
   Android) entirely on-device.
5. Output is written to local storage; the original file is untouched
   unless the user explicitly deletes or replaces it.

## Trust boundaries

- User files never cross a network boundary.
- Third-party engines (WASM/native) run sandboxed and only receive the
  file bytes required for the requested conversion.
- See `docs/security/` for the full threat model.
