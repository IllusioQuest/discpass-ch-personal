/**
 * Personal notes by the TA, shown on the landing page.
 *
 * Written by hand, never generated: experiences, tips and tricks for the
 * exam. `body` is a list of paragraphs; each may use `$…$` for math (rendered
 * with KaTeX) like the rest of the site's rich text.
 *
 * Example entry:
 *   { id: 'first-week', title: 'How I would start', date: '2026-09-21', body: ['…', '…'] }
 */
export interface PersonalNote {
  /** Stable id, used as the anchor `#note-<id>`. */
  readonly id: string;
  readonly title: string;
  /** ISO date (YYYY-MM-DD). */
  readonly date: string;
  readonly body: readonly string[];
}

/** Newest first. */
export const PERSONAL_NOTES: readonly PersonalNote[] = [];
