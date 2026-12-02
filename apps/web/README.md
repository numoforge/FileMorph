# FileMorph Web

The FileMorph web application: a privacy-first, offline file conversion
and processing toolkit that runs entirely in the browser. Built with
Vite + React 19 + TypeScript, Tailwind CSS 4, Zustand, and Zod.

## Run

From the repository root:

```sh
npm run dev --workspace=@filemorph/web      # dev server
npm run build --workspace=@filemorph/web    # production build -> apps/web/dist
npm run preview --workspace=@filemorph/web  # serve the production build
npm test --workspace=@filemorph/web         # web unit tests (node env, DOM-free)
```

Install workspace dependencies once from the root with
`npm install --legacy-peer-deps`.

## Base path

The app is hosted on GitHub Pages at
<https://numoforge.github.io/FileMorph/>, so Vite is configured with
`base: '/FileMorph/'`. All routes are hash routes (`#/pdf`, `#/archive`,
…) so the static host needs no server-side routing. If you serve the
`dist/` folder elsewhere, adjust `base` in `vite.config.ts`.

## What works

- **Image Studio** — convert to PNG / JPEG / WebP (input PNG, JPEG,
  GIF, WebP, BMP) with resize, rotate, flip and quality controls,
  validated with Zod. Canvas-based; needs a browser canvas and
  `createImageBitmap`.
- **PDF Studio** — merge, split by page list, reorder, rotate, delete
  pages, image-to-PDF (PNG/JPEG), text extract, info, and PDF-to-image
  (PNG, needs a browser canvas).
- **Archive Manager** — create ZIP, inspect ZIP, extract ZIP/TAR
  (skipped entries are listed with reasons), gzip compress/decompress.
- **File Utilities** — file info with SHA-256, duplicate detection by
  content hash, batch rename plan preview (applied when downloading).
- **Queue / History** — jobs run through `@filemorph/core`'s JobEngine
  (bounded concurrency, cancel, live progress); history is persisted
  as metadata only (IndexedDB), never file contents. Outputs live in
  memory for the current session only.
- **Settings** — max file size (1–500 MiB) and job concurrency (1–4);
  changing concurrency rebuilds the engine.
- **PWA** — `vite-plugin-pwa` precaches the app shell, so the app
  loads offline after the first visit. No app icons are bundled yet;
  add 192/512 px PNGs under `public/` and list them in the manifest in
  `vite.config.ts` when they exist.

## What does not work

- Audio / video conversion (no engines in this release).
- HEIC / AVIF images, 7Z / RAR archives — detected and refused.
- Password-protected PDFs — rejected, never decrypted.
- PDF-to-image and image conversion without a browser canvas
  (e.g. a non-browser runtime).
- Downloads of outputs from previous visits — outputs are kept in
  memory only for the session that produced them.

## Privacy

No telemetry, no accounts, no external API calls. Files are read into
memory in the browser tab and never uploaded anywhere.

## Workspace packages

The app imports `@filemorph/core`, `@filemorph/shared-types` and
`@filemorph/converters` from source (Vite aliases in `vite.config.ts`
and `tsconfig.json` paths), so no `npm run build` in `packages/*` is
needed before building the web app.
