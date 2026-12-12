import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

/**
 * Plain vitest for the pure layers: `src/kernel` (no Angular, no browser APIs),
 * `src/content` (typed course data + its invariants), and `tools` (repo-level
 * consistency checks that touch the filesystem).
 *
 * Angular component specs run through the CLI instead (`npm test`), which uses
 * its own vitest setup; this config deliberately does not pick them up.
 */
export default defineConfig({
  resolve: {
    alias: {
      '@kernel': fileURLToPath(new URL('./src/kernel', import.meta.url)),
      '@content': fileURLToPath(new URL('./src/content', import.meta.url)),
    },
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['src/kernel/**/*.spec.ts', 'src/content/**/*.spec.ts', 'tools/**/*.spec.ts'],
  },
});
