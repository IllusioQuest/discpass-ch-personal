import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COURSE_DOCUMENTS, DOCUMENT_ROOT } from '../src/content/documents';

/**
 * CI gate for ADR-0010: the manifest and the committed files must agree in both
 * directions, so a PR can never publish a dead link or an unlisted file.
 *
 * Runs under plain `vitest run` (it touches the filesystem, so it lives outside
 * `src/` and never reaches the browser bundle).
 */
const publicRoot = join(process.cwd(), 'public');
const documentsDir = join(publicRoot, DOCUMENT_ROOT);

function committedFiles(): string[] {
  if (!existsSync(documentsDir)) {
    return [];
  }
  return readdirSync(documentsDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();
}

describe('documents manifest ↔ committed files', () => {
  it('every manifest entry points at a committed file', () => {
    const missing = COURSE_DOCUMENTS.filter(
      (document) => !existsSync(join(publicRoot, document.file)),
    ).map((document) => document.file);
    expect(missing, 'manifest entries without a file in public/').toEqual([]);
  });

  it('every committed file has a manifest entry', () => {
    const listed = new Set(COURSE_DOCUMENTS.map((document) => document.file));
    const unlisted = committedFiles()
      .map((name) => `${DOCUMENT_ROOT}${name}`)
      .filter((file) => !listed.has(file));
    expect(unlisted, 'files in public/ missing from src/content/documents.ts').toEqual([]);
  });
});
