# Privacy Policy

FileMorph is designed to be privacy-first and offline-first. This
document states the privacy commitments the project is built around.

> **Status:** these are design commitments for the planned product.
> No FileMorph application exists yet, so no data is currently
> collected by anything in this repository.

## Design commitments

- **Files are processed locally.** Conversion, compression, inspection,
  and management happen entirely on the user's device. Files are
  never uploaded to any server.
- **No telemetry.** FileMorph does not collect analytics, usage
  statistics, crash reports, or any other telemetry.
- **No account required.** There is no sign-in, registration, or
  user account of any kind.
- **No personal data collection.** FileMorph does not collect names,
  email addresses, device identifiers, or any other personal data.
- **On-device storage only.** Job history, preferences, and outputs
  are stored on the user's device only. There is no cloud sync.
- **No third-party tracking.** FileMorph does not embed trackers,
  advertising SDKs, or third-party analytics.

## What leaves the device

Nothing, by design. Core file processing has no network dependency.

The only network activity FileMorph may ever perform is explicitly
user-initiated and unrelated to file contents — for example, checking
for an application update — and any such behavior will be documented
here before it is shipped, with a way to disable it.

## Permissions

On Android, FileMorph will request only the permissions needed to read
and write the files the user explicitly selects. It will not request
broad storage, contacts, location, or microphone access.

## Changes to this policy

If these commitments ever change, this document will be updated and
the change will be called out in the changelog and release notes
before it takes effect.
