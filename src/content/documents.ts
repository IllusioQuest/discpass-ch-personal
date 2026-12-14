/**
 * Manifest of the course documents committed to `public/documents/`.
 *
 * Publishing is PR-based (ADR-0010): drop the file into
 * `public/documents/hs26/` using the filename convention
 * `YYYY-MM-DD_weekNN_topic.pdf`, add one entry below, squash-merge. CI checks
 * both directions — every entry points at a file that exists, every file has an
 * entry (`tools/documents-manifest.spec.ts`).
 *
 * Only material the maintainer has the right to publish belongs here
 * (CLAUDE.md, content rights).
 */

/** Current teaching term. Documents of past terms keep their own folder. */
export const TERM = 'hs26' as const;

/** Path prefix, relative to the deployed site root, for this term's files. */
export const DOCUMENT_ROOT = `documents/${TERM}/` as const;

/**
 * Filename convention enforced by CI: `YYYY-MM-DD_weekNN_topic.pdf`, where the
 * date is the session date and `NN` the teaching week, both zero-padded.
 */
export const FILENAME_PATTERN = /^(\d{4}-\d{2}-\d{2})_week(\d{2})_[a-z0-9-]+\.(pdf|html)$/;

export type DocumentKind = 'slides' | 'notes' | 'summary' | 'sheet' | 'other';

export interface CourseDocument {
  /** Stable slug; used in URLs and progress keys, never renamed. */
  readonly id: string;
  readonly title: string;
  /** Teaching week (1–14) the document belongs to. */
  readonly week: number;
  /** Date of the exercise session, `YYYY-MM-DD`. */
  readonly sessionDate: string;
  readonly kind: DocumentKind;
  /** Path relative to the site root, e.g. `documents/hs26/2026-09-16_week01_intro.pdf`. */
  readonly file: string;
  /** One line on what the document covers; shown under the title. */
  readonly summary?: string;
  /** Script sections the session covered, e.g. `['3.3', '3.4']`. */
  readonly covers?: readonly string[];
  /**
   * Set when someone other than the maintainer made the document (e.g. a TA
   * who took over a session). Shown as a credit; such documents are published
   * with their author's consent, unchanged apart from removing lecturer photos,
   * and are not covered by the MIT licence.
   */
  readonly author?: string;
}

/**
 * The manifest. Newest entries may be appended anywhere — the hub sorts by
 * week and session date, so ordering here is not load-bearing.
 */
export const COURSE_DOCUMENTS: readonly CourseDocument[] = [
  {
    id: 'week01-slides',
    title: 'Session 1 — Introduction, propositional logic',
    week: 1,
    sessionDate: '2026-09-21',
    kind: 'slides',
    file: `${DOCUMENT_ROOT}2026-09-21_week01_intro-propositional-logic.pdf`,
    summary: 'Organisation, exam format, first steps in propositional logic.',
    covers: ['2.1', '2.2', '2.3'],
  },
  {
    id: 'week02-slides',
    title: 'Session 2 — Logic',
    week: 2,
    sessionDate: '2026-09-28',
    kind: 'slides',
    file: `${DOCUMENT_ROOT}2026-09-28_week02_logic.pdf`,
    summary: 'Logical consequence, tautologies, satisfiability, quantifiers.',
    covers: ['2.3', '2.4'],
  },
  {
    id: 'week03-slides',
    title: 'Session 3 — Predicate logic & proof patterns',
    week: 3,
    sessionDate: '2026-10-05',
    kind: 'slides',
    file: `${DOCUMENT_ROOT}2026-10-05_week03_predicate-logic-proof-patterns.pdf`,
    summary: 'Predicates and quantifiers, proof patterns, oral-interview tips.',
    covers: ['2.4', '2.5', '2.6'],
  },
  {
    id: 'week04-slides',
    title: 'Session 4 — Sets',
    week: 4,
    sessionDate: '2026-10-12',
    kind: 'slides',
    file: `${DOCUMENT_ROOT}2026-10-12_week04_sets.pdf`,
    summary: 'Sets, power sets, Cartesian products, pigeonhole.',
    covers: ['2.6', '3.1', '3.2'],
  },
  {
    id: 'week05-slides',
    title: 'Session 5 — Relations',
    week: 5,
    sessionDate: '2026-10-19',
    kind: 'slides',
    file: `${DOCUMENT_ROOT}2026-10-19_week05_relations.pdf`,
    summary: 'Relations, composition, closures, equivalence relations.',
    covers: ['3.3', '3.4'],
  },
  {
    id: 'week06-slides',
    title: 'Session 6 — Partial orders, functions, countability',
    week: 6,
    sessionDate: '2026-10-26',
    kind: 'slides',
    file: `${DOCUMENT_ROOT}2026-10-26_week06_posets-functions-countability.pdf`,
    summary: 'Posets, Hasse diagrams, functions, countable and uncountable sets.',
    covers: ['3.5', '3.6', '3.7'],
  },
  {
    id: 'week06-cantor',
    title: 'Cantor\u2019s theorem — worked solution',
    week: 6,
    sessionDate: '2026-10-26',
    kind: 'notes',
    file: `${DOCUMENT_ROOT}2026-10-26_week06_cantors-theorem.html`,
    summary: 'Interactive write-up of the diagonal argument.',
    covers: ['3.7'],
  },
  {
    id: 'week07-slides',
    title: 'Session 7 — Number theory',
    week: 7,
    sessionDate: '2026-11-02',
    kind: 'slides',
    file: `${DOCUMENT_ROOT}2026-11-02_week07_number-theory.pdf`,
    summary: 'Divisibility, gcd, congruences, modular inverses, CRT.',
    covers: ['4.2', '4.3', '4.5'],
  },
  {
    id: 'week07-crt',
    title: 'CRT — a recipe',
    week: 7,
    sessionDate: '2026-11-02',
    kind: 'summary',
    file: `${DOCUMENT_ROOT}2026-11-02_week07_crt-recipe.pdf`,
    summary: 'Step-by-step scheme for solving systems of congruences.',
    covers: ['4.5'],
  },
  {
    id: 'week08-slides',
    title: 'Session 8 — Groups',
    week: 8,
    sessionDate: '2026-11-09',
    kind: 'slides',
    file: `${DOCUMENT_ROOT}2026-11-09_week08_groups.pdf`,
    summary: 'Monoids, groups, homomorphisms, subgroups, orders, Lagrange.',
    covers: ['5.1', '5.2', '5.3'],
  },
  {
    id: 'week09-slides',
    title: 'Session 9 — ℤ*ₘ, RSA, rings',
    week: 9,
    sessionDate: '2026-11-16',
    kind: 'slides',
    file: `${DOCUMENT_ROOT}2026-11-16_week09_zm-rsa-rings.pdf`,
    summary: 'Euler\u2019s function, Diffie–Hellman, RSA, rings and fields.',
    covers: ['5.3', '5.4', '5.5'],
  },
  {
    id: 'week09-rsa',
    title: 'Correctness of RSA — formal proof',
    week: 9,
    sessionDate: '2026-11-16',
    kind: 'notes',
    file: `${DOCUMENT_ROOT}2026-11-16_week09_rsa-correctness.pdf`,
    summary: 'Full proof that RSA decryption inverts encryption.',
    covers: ['5.4'],
  },
  {
    id: 'week10-slides',
    title: 'Session 10 — Polynomials & finite fields',
    week: 10,
    sessionDate: '2026-11-23',
    kind: 'slides',
    file: `${DOCUMENT_ROOT}2026-11-23_week10_polynomials-finite-fields.pdf`,
    summary: 'Polynomial rings, division, irreducibility, computing modulo m(x), finite fields.',
    covers: ['5.5', '5.6', '5.7', '5.8'],
  },
  {
    id: 'week11-slides',
    title: 'Session 11 — Codes, proof systems, logic',
    week: 11,
    sessionDate: '2026-11-30',
    kind: 'slides',
    file: `${DOCUMENT_ROOT}2026-11-30_week11_codes-proof-systems-logic.pdf`,
    summary: 'Error-correcting codes, proof systems, syntax and semantics, calculi.',
    covers: ['5.9', '6.2', '6.3', '6.4'],
  },
  {
    id: 'week12-slides',
    title: 'Session 12 — Propositional & predicate logic',
    week: 12,
    sessionDate: '2026-12-07',
    kind: 'slides',
    file: `${DOCUMENT_ROOT}2026-12-07_week12_propositional-predicate-logic.pdf`,
    summary:
      'Diego Strebel took over this session. Truth assignments, CNF/DNF and how to convert, predicate logic semantics, prenex form.',
    covers: ['6.5', '6.6'],
    author: 'Diego Strebel',
  },
  {
    id: 'week13-slides',
    title: 'Session 13 — Logical calculi & resolution',
    week: 13,
    sessionDate: '2026-12-14',
    kind: 'slides',
    file: `${DOCUMENT_ROOT}2026-12-14_week13_logical-calculi.pdf`,
    summary:
      'Christmas special. Derivation rules, soundness and completeness, the resolution calculus, the barber of Zurich; then exam preparation.',
    covers: ['6.4', '6.5', '6.6'],
  },
  {
    id: 'week13-exam-tips',
    title: 'Exam tips',
    week: 13,
    sessionDate: '2026-12-14',
    kind: 'slides',
    file: `${DOCUMENT_ROOT}2026-12-14_week13_exam-tips.pdf`,
    summary:
      'The exam part of session 13 on its own: how to practise, studying smart, the cheat sheet and an exam-day checklist.',
  },
];

/** Human-readable label for a document kind. */
export const DOCUMENT_KIND_LABEL: Readonly<Record<DocumentKind, string>> = {
  slides: 'Slides',
  notes: 'Notes',
  summary: 'Summary',
  sheet: 'Sheet',
  other: 'Document',
};

export interface DocumentWeek {
  readonly week: number;
  /** Latest session date within the week, `YYYY-MM-DD`. */
  readonly latestSessionDate: string;
  readonly documents: readonly CourseDocument[];
}

/**
 * Groups documents by teaching week, newest week first and, within a week,
 * newest session first. Pure: the same input always yields the same order.
 */
export function groupByWeek(
  documents: readonly CourseDocument[] = COURSE_DOCUMENTS,
): readonly DocumentWeek[] {
  const byWeek = new Map<number, CourseDocument[]>();
  for (const document of documents) {
    const bucket = byWeek.get(document.week);
    if (bucket) {
      bucket.push(document);
    } else {
      byWeek.set(document.week, [document]);
    }
  }

  return [...byWeek.entries()]
    .map(([week, bucket]) => {
      const sorted = [...bucket].sort(
        (a, b) => compareDesc(a.sessionDate, b.sessionDate) || a.title.localeCompare(b.title),
      );
      return {
        week,
        latestSessionDate: sorted.reduce(
          (latest, document) => (document.sessionDate > latest ? document.sessionDate : latest),
          sorted[0]?.sessionDate ?? '',
        ),
        documents: sorted,
      };
    })
    .sort((a, b) => b.week - a.week);
}

function compareDesc(a: string, b: string): number {
  return a < b ? 1 : a > b ? -1 : 0;
}

/**
 * Official exercise sheets of the current term (problem statements only),
 * committed in `public/sheets/hs26/` as `exercise-NN.pdf`. Master solutions
 * are never committed or published; `tools/exercise-sheets.spec.ts` enforces
 * the file names and the manifest in CI.
 */
export interface ExerciseSheet {
  readonly n: number;
  readonly topics: string;
  readonly covers: readonly string[];
}

export const SHEET_ROOT = 'sheets/hs26/' as const;

export const EXERCISE_SHEETS: readonly ExerciseSheet[] = [
  {
    n: 1,
    topics: 'Proofs, propositional logic, function tables',
    covers: ['2.2', '2.3'],
  },
  {
    n: 2,
    topics: 'Logical consequence, satisfiability, quantifiers',
    covers: ['2.3', '2.4'],
  },
  { n: 3, topics: 'Predicate logic, proof patterns', covers: ['2.4', '2.6'] },
  { n: 4, topics: 'Pigeonhole, sets, power sets', covers: ['2.6', '3.2'] },
  { n: 5, topics: 'Relations, equivalence relations', covers: ['3.3', '3.4'] },
  {
    n: 6,
    topics: 'Partial orders, Hasse diagrams, lexicographic order, uncountability',
    covers: ['3.5', '3.6', '3.7'],
  },
  {
    n: 7,
    topics: 'gcd, congruences, modular arithmetic, CRT',
    covers: ['4.2', '4.5'],
  },
  { n: 8, topics: 'Groups, homomorphisms, conjugacy', covers: ['5.2', '5.3'] },
  {
    n: 9,
    topics: 'Diffie–Hellman, ℤ*ₘ, RSA, rings',
    covers: ['4.6', '5.3', '5.4', '5.5'],
  },
  {
    n: 10,
    topics: 'Polynomials over fields, F[x]ₘ₍ₓ₎, secret sharing',
    covers: ['5.6', '5.7', '5.8'],
  },
  {
    n: 11,
    topics: 'Error-correcting codes, proof systems',
    covers: ['5.9', '6.2'],
  },
  {
    n: 12,
    topics: 'CNF/DNF, free variables, interpretations',
    covers: ['6.5', '6.6'],
  },
  {
    n: 13,
    topics: 'Tautologies, prenex form, calculi, resolution',
    covers: ['6.4', '6.5', '6.6'],
  },
];

/** Only the sheets themselves are published, never the master solutions. */
export function sheetFile(n: number): string {
  return `${SHEET_ROOT}exercise-${String(n).padStart(2, '0')}.pdf`;
}
