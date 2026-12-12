/**
 * The course index: chapters, topics (two-level sections) and the concept
 * graph with derived fields. Everything here is computed once from the typed
 * seed data and is pure.
 */
import { CONCEPT_SEEDS } from './concepts';
import type { ChapterNumber, Concept, ConceptKind, ScriptSection } from './model';
import { SCRIPT_SECTIONS } from './sections';
import { STATEMENTS } from './statements';

export interface Chapter {
  readonly n: ChapterNumber;
  readonly title: string;
  readonly short: string;
  /** CSS custom property holding the chapter colour. */
  readonly color: string;
}

export const CHAPTERS: readonly Chapter[] = [
  {
    n: 2,
    title: 'Mathematical Reasoning, Proofs, and a First Approach to Logic',
    short: 'Proofs & Logic I',
    color: 'var(--ch2)',
  },
  { n: 3, title: 'Sets, Relations, and Functions', short: 'Sets & Relations', color: 'var(--ch3)' },
  { n: 4, title: 'Number Theory', short: 'Number Theory', color: 'var(--ch4)' },
  { n: 5, title: 'Algebra', short: 'Algebra', color: 'var(--ch5)' },
  { n: 6, title: 'Logic', short: 'Logic II', color: 'var(--ch6)' },
];

export const CHAPTER_BY_N: ReadonlyMap<ChapterNumber, Chapter> = new Map(
  CHAPTERS.map((c) => [c.n, c]),
);

const KIND_WORD: Readonly<Record<ConceptKind, string>> = {
  definition: 'Definition',
  theorem: 'Theorem',
  lemma: 'Lemma',
  corollary: 'Corollary',
};

export const SECTION_BY_ID: ReadonlyMap<string, ScriptSection> = new Map(
  SCRIPT_SECTIONS.map((s) => [s.id, s]),
);

/** `3.5.2` → `3.5`; `3.6` → `3.6`. */
export function topicOf(sectionId: string): string {
  return sectionId.split('.').slice(0, 2).join('.');
}

export function chapterOf(sectionId: string): ChapterNumber {
  return Number(sectionId.split('.')[0]) as ChapterNumber;
}

function buildConcepts(): readonly Concept[] {
  const usedBy = new Map<string, string[]>();
  for (const seed of CONCEPT_SEEDS) {
    for (const dep of seed.deps) {
      const list = usedBy.get(dep) ?? [];
      list.push(seed.id);
      usedBy.set(dep, list);
    }
  }
  return CONCEPT_SEEDS.map((seed) => ({
    ...seed,
    statement: STATEMENTS.get(seed.id) ?? seed.label,
    citation: `${KIND_WORD[seed.kind]} ${seed.number}`,
    chapter: chapterOf(seed.section),
    topic: topicOf(seed.section),
    usedBy: usedBy.get(seed.id) ?? [],
  }));
}

export const CONCEPTS: readonly Concept[] = buildConcepts();
export const CONCEPT_BY_ID: ReadonlyMap<string, Concept> = new Map(CONCEPTS.map((c) => [c.id, c]));

export interface Topic {
  /** Two-level section id, e.g. `3.5`. */
  readonly id: string;
  readonly title: string;
  readonly chapter: ChapterNumber;
  readonly page: number;
  readonly starred: boolean;
  readonly subsections: readonly ScriptSection[];
  readonly concepts: readonly Concept[];
}

function buildTopics(): readonly Topic[] {
  const topics: Topic[] = [];
  for (const section of SCRIPT_SECTIONS) {
    const depth = section.id.split('.').length;
    const chapter = Number(section.id.split('.')[0]);
    if (depth !== 2 || chapter < 2) {
      continue;
    }
    topics.push({
      id: section.id,
      title: section.title,
      chapter: chapter as ChapterNumber,
      page: section.page,
      starred: section.starred ?? false,
      subsections: SCRIPT_SECTIONS.filter((s) => s.id.startsWith(`${section.id}.`)),
      concepts: CONCEPTS.filter((c) => c.topic === section.id),
    });
  }
  return topics;
}

export const TOPICS: readonly Topic[] = buildTopics();
export const TOPIC_BY_ID: ReadonlyMap<string, Topic> = new Map(TOPICS.map((t) => [t.id, t]));

/** "§3.5.2 Hasse Diagrams" style label for any section id. */
export function sectionLabel(id: string): string {
  const section = SECTION_BY_ID.get(id);
  return section ? `§${id} ${section.title}` : `§${id}`;
}

/** All prerequisites of a concept, transitively, nearest first. */
export function ancestorsOf(id: string): readonly string[] {
  const seen = new Set<string>();
  const queue = [...(CONCEPT_BY_ID.get(id)?.deps ?? [])];
  while (queue.length > 0) {
    const next = queue.shift() as string;
    if (seen.has(next)) {
      continue;
    }
    seen.add(next);
    queue.push(...(CONCEPT_BY_ID.get(next)?.deps ?? []));
  }
  return [...seen];
}

/** All concepts that build on a concept, transitively. */
export function descendantsOf(id: string): readonly string[] {
  const seen = new Set<string>();
  const queue = [...(CONCEPT_BY_ID.get(id)?.usedBy ?? [])];
  while (queue.length > 0) {
    const next = queue.shift() as string;
    if (seen.has(next)) {
      continue;
    }
    seen.add(next);
    queue.push(...(CONCEPT_BY_ID.get(next)?.usedBy ?? []));
  }
  return [...seen];
}
