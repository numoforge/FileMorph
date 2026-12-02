import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  // GitHub Pages hosts the app under the /FileMorph/ subpath.
  base: '/FileMorph/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        // Precache the app shell so the app loads offline after one visit.
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest}'],
      },
      manifest: {
        name: 'FileMorph',
        short_name: 'FileMorph',
        description:
          'Privacy-first, offline file conversion and processing — files never leave your device.',
        display: 'standalone',
        start_url: '/FileMorph/',
        scope: '/FileMorph/',
        theme_color: '#111827',
        background_color: '#ffffff',
        // No app icons are bundled yet; add 192/512px PNGs under
        // public/ and list them here when they exist.
        icons: [],
      },
    }),
  ],
  resolve: {
    alias: {
      // Resolve workspace packages to source so the web app builds
      // without a prior `npm run build` in packages/*.
      '@filemorph/core': resolve(root, '../../packages/core/src/index.ts'),
      '@filemorph/shared-types': resolve(
        root,
        '../../packages/shared-types/src/index.ts',
      ),
      '@filemorph/converters': resolve(
        root,
        '../../packages/converters/src/index.ts',
      ),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
