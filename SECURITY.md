# Security Policy

## Reporting a vulnerability

**Do not report security vulnerabilities in public GitHub issues,
discussions, or pull requests.**

Please report vulnerabilities privately using GitHub's private
vulnerability reporting (Security Advisories) on the FileMorph
repository:

1. Go to the repository's **Security** tab.
2. Select **Report a vulnerability** and fill in the advisory form.

Include as much detail as you can: a description of the issue, steps
to reproduce, affected versions/commits, and any suggested fix. The
maintainers will acknowledge the report and work with you on a fix
and coordinated disclosure timeline.

Do not publicly disclose a vulnerability until a fix has been released
and the maintainers have agreed on disclosure.

## Scope

In scope:

- FileMorph apps (`apps/web`, `apps/android`) and packages
  (`packages/*`).
- Native integrations (`native/*`), including engine/FFmpeg wrappers.
- Build, release, and CI configuration in this repository.

Out of scope:

- Third-party services FileMorph does not operate (there is no
  FileMorph server or cloud service by design).
- Issues in upstream dependencies that do not affect FileMorph —
  please report those to the upstream project (but tell us if a
  FileMorph update is needed).

## Supported versions

| Version | Supported |
|---------|-----------|
| 0.0.x   | ❌ Unreleased — repository initialization only; no working build yet |
| (future releases) | Security support will be listed here as versions are released |

Until the first release, security fixes are applied to `main` directly.

## Security principles

- All input files are treated as untrusted; parsing must never
  execute file contents.
- Files are processed locally on the user's device — FileMorph must
  never upload, transmit, or log file contents.
- Dependencies (including FFmpeg and codecs) are subject to a
  licensing and security review before being bundled or distributed.
