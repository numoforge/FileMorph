# Contributing to FileMorph

Thank you for considering a contribution. FileMorph is an open-source,
privacy-first, offline file conversion toolkit — contributions that
strengthen those principles are especially welcome.

> **Current status:** the repository is at Phase 0 (initialization).
> There is no working build yet. Early contributions are best focused
> on documentation, architecture proposals, and scaffolding.

## Code of Conduct

All contributors are expected to follow the
[Code of Conduct](CODE_OF_CONDUCT.md). Be kind, be honest, and assume
good faith.

## How to contribute

1. **Check existing issues and discussions** to avoid duplicating work.
2. **Open an issue first** for anything beyond a trivial fix, so the
   approach can be agreed before code is written.
3. **Fork the repository** and create a branch from `main`.
4. **Make your changes** — keep them focused and minimal.
5. **Add or update tests** where applicable (see `tests/`).
6. **Update documentation** (README, `docs/`, CHANGELOG.md) where your
   change affects behavior or scope.
7. **Open a pull request** using the PR template, describing what
   changed and why.

## Principles to respect

- **Privacy-first, offline-first:** never add uploads, telemetry,
  tracking, accounts, or any network dependency for core processing.
- **Local-first:** files and history stay on the user's device.
- **Honest scope:** do not claim a feature works until it is
  implemented and tested.
- **Security:** treat all input files as untrusted; never execute
  file contents; see [SECURITY.md](SECURITY.md).

## Development setup

Setup instructions will be added to `docs/development/` once the
first build exists. Until then, there is no build to run — the CI
workflows in `.github/workflows/` are placeholders.

## Reporting bugs and requesting features

Use the issue templates:

- **Bug report** — include steps to reproduce, expected vs actual
  behavior, and your environment.
- **Feature request** — describe the problem, the proposed solution,
  and alternatives you considered.

## Security issues

Do **not** open a public issue for a vulnerability. Report it
privately as described in [SECURITY.md](SECURITY.md).

## License

By contributing, you agree that your contributions are licensed under
the [Apache License 2.0](LICENSE).
