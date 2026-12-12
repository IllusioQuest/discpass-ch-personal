/** Content model for past exams and recurring task types. */
import type { ChapterNumber } from '../course/model';

export type Session = 'winter' | 'summer';
export type PartMode = 'short' | 'prove' | 'compute' | 'construct';

export interface ShortItem {
  readonly n: number;
  readonly points: number;
  /** Task type id. */
  readonly type: string;
}

export interface ExamPart {
  /** Part label as printed: `a`, `b`, … */
  readonly label: string;
  readonly points: number;
  /** Difficulty stars 1–3; 0 if the exam did not mark it. */
  readonly stars: number;
  readonly mode: PartMode;
  /** Task type ids, most important first. */
  readonly types: readonly string[];
  /** A few words in our own phrasing — never the task text. */
  readonly gist: string;
  /** Individual short questions (only for mode `short`). */
  readonly items: readonly ShortItem[];
}

export interface ExamTask {
  readonly n: number;
  /** The heading of the exam task (a topic name). */
  readonly title: string;
  readonly points: number;
  readonly parts: readonly ExamPart[];
}

export interface Exam {
  /** VIS naming: semester of the course, e.g. `HS25` (exam held Jan 2026). */
  readonly id: string;
  readonly session: Session;
  /** Exam date, ISO. */
  readonly date: string;
  readonly lecturer: 'Maurer' | 'Hofheinz';
  readonly tasks: readonly ExamTask[];
}

export interface TaskType {
  readonly id: string;
  readonly title: string;
  readonly chapter: ChapterNumber;
  /** Script sections this type draws on (cited). */
  readonly sections: readonly string[];
  /** Key concept ids (definitions/results to have ready). */
  readonly concepts: readonly string[];
  readonly summary: string;
  readonly recipe: readonly string[];
  readonly pitfalls: readonly string[];
  /** Route segment of the matching interactive lab, if any. */
  readonly lab?: string;
  /** Id of the matching practice drill, if any. */
  readonly drill?: string;
}

/** One occurrence of a task type in an exam (a part or a short question). */
export interface Occurrence {
  readonly exam: string;
  readonly task: number;
  readonly part: string;
  /** Short-question number within the part, if any. */
  readonly item?: number;
  readonly points: number;
  readonly stars: number;
  readonly mode: PartMode;
  readonly gist: string;
  /** "HS25 T2b" or "HS25 T2a.3". */
  readonly ref: string;
}
