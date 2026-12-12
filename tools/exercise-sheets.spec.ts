import { existsSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EXERCISE_SHEETS, SHEET_ROOT, sheetFile } from '../src/content/documents';

/**
 * CI gate for the committed exercise sheets (ADR-0014): only the official
 * problem sheets `exercise-NN.pdf` may live in `public/sheets/`, every listed
 * sheet must exist, and nothing anywhere under `public/` may look like a
 * solution. Master solutions are never committed or published.
 */
const publicRoot = join(process.cwd(), 'public');
const sheetDir = join(publicRoot, SHEET_ROOT);

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  );
}

describe('exercise sheets', () => {
  it('contain only exercise-NN.pdf files', () => {
    const files = existsSync(sheetDir) ? readdirSync(sheetDir) : [];
    expect(files.filter((f) => !/^exercise-\d{2}\.pdf$/.test(f))).toEqual([]);
  });

  it('match the manifest in both directions', () => {
    const listed = EXERCISE_SHEETS.map((s) => sheetFile(s.n)).sort();
    const present = readdirSync(sheetDir)
      .map((f) => `${SHEET_ROOT}${f}`)
      .sort();
    expect(present).toEqual(listed);
  });

  it('no published file looks like a solution', () => {
    const suspicious = walk(publicRoot)
      .map((f) => relative(publicRoot, f))
      .filter((f) => /solution|l(ö|oe)sung|musterl|_sol\b|-sol\b/i.test(f));
    expect(suspicious).toEqual([]);
  });
});
