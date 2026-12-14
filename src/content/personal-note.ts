/**
 * The TA's personal note on the landing page: one letter to the students,
 * written by hand and never generated. The section stays hidden until
 * `intro`, `tips` or `closing` contains text.
 *
 * Every string is one paragraph (or one tip) and may use `$…$` for math,
 * rendered with KaTeX like the rest of the site. In single-quoted strings
 * write backslashes twice ('$\\rho^*$'); use double quotes for text with an
 * apostrophe ("don't").
 */
export interface PersonalNote {
  /** Heading of the section. */
  readonly title: string;
  /** Opening paragraphs: what this site is for and how to use it. */
  readonly intro: readonly string[];
  /** Heading above the tips. */
  readonly tipsTitle: string;
  /** Tips and tricks for the exam, shown as a numbered list. */
  readonly tips: readonly string[];
  /** Optional link under the tips to a document, by its id in `documents.ts`. */
  readonly tipsLink?: { readonly text: string; readonly document: string };
  /** Closing paragraphs: good luck, find your own rhythm, … */
  readonly closing: readonly string[];
  /** Shown as "— Dario". */
  readonly signature: string;
  /** Date of the last edit (YYYY-MM-DD), shown under the note. Optional. */
  readonly updated?: string;
}

export const PERSONAL_NOTE: PersonalNote = {
  title: 'Before you start',
  intro: [
    "I'm glad to see you here! This website intends to give you an overview of what is to be expected from you in the exam. You can even put your knowledge to the test with an infinite supply of tasks!",
    'Keep in mind that this website is not designed to be the only study help, but rather an addition. You can find many other great resources on the Materials page.',
    'In case you find any mistakes: They are of course just to test your knowledge :) Feel free to send me a message though!',
  ],
  tipsTitle: 'My tips for the exam',
  tips: ['You can find all of them in my week 13 slide deck!'],
  tipsLink: { text: 'Exam tips (PDF)', document: 'week13-exam-tips' },
  closing: ['I wish you the best of luck in the exam, I truly believe in you!'],
  signature: 'Dario:)',
};

/** Whether there is anything to show yet. */
export function hasPersonalNote(note: PersonalNote = PERSONAL_NOTE): boolean {
  return note.intro.length + note.tips.length + note.closing.length > 0;
}
