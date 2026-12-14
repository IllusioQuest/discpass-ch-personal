import { describe, expect, it } from 'vitest';
import { CONCEPT_BY_ID, SECTION_BY_ID } from '../course';
import { chapterSummary, examTotal, EXAMS_CHRONO, typeStats } from './analytics';
import { EXAMS } from './exams';
import { TASK_TYPE_BY_ID, TASK_TYPES } from './task-types';
import { hasDirectVisUrl, VIS_EXAM_URLS } from './vis-links';

/** Official totals from the exam cover pages. */
const OFFICIAL_TOTALS: Record<string, number> = {
  HS21: 104,
  FS22: 83,
  HS22: 94,
  FS23: 82,
  HS23: 146,
  FS24: 139,
  HS24: 116,
  FS25: 139,
  HS25: 180,
  FS26: 180,
};

describe('exam data', () => {
  it('covers every exam exactly once', () => {
    expect(EXAMS.map((e) => e.id).sort()).toEqual(Object.keys(OFFICIAL_TOTALS).sort());
  });

  it.each(EXAMS.map((e) => [e.id, e] as const))(
    '%s: parts add up to task points and exam total',
    (id, exam) => {
      for (const task of exam.tasks) {
        const sum = task.parts.reduce((s, p) => s + p.points, 0);
        expect(sum, `${id} T${task.n}`).toBeCloseTo(task.points, 6);
      }
      expect(examTotal(exam)).toBe(OFFICIAL_TOTALS[id]);
    },
  );

  it('references only known task types', () => {
    for (const exam of EXAMS) {
      for (const task of exam.tasks) {
        for (const part of task.parts) {
          for (const type of [...part.types, ...part.items.map((i) => i.type)]) {
            expect(TASK_TYPE_BY_ID.has(type), `${exam.id} T${task.n}${part.label}: ${type}`).toBe(
              true,
            );
          }
        }
      }
    }
  });

  it('has unique part labels per task and valid stars', () => {
    for (const exam of EXAMS) {
      for (const task of exam.tasks) {
        const labels = task.parts.map((p) => p.label);
        expect(new Set(labels).size).toBe(labels.length);
        for (const part of task.parts) {
          expect([0, 1, 2, 3]).toContain(part.stars);
        }
      }
    }
  });
});

describe('task types', () => {
  it('have unique ids and valid references', () => {
    expect(new Set(TASK_TYPES.map((t) => t.id)).size).toBe(TASK_TYPES.length);
    for (const type of TASK_TYPES) {
      for (const concept of type.concepts) {
        expect(CONCEPT_BY_ID.has(concept), `${type.id} → ${concept}`).toBe(true);
      }
      for (const section of type.sections) {
        expect(SECTION_BY_ID.has(section), `${type.id} → §${section}`).toBe(true);
      }
      expect(type.recipe.length).toBeGreaterThan(0);
    }
  });

  it('every type occurs in at least one exam', () => {
    const unused = typeStats()
      .filter((s) => s.examCount === 0)
      .map((s) => s.type.id);
    expect(unused).toEqual([]);
  });
});

describe('analytics', () => {
  it('chapter shares average to 100 %', () => {
    const total = chapterSummary().reduce((s, c) => s + c.mean, 0);
    expect(total).toBeCloseTo(100, 6);
  });

  it('links every exam directly on VIS, and only exams in the data', () => {
    expect(EXAMS.filter((e) => !hasDirectVisUrl(e.id)).map((e) => e.id)).toEqual([]);
    const ids = new Set(EXAMS.map((e) => e.id));
    expect(Object.keys(VIS_EXAM_URLS).filter((id) => !ids.has(id))).toEqual([]);
    for (const url of Object.values(VIS_EXAM_URLS)) {
      expect(url).toMatch(/^https:\/\/exams\.vis\.ethz\.ch\/exams\/[a-z0-9]+\.pdf$/);
    }
    expect(new Set(Object.values(VIS_EXAM_URLS)).size).toBe(Object.keys(VIS_EXAM_URLS).length);
  });

  it('orders exams chronologically', () => {
    expect(EXAMS_CHRONO[0].id).toBe('HS21');
    expect(EXAMS_CHRONO.at(-1)?.id).toBe('FS26');
  });
});

import { DRILLS } from '../drills';
import { LABS } from '../labs';

describe('cross references', () => {
  it('task types point at existing labs and drills', () => {
    for (const t of TASK_TYPES) {
      if (t.lab)
        expect(
          LABS.some((l) => l.id === t.lab),
          `${t.id} → lab ${t.lab}`,
        ).toBe(true);
      if (t.drill)
        expect(
          DRILLS.some((d) => d.id === t.drill),
          `${t.id} → drill ${t.drill}`,
        ).toBe(true);
    }
    for (const d of DRILLS) expect(TASK_TYPE_BY_ID.has(d.taskType), d.id).toBe(true);
  });
});
