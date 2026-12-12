import { describe, expect, it } from 'vitest';
import {
  COURSE_DOCUMENTS,
  DOCUMENT_ROOT,
  FILENAME_PATTERN,
  groupByWeek,
  type CourseDocument,
} from './documents';

function fileNameOf(document: CourseDocument): string {
  return document.file.slice(DOCUMENT_ROOT.length);
}

describe('course document manifest', () => {
  it('has unique ids', () => {
    const ids = COURSE_DOCUMENTS.map((document) => document.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('points every entry at this term’s document folder', () => {
    for (const document of COURSE_DOCUMENTS) {
      expect(document.file.startsWith(DOCUMENT_ROOT)).toBe(true);
      expect(document.file).not.toContain('..');
    }
  });

  it('follows the YYYY-MM-DD_weekNN_topic.pdf convention', () => {
    for (const document of COURSE_DOCUMENTS) {
      expect(fileNameOf(document)).toMatch(FILENAME_PATTERN);
    }
  });

  it('keeps filename date and week in sync with the entry', () => {
    for (const document of COURSE_DOCUMENTS) {
      const match = FILENAME_PATTERN.exec(fileNameOf(document));
      expect(match, `${document.file} does not match the filename convention`).not.toBeNull();
      expect(match?.[1]).toBe(document.sessionDate);
      expect(Number(match?.[2])).toBe(document.week);
    }
  });

  it('uses a plausible teaching week and a well-formed session date', () => {
    for (const document of COURSE_DOCUMENTS) {
      expect(document.week).toBeGreaterThanOrEqual(1);
      expect(document.week).toBeLessThanOrEqual(14);
      expect(document.sessionDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(document.sessionDate))).toBe(false);
    }
  });

  it('gives every entry a non-empty title', () => {
    for (const document of COURSE_DOCUMENTS) {
      expect(document.title.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('groupByWeek', () => {
  const sample: readonly CourseDocument[] = [
    {
      id: 'w1-slides',
      title: 'Week 1 slides',
      week: 1,
      sessionDate: '2026-09-16',
      kind: 'slides',
      file: `${DOCUMENT_ROOT}2026-09-16_week01_intro.pdf`,
    },
    {
      id: 'w3-slides',
      title: 'Week 3 slides',
      week: 3,
      sessionDate: '2026-09-30',
      kind: 'slides',
      file: `${DOCUMENT_ROOT}2026-09-30_week03_relations.pdf`,
    },
    {
      id: 'w3-notes',
      title: 'Week 3 notes',
      week: 3,
      sessionDate: '2026-10-01',
      kind: 'notes',
      file: `${DOCUMENT_ROOT}2026-10-01_week03_notes.pdf`,
    },
  ];

  it('orders weeks newest first', () => {
    expect(groupByWeek(sample).map((group) => group.week)).toEqual([3, 1]);
  });

  it('orders documents within a week newest session first', () => {
    const week3 = groupByWeek(sample)[0];
    expect(week3.documents.map((document) => document.id)).toEqual(['w3-notes', 'w3-slides']);
    expect(week3.latestSessionDate).toBe('2026-10-01');
  });

  it('returns an empty grouping for an empty manifest', () => {
    expect(groupByWeek([])).toEqual([]);
  });

  it('does not mutate its input', () => {
    const snapshot = JSON.stringify(sample);
    groupByWeek(sample);
    expect(JSON.stringify(sample)).toBe(snapshot);
  });
});
