/** Content model for the script structure and the concept graph. */

export type ChapterNumber = 2 | 3 | 4 | 5 | 6;

export interface ScriptSection {
  /** Script numbering, e.g. `3.5` or `3.5.2` (chapters are `3`). */
  readonly id: string;
  readonly title: string;
  /** Printed page number in the HS24 edition. */
  readonly page: number;
  /** Marked with ∗ in the script: not exam material. */
  readonly starred?: boolean;
}

export type ConceptKind = 'definition' | 'theorem' | 'lemma' | 'corollary';

export interface ConceptSeed {
  /** Stable id: `def-3.23`, `thm-3.11`, `lem-3.9`, `cor-3.20`. */
  readonly id: string;
  readonly kind: ConceptKind;
  /** Number as printed in the script, e.g. `3.23`. */
  readonly number: string;
  /** Deepest script (sub)section containing the item. */
  readonly section: string;
  /** Short original label. */
  readonly label: string;
  /** Direct prerequisites (concept ids). */
  readonly deps: readonly string[];
  readonly starred?: boolean;
}

export interface Concept extends ConceptSeed {
  /** Paraphrased statement with `$…$` inline math. */
  readonly statement: string;
  /** "Definition 3.23" — the citation shown everywhere. */
  readonly citation: string;
  readonly chapter: ChapterNumber;
  /** Two-level section id (`3.5`) used for grouping. */
  readonly topic: string;
  /** Concepts that list this one as a prerequisite (derived). */
  readonly usedBy: readonly string[];
}
