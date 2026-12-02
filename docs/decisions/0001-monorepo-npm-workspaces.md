# ADR 0001: Monorepo with npm workspaces

## Status

Accepted

## Context

FileMorph is a monorepo: `apps/web`, `apps/android`, and eight shared
packages under `packages/` (`core`, `converters`, `engines`,
`platform`, `storage`, `shared-types`, `ui`, `config`). The packages
must reference each other locally and share one dependency tree, one
lockfile, and one install command.

Candidate tooling:

- **npm workspaces** — built into npm, no extra install.
- **pnpm workspaces** — faster, stricter, disk-efficient, but a
  separate toolchain.
- **Turborepo** — task orchestration/caching on top of a package
  manager, another toolchain and config layer.

Environment constraint (verified 2026-12-02, see
`docs/development/audit.md`): this machine runs Node v24.22.1 and
npm 10.9.4. **pnpm is not installed; Turborepo is not installed; and
no installs are permitted in this phase.** Any decision that assumes
pnpm or Turborepo cannot be executed here.

## Decision

Use **npm workspaces** as the monorepo mechanism. The root
`package.json` will declare `"workspaces": ["apps/*", "packages/*"]`
and shared dev tooling; packages reference each other by workspace
name (`@filemorph/core`, etc.). No pnpm, no Turborepo, no additional
monorepo manager for Phase 1.

## Consequences

- **Positive:** zero new toolchain — `npm install` at the root is the
  whole setup; every contributor with Node + npm can build. One
  lockfile (`package-lock.json`) for reproducible installs. Works on
  this machine today.
- **Positive:** npm workspaces hoist shared dependencies, which keeps
  the install small and simple at this scale (8 packages, 1 app in
  Phase 1).
- **Negative:** no task caching or parallel task orchestration —
  builds/tests run via plain npm scripts, which is slower at scale.
  If the repo grows to many apps/packages, revisit.
- **Negative:** npm's hoisting is less strict than pnpm's; phantom
  dependencies are possible. Mitigate with ESLint import rules and
  CI checks, not with a new package manager.
- **Neutral:** migrating to pnpm or adding Turborepo later is a
  mechanical change (lockfile swap + pipeline config) and does not
  affect package code.

## Alternatives considered

- **pnpm workspaces:** rejected for now — not installed, and its
  advantages (speed, strictness) do not outweigh introducing a second
  package manager before a single package exists. Revisit if install
  times or phantom-dependency problems become real.
- **Turborepo:** rejected for now — no task graph exists yet to
  orchestrate; adding it now is config without benefit. Revisit when
  there are multiple buildable apps/packages with interdependent
  tasks.

## References

- `docs/development/audit.md` (environment verification)
- `docs/development/dependency-evaluation.md`
