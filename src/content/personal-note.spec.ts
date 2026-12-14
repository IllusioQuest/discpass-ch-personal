import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { COURSE_DOCUMENTS } from './documents';
import { hasPersonalNote, PERSONAL_NOTE } from './personal-note';

const texts = [...PERSONAL_NOTE.intro, ...PERSONAL_NOTE.tips, ...PERSONAL_NOTE.closing];

describe('personal note', () => {
  it('has math that KaTeX can render', () => {
    for (const t of texts) {
      for (const [, tex] of t.matchAll(/\$([^$]+)\$/g)) {
        expect(() => katex.renderToString(tex, { throwOnError: true }), tex).not.toThrow();
      }
    }
  });

  it('has no empty paragraphs, a title and a signature', () => {
    for (const t of texts) expect(t.trim(), 'empty paragraph').not.toBe('');
    expect(PERSONAL_NOTE.title.trim()).not.toBe('');
    expect(PERSONAL_NOTE.signature.trim()).not.toBe('');
    if (PERSONAL_NOTE.updated) expect(PERSONAL_NOTE.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('links to a document in the manifest', () => {
    const id = PERSONAL_NOTE.tipsLink?.document;
    if (id) expect(COURSE_DOCUMENTS.map((d) => d.id)).toContain(id);
  });

  it('is shown only once there is text', () => {
    const empty = { ...PERSONAL_NOTE, intro: [], tips: [], closing: [] };
    expect(hasPersonalNote(empty)).toBe(false);
    expect(hasPersonalNote({ ...empty, closing: ['Good luck!'] })).toBe(true);
  });
});
