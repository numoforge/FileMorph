import { defineConfig } from 'vitest/config';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root,
  resolve: {
    alias: {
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
  test: {
    include: ['test/**/*.test.ts'],
    environment: 'node',
  },
});
