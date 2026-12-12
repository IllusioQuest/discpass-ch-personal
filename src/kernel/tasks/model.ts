/**
 * Generated exam-style tasks: multi-part problems with a complete worked
 * solution, reproducible from (generator id, seed). They are not auto-graded —
 * students write their own solution and compare — but every solution is
 * computed by the kernel, never written by hand or by a model.
 *
 * All text is `$…$` rich text; `tex` fields are display math.
 */
import type { Rng } from '../core';

export interface ChainLine {
  readonly tex: string;
  /** Justification shown next to the line. Rich text. */
  readonly why?: string;
}

export type Block =
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'math'; readonly tex: string }
  /** An equivalence chain: line 1 is the start, every further line is `≡ …`. */
  | { readonly kind: 'chain'; readonly rel?: string; readonly lines: readonly ChainLine[] }
  /** A table of rich-text cells. */
  | {
      readonly kind: 'table';
      readonly head: readonly string[];
      readonly rows: readonly (readonly string[])[];
    }
  /** A Hasse diagram: element labels (TeX), level of each element, cover edges. */
  | {
      readonly kind: 'hasse';
      readonly labels: readonly string[];
      readonly levels: readonly number[];
      readonly edges: readonly (readonly [number, number])[];
    };

export interface TaskPart {
  readonly label: string;
  readonly prompt: readonly Block[];
  readonly solution: readonly Block[];
}

/**
 * Difficulty of a generated task, shown as Easy / Exam level / Impossible.
 * `medium` is calibrated to a typical exam part; `very-easy` is clearly
 * smaller, `hard` larger. (The ids are kept stable for existing links.)
 */
export type Level = 'very-easy' | 'medium' | 'hard';

export const LEVELS: readonly {
  readonly id: Level;
  readonly label: string;
  readonly hint: string;
}[] = [
  { id: 'very-easy', label: 'Easy', hint: 'Warm-up: clearly smaller than in the exam.' },
  { id: 'medium', label: 'Exam level', hint: 'About the size of a typical exam part.' },
  { id: 'hard', label: 'Impossible', hint: 'Harder than any exam part. For the ambitious.' },
];

export const isLevel = (x: unknown): x is Level => LEVELS.some((l) => l.id === x);

/** Picks the value for a level. */
export const byLevel = <T>(level: Level, values: Readonly<Record<Level, T>>): T => values[level];

/** Index of a level: 0 (easy) … 2 (impossible). */
export const levelIndex = (level: Level): number => LEVELS.findIndex((l) => l.id === level);

export interface GeneratedTask {
  readonly generator: string;
  readonly seed: number;
  readonly level: Level;
  readonly intro: readonly Block[];
  readonly parts: readonly TaskPart[];
}

export interface TaskGenerator {
  readonly id: string;
  readonly title: string;
  readonly chapter: 2 | 3 | 4 | 5 | 6;
  /** Task types (ids from the catalogue) this generator trains. */
  readonly taskTypes: readonly string[];
  /** One sentence on what the generated tasks ask. */
  readonly blurb: string;
  /** Levels offered for this generator (default: all four). Must include `medium`. */
  readonly levels?: readonly Level[];
  /** Per-generator names and hints for levels, overriding `LEVELS`. */
  readonly levelText?: Partial<Record<Level, { readonly label: string; readonly hint: string }>>;
  /** Builds the task. Must only use `rng` for randomness. */
  readonly generate: (rng: Rng, seed: number, level: Level) => Omit<GeneratedTask, 'level'>;
}

export const text = (t: string): Block => ({ kind: 'text', text: t });
export const math = (tex: string): Block => ({ kind: 'math', tex });
export const table = (head: readonly string[], rows: readonly (readonly string[])[]): Block => ({
  kind: 'table',
  head,
  rows,
});
export const chain = (lines: readonly ChainLine[], rel = '\\equiv'): Block => ({
  kind: 'chain',
  rel,
  lines,
});

/** The levels a generator offers, with their (possibly overridden) names. */
export function levelsOf(
  g: TaskGenerator,
): readonly { readonly id: Level; readonly label: string; readonly hint: string }[] {
  return LEVELS.filter((l) => !g.levels || g.levels.includes(l.id)).map((l) => ({
    ...l,
    ...(g.levelText?.[l.id] ?? {}),
  }));
}
