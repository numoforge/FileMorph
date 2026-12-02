import { Card } from '../components/ui';

const WORKS = [
  'Images: convert to PNG / JPEG / WebP (input PNG / JPEG / GIF / WebP / BMP), resize, rotate, flip, quality control.',
  'PDF: merge, split by page list, reorder, rotate, delete pages, image-to-PDF (PNG/JPEG), text extract, info, PDF-to-image (browser canvas).',
  'Archives: create ZIP, inspect ZIP, extract ZIP (skipped entries listed with reasons), gzip compress/decompress, TAR list/extract.',
  'File utilities: file info with SHA-256, duplicate detection by content hash, batch rename plan preview (applied on download).',
  'Jobs: bounded-concurrency queue with cancel, live progress (indeterminate when unknown), history persisted as metadata only.',
  'Offline: PWA app shell cached after the first visit; no server, no uploads, no telemetry.',
];

const DOES_NOT_WORK = [
  'Audio / video conversion — no engines for these formats in this release.',
  'HEIC / AVIF images, 7Z / RAR archives — detected and refused, not converted.',
  'Password-protected PDFs — rejected with a clear error, never decrypted.',
  'PDF-to-image without a browser canvas (e.g. a non-browser runtime).',
  'Outputs from previous visits — downloads are only available in the session that produced them.',
];

export function About() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">About FileMorph</h1>
        <p className="mt-1 text-sm text-slate-600">
          FileMorph web app v0.1.0 — privacy-first, offline file conversion
          and processing. All work happens in your browser; files never leave
          your device. No accounts, no telemetry, no external API calls.
        </p>
      </div>

      <Card title="What works in this build">
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
          {WORKS.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </Card>

      <Card title="What does not work (honest list)">
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
          {DOES_NOT_WORK.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </Card>

      <Card title="Hosting">
        <p className="text-sm text-slate-700">
          Hosted on GitHub Pages at{' '}
          <a
            className="underline"
            href="https://numoforge.github.io/FileMorph/"
          >
            numoforge.github.io/FileMorph/
          </a>{' '}
          — the app is served under the /FileMorph/ subpath, which is why the
          build uses that base path.
        </p>
      </Card>
    </div>
  );
}
