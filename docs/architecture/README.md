# Architecture

Design documentation for FileMorph's local-first architecture.

Planned contents:

- `overview.md` — system overview: apps, packages, engines, and data flow.
- Component diagrams — core pipeline, converter registry, engine abstraction.
- Data flow — how a file moves from picker to converted output, entirely on-device.
- Platform notes — what differs between Web and Android and how `packages/platform` abstracts it.
- Threat model and trust boundaries — see also `docs/security/`.
