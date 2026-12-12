/**
 * Exam analytics — pure aggregation over the classified exam data.
 *
 * Exams differ wildly in total points (76 – 180), so every cross-exam number
 * is normalized to "percent of that exam" before averaging.
 */
import type { ChapterNumber } from '../course/model';
import { EXAMS } from './exams';
import type { Exam, ExamPart, Occurrence, PartMode, TaskType } from './model';
import { TASK_TYPE_BY_ID, TASK_TYPES } from './task-types';

/** Chapter of an exam task, judged by its heading (how the examiners grouped it). */
export function chapterOfTaskTitle(title: string): ChapterNumber {
  const t = title.toLowerCase();
  if (t.startsWith('proof patterns')) return 2;
  if (t.startsWith('number theory')) return 4;
  if (t.startsWith('algebra')) return 5;
  if (t.startsWith('logic')) return 6;
  return 3;
}

export function examTotal(exam: Exam): number {
  return exam.tasks.reduce((sum, task) => sum + task.points, 0);
}

/** Exams in chronological order (HS17 … FS26). */
export const EXAMS_CHRONO: readonly Exam[] = [...EXAMS].sort((a, b) =>
  a.date.localeCompare(b.date),
);

/**
 * Recency weighting for all rankings and averages: only the exams of the last
 * five years count (the last 10 exams), and those of the last three years
 * (the last 6 exams) count 2.5 times. Older exams still appear in the
 * occurrence lists and the heat map, but do not move the rankings.
 */
export const WINDOW_SIZE = 10;
export const BOOSTED_SIZE = 6;
export const BOOST = 2.5;
export const WINDOW: readonly Exam[] = EXAMS_CHRONO.slice(-WINDOW_SIZE);
const BOOSTED = new Set(EXAMS_CHRONO.slice(-BOOSTED_SIZE).map((e) => e.id));
const IN_WINDOW = new Set(WINDOW.map((e) => e.id));

/** Weight of an exam in rankings: 0 outside the window, 2.5 for the newest six, else 1. */
export function examWeight(id: string): number {
  return !IN_WINDOW.has(id) ? 0 : BOOSTED.has(id) ? BOOST : 1;
}
const WEIGHT_SUM = WINDOW.reduce((sum, e) => sum + examWeight(e.id), 0);

/** "HS21 – FS26" style labels for the window and the boosted part. */
export const WINDOW_LABEL = `${WINDOW[0]?.id} – ${WINDOW.at(-1)?.id}`;
export const BOOSTED_LABEL = `${EXAMS_CHRONO.at(-BOOSTED_SIZE)?.id} – ${EXAMS_CHRONO.at(-1)?.id}`;

/** Exams set by the current lecturer (Hofheinz, since HS25). */
export const CURRENT_ERA: readonly Exam[] = EXAMS_CHRONO.filter((e) => e.lecturer === 'Hofheinz');

export interface ChapterShare {
  readonly chapter: ChapterNumber;
  readonly points: number;
  /** Percent of the exam. */
  readonly percent: number;
}

export function chapterShares(exam: Exam): readonly ChapterShare[] {
  const total = examTotal(exam);
  const byChapter = new Map<ChapterNumber, number>();
  for (const task of exam.tasks) {
    const ch = chapterOfTaskTitle(task.title);
    byChapter.set(ch, (byChapter.get(ch) ?? 0) + task.points);
  }
  return ([2, 3, 4, 5, 6] as const).map((chapter) => {
    const points = byChapter.get(chapter) ?? 0;
    return { chapter, points, percent: (100 * points) / total };
  });
}

export interface ChapterSummary {
  readonly chapter: ChapterNumber;
  readonly mean: number;
  readonly min: number;
  readonly max: number;
  /** Mean over the current lecturer's exams only. */
  readonly currentMean: number;
}

function mean(values: readonly number[]): number {
  return values.length === 0 ? 0 : values.reduce((a, b) => a + b, 0) / values.length;
}

/** Chapter shares: recency-weighted mean, range over the window (see `examWeight`). */
export function chapterSummary(exams: readonly Exam[] = WINDOW): readonly ChapterSummary[] {
  const shares = exams.map((e) => ({ exam: e, shares: chapterShares(e) }));
  return ([2, 3, 4, 5, 6] as const).map((chapter) => {
    const values = shares.map((s) => s.shares.find((x) => x.chapter === chapter)?.percent ?? 0);
    const weights = shares.map((s) => examWeight(s.exam.id) || 1);
    const wsum = weights.reduce((a, b) => a + b, 0);
    const current = shares
      .filter((s) => s.exam.lecturer === 'Hofheinz')
      .map((s) => s.shares.find((x) => x.chapter === chapter)?.percent ?? 0);
    return {
      chapter,
      mean: values.reduce((acc, v, i) => acc + v * weights[i], 0) / wsum,
      min: Math.min(...values),
      max: Math.max(...values),
      currentMean: mean(current),
    };
  });
}

/** Every occurrence of every task type, in chronological exam order. */
export function occurrences(
  exams: readonly Exam[] = EXAMS_CHRONO,
): ReadonlyMap<string, readonly Occurrence[]> {
  const map = new Map<string, Occurrence[]>();
  const push = (type: string, occurrence: Occurrence) => {
    const list = map.get(type) ?? [];
    list.push(occurrence);
    map.set(type, list);
  };
  for (const exam of exams) {
    for (const task of exam.tasks) {
      for (const part of task.parts) {
        if (part.mode === 'short') {
          for (const item of part.items) {
            push(item.type, {
              exam: exam.id,
              task: task.n,
              part: part.label,
              item: item.n,
              points: item.points,
              stars: 0,
              mode: 'short',
              gist: 'Short question',
              ref: `${exam.id} T${task.n}${part.label}.${item.n}`,
            });
          }
        } else {
          // Points of a multi-type part are split evenly for weighting purposes.
          const share = part.points / part.types.length;
          part.types.forEach((type) =>
            push(type, {
              exam: exam.id,
              task: task.n,
              part: part.label,
              points: share,
              stars: part.stars,
              mode: part.mode,
              gist: part.gist,
              ref: `${exam.id} T${task.n}${part.label}`,
            }),
          );
        }
      }
    }
  }
  return map;
}

export const OCCURRENCES = occurrences();

export interface TypeStats {
  readonly type: TaskType;
  /** Number of exams in which the type appears at least once. */
  readonly examCount: number;
  /** Number of exams of the window (last five years) containing the type. */
  readonly windowCount: number;
  /** Fraction of the window's exams containing the type. */
  readonly presence: number;
  /** Fraction of the current lecturer's exams containing it. */
  readonly currentPresence: number;
  /**
   * Recency-weighted average percent of an exam's points spent on this type
   * (last five years; last three years count 2.5 times).
   */
  readonly meanPercent: number;
  readonly occurrenceCount: number;
  readonly lastSeen: string | undefined;
  /** Seen in at least one of the last four exams. */
  readonly recent: boolean;
}

export function typeStats(): readonly TypeStats[] {
  const totals = new Map(EXAMS_CHRONO.map((e) => [e.id, examTotal(e)]));
  const lastFour = new Set(EXAMS_CHRONO.slice(-4).map((e) => e.id));
  const current = new Set(CURRENT_ERA.map((e) => e.id));
  return TASK_TYPES.map((type) => {
    const occ = OCCURRENCES.get(type.id) ?? [];
    const exams = new Set(occ.map((o) => o.exam));
    const weighted = occ.reduce(
      (sum, o) => sum + (examWeight(o.exam) * 100 * o.points) / (totals.get(o.exam) ?? 1),
      0,
    );
    const chrono = EXAMS_CHRONO.filter((e) => exams.has(e.id));
    const windowCount = [...exams].filter((id) => IN_WINDOW.has(id)).length;
    return {
      type,
      examCount: exams.size,
      windowCount,
      presence: windowCount / WINDOW_SIZE,
      currentPresence:
        current.size === 0 ? 0 : [...current].filter((id) => exams.has(id)).length / current.size,
      meanPercent: weighted / WEIGHT_SUM,
      occurrenceCount: occ.length,
      lastSeen: chrono.at(-1)?.id,
      recent: [...exams].some((id) => lastFour.has(id)),
    };
  }).sort((a, b) => b.meanPercent - a.meanPercent);
}

export interface ModeShares {
  readonly short: number;
  readonly prove: number;
  readonly compute: number;
  readonly construct: number;
}

export function modeShares(exam: Exam): ModeShares {
  const total = examTotal(exam);
  const sums: Record<PartMode, number> = { short: 0, prove: 0, compute: 0, construct: 0 };
  for (const task of exam.tasks) {
    for (const part of task.parts) {
      sums[part.mode] += part.points;
    }
  }
  return {
    short: (100 * sums.short) / total,
    prove: (100 * sums.prove) / total,
    compute: (100 * sums.compute) / total,
    construct: (100 * sums.construct) / total,
  };
}

export function meanModeShares(exams: readonly Exam[]): ModeShares {
  const all = exams.map(modeShares);
  return {
    short: mean(all.map((m) => m.short)),
    prove: mean(all.map((m) => m.prove)),
    compute: mean(all.map((m) => m.compute)),
    construct: mean(all.map((m) => m.construct)),
  };
}

/** Percent of points per difficulty level, over the exams that mark stars. */
export function starShares(exams: readonly Exam[]): readonly { stars: number; percent: number }[] {
  const sums = new Map<number, number>();
  let total = 0;
  for (const exam of exams) {
    for (const task of exam.tasks) {
      for (const part of task.parts) {
        if (part.mode === 'short') continue;
        sums.set(part.stars, (sums.get(part.stars) ?? 0) + part.points);
        total += part.points;
      }
    }
  }
  return [1, 2, 3].map((stars) => ({
    stars,
    percent: total === 0 ? 0 : (100 * (sums.get(stars) ?? 0)) / total,
  }));
}

/** Percent of an exam's points per task type (for the heat map). */
export function typePercentByExam(): ReadonlyMap<string, ReadonlyMap<string, number>> {
  const result = new Map<string, Map<string, number>>();
  const totals = new Map(EXAMS_CHRONO.map((e) => [e.id, examTotal(e)]));
  for (const [type, occ] of OCCURRENCES) {
    const row = new Map<string, number>();
    for (const o of occ) {
      row.set(o.exam, (row.get(o.exam) ?? 0) + (100 * o.points) / (totals.get(o.exam) ?? 1));
    }
    result.set(type, row);
  }
  return result;
}

/** Occurrences of all task types that draw on a given topic (e.g. `3.5`). */
export function occurrencesForTopic(
  topicId: string,
): readonly { type: TaskType; occurrences: readonly Occurrence[] }[] {
  return TASK_TYPES.filter((t) =>
    t.sections.some((s) => s === topicId || s.startsWith(`${topicId}.`)),
  )
    .map((type) => ({ type, occurrences: OCCURRENCES.get(type.id) ?? [] }))
    .filter((entry) => entry.occurrences.length > 0);
}

export function partsOfType(typeId: string): readonly ExamPart[] {
  const parts: ExamPart[] = [];
  for (const exam of EXAMS_CHRONO) {
    for (const task of exam.tasks) {
      for (const part of task.parts) {
        if (part.types.includes(typeId)) parts.push(part);
      }
    }
  }
  return parts;
}

export function taskType(id: string): TaskType | undefined {
  return TASK_TYPE_BY_ID.get(id);
}

/**
 * Exam relevance of a concept: the summed point share of all task types that
 * list it as a key concept (percent of an average exam).
 */
export function conceptRelevance(): ReadonlyMap<string, number> {
  const out = new Map<string, number>();
  for (const s of typeStats()) {
    for (const c of s.type.concepts) out.set(c, (out.get(c) ?? 0) + s.meanPercent);
  }
  return out;
}

/** Exam relevance of a topic (two-level section): types split evenly across their sections. */
export function topicRelevance(): ReadonlyMap<string, number> {
  const out = new Map<string, number>();
  for (const s of typeStats()) {
    const topics = s.type.sections.map((x) => x.split('.').slice(0, 2).join('.'));
    for (const t of topics) out.set(t, (out.get(t) ?? 0) + s.meanPercent / topics.length);
  }
  return out;
}
