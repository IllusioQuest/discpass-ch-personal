/**
 * Search and sharing metadata: a title and description for every URL, and
 * the list of URLs for `public/sitemap.xml` (kept in sync by
 * `tools/seo.spec.ts`). Link previews (WhatsApp, Signal, …) do not run
 * JavaScript and only see the static tags in `src/index.html`; search
 * engines render the page and see these per-page values.
 */
import { TASK_GENERATOR_BY_ID, TASK_GENERATORS } from '@kernel/tasks';
import { TOPIC_BY_ID, TOPICS } from './course';
import { TASK_TYPE_BY_ID, TASK_TYPES } from './exams/task-types';
import { LABS } from './labs';
import { plainText } from './plain-text';

export const SITE_URL = 'https://discpass.ch';
export const SITE_NAME = 'discpass.ch';

export const DEFAULT_DESCRIPTION =
  'Exam preparation for Diskrete Mathematik at ETH Zürich: analytics of all past exams, recurring task types with recipes, a concept map of the script, generated practice and interactive labs.';

export interface PageMeta {
  /** Full document title. */
  readonly title: string;
  readonly description: string;
}

const STATIC: Readonly<Record<string, PageMeta>> = {
  '/': {
    title: 'discpass.ch — Diskrete Mathematik exam prep (ETH Zürich)',
    description: DEFAULT_DESCRIPTION,
  },
  '/exams': {
    title: 'Exam analytics — what the Diskrete Mathematik exam asks',
    description:
      'Points per chapter and task type across all past Diskrete Mathematik exams at ETH Zürich, weighted towards recent exams, with links to each exam on VIS.',
  },
  '/tasks': {
    title: 'Task types — recurring Diskrete Mathematik exam tasks',
    description:
      'Every recurring kind of exam task in Diskrete Mathematik, with a recipe, common pitfalls, the results you need and all past occurrences.',
  },
  '/map': {
    title: 'Concept map — how the Diskrete Mathematik script fits together',
    description:
      'All numbered definitions and theorems of the Diskrete Mathematik script as a dependency graph per chapter, shaded by exam weight.',
  },
  '/topics': {
    title: 'Topics — every section of the Diskrete Mathematik script',
    description:
      'One page per section of the Diskrete Mathematik script: exam occurrences, concepts, session slides, exercise sheets and labs.',
  },
  '/practice': {
    title: 'Practice — unlimited Diskrete Mathematik exercises',
    description:
      'Generated exam-style tasks with worked solutions and short questions checked by computation, at three levels: easy, exam level and impossible.',
  },
  '/labs': {
    title: 'Labs — interactive Diskrete Mathematik tools',
    description:
      'Relation explorer, group explorer, finite-field workbench, resolution proof builder and more: experiment and get every verdict explained.',
  },
  '/materials': {
    title: 'Materials — links, slides and exercise sheets',
    description:
      'Useful links for Diskrete Mathematik, exercise-session slides of group W and the HS26 exercise sheets.',
  },
  '/about': {
    title: 'About & disclaimer — discpass.ch',
    description:
      'Who runs discpass.ch, how it is built, what it is not, and how to contribute. Open source under the MIT license.',
  },
};

const suffix = (s: string) => `${s} — ${SITE_NAME}`;
const clip = (s: string, n = 200) => (s.length <= n ? s : `${s.slice(0, n - 1).trimEnd()}…`);

/**
 * Metadata for a path (no query string, no trailing slash except `/`), or
 * `undefined` for unknown paths.
 */
export function pageMeta(path: string): PageMeta | undefined {
  if (STATIC[path]) return STATIC[path];
  const [, section, id, extra] = path.split('/');
  if (section === 'tasks' && id && !extra) {
    const t = TASK_TYPE_BY_ID.get(id);
    return t && { title: suffix(plainText(t.title)), description: clip(plainText(t.summary)) };
  }
  if (section === 'topics' && id && !extra) {
    const t = TOPIC_BY_ID.get(id);
    return (
      t && {
        title: suffix(`§${t.id} ${t.title}`),
        description: `§${t.id} ${t.title} in Diskrete Mathematik: exam tasks, definitions and theorems, session slides and exercise sheets for this section of the script.`,
      }
    );
  }
  if (section === 'labs' && id && !extra) {
    const l = LABS.find((x) => x.id === id);
    return l && { title: suffix(plainText(l.title)), description: clip(plainText(l.blurb)) };
  }
  if (section === 'practice' && id === 'tasks' && extra) {
    const g = TASK_GENERATOR_BY_ID.get(extra);
    return (
      g && {
        title: suffix(`${plainText(g.title)} — practice`),
        description: clip(
          `${plainText(g.blurb)} Generated with a full worked solution, at three levels.`,
        ),
      }
    );
  }
  return undefined;
}

/** Every indexable path, for the sitemap. */
export function sitemapPaths(): readonly string[] {
  return [
    ...Object.keys(STATIC),
    ...TASK_TYPES.map((t) => `/tasks/${t.id}`),
    ...TOPICS.map((t) => `/topics/${t.id}`),
    ...LABS.map((l) => `/labs/${l.id}`),
    ...TASK_GENERATORS.map((g) => `/practice/tasks/${g.id}`),
  ];
}
