import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CHAPTERS } from '@content/course';
import { TASK_TYPE_BY_ID } from '@content/exams/task-types';
import { DRILLS, makeExercise, type Exercise, type Feedback } from '@kernel/drills';
import { TASK_GENERATORS } from '@kernel/tasks';
import { Celebration } from '../../services/celebration';
import { NOTIZEN_HOME } from '../../services/notizen-sync';
import { PracticeProgress } from '../../services/practice-progress';
import { ChapterChip } from '../../ui/chapter-chip/chapter-chip';
import { MathTex } from '../../ui/math/math';
import { ProgressBadge, tileClass } from '../../ui/progress-badge/progress-badge';
import { RichText } from '../../ui/rich-text/rich-text';

/** Seeds come from a simple counter mixed with a session salt — the kernel itself never draws randomness. */
function nextSeed(previous: number): number {
  return ((previous * 1103515245 + 12345) >>> 0) % 2147483647 || 1;
}

/** A new random seed; the app may use Math.random, the kernel never does. */
function freshSeed(): number {
  return 1 + Math.floor(Math.random() * 2147483646);
}

/** Milestones of a streak of first-try correct answers. */
export function streakMessage(streak: number): string | undefined {
  const fixed: Record<number, string> = {
    3: 'Three in a row 🔥',
    5: 'Five in a row. Euler would nod.',
    10: 'Ten in a row. ∀ questions ∃ you.',
    20: 'Twenty. Is this a proof by induction?',
  };
  return (
    fixed[streak] ??
    (streak > 20 && streak % 10 === 0 ? `${streak} in a row. Legendary.` : undefined)
  );
}

/** Varied praise, picked by the question's seed (stable for a shared link). */
export const PRAISE = [
  'Correct',
  'Correct ∎',
  'Correct. The kernel agrees.',
  'Correct, nicely done',
  'Correct. Q.E.D.',
  'Correct, clean',
] as const;

@Component({
  selector: 'app-practice',
  imports: [RouterLink, ChapterChip, MathTex, ProgressBadge, RichText],
  templateUrl: './practice.html',
})
export class Practice {
  /** Query params (router input binding). */
  readonly drill = input<string>();
  readonly seed = input<string>();

  private readonly router = inject(Router);
  private readonly celebration = inject(Celebration);
  private readonly injector = inject(Injector);
  private readonly answerInput = viewChild<ElementRef<HTMLInputElement>>('answerInput');
  private readonly nextButton = viewChild<ElementRef<HTMLButtonElement>>('nextButton');
  /** Set by "Next question": the new question's input gets the focus once it is shown. */
  private focusOnLoad = false;
  protected readonly progress = inject(PracticeProgress);
  protected readonly tileClass = tileClass;
  protected readonly notizenHome = NOTIZEN_HOME;
  protected readonly drills = DRILLS;
  protected readonly generators = TASK_GENERATORS;
  protected readonly chapters = CHAPTERS;

  protected readonly current = signal<Exercise | undefined>(undefined);
  protected readonly answer = signal('');
  protected readonly multi = signal<ReadonlySet<string>>(new Set());
  /** Pairs picked in the grid, as "a,b" keys. */
  protected readonly pairSel = signal<ReadonlySet<string>>(new Set());
  protected readonly feedback = signal<Feedback | undefined>(undefined);
  protected readonly showSolution = signal(false);
  protected readonly score = signal({ correct: 0, attempted: 0 });
  protected readonly streak = signal(0);

  protected readonly praise = computed(() => PRAISE[(this.current()?.seed ?? 0) % PRAISE.length]);
  protected readonly taskType = computed(() => {
    const ex = this.current();
    const d = DRILLS.find((x) => x.id === ex?.drill);
    return d ? TASK_TYPE_BY_ID.get(d.taskType) : undefined;
  });
  protected readonly drillMeta = computed(() => DRILLS.find((d) => d.id === this.current()?.drill));

  constructor() {
    effect(() => {
      const id = this.drill();
      const seedParam = Number(this.seed());
      untracked(() => {
        if (!id || !DRILLS.some((d) => d.id === id)) {
          this.current.set(undefined);
          this.progress.refreshNow();
          return;
        }
        const seed = Number.isInteger(seedParam) && seedParam > 0 ? seedParam : freshSeed();
        if (this.current()?.drill === id && this.current()?.seed === seed) return;
        this.load(id, seed);
      });
    });
  }

  private load(id: string, seed: number): void {
    this.current.set(makeExercise(id, seed));
    this.answer.set('');
    this.multi.set(new Set());
    this.pairSel.set(new Set());
    this.feedback.set(undefined);
    this.showSolution.set(false);
    if (this.focusOnLoad) {
      this.focusOnLoad = false;
      this.focusAfterRender('answer');
    }
  }

  /**
   * Keeps typing flowing: after a check the cursor is back in the answer
   * field, or on "Next question" once the field is locked.
   */
  private focusAfterRender(target: 'answer' | 'next'): void {
    afterNextRender(
      () => {
        const el = target === 'answer' ? this.answerInput() : this.nextButton();
        el?.nativeElement.focus();
      },
      { injector: this.injector },
    );
  }

  protected open(id: string): void {
    void this.router.navigate([], { queryParams: { drill: id, seed: freshSeed() } });
  }

  protected next(): void {
    const ex = this.current();
    if (!ex) return;
    this.focusOnLoad = true;
    void this.router.navigate([], { queryParams: { drill: ex.drill, seed: nextSeed(ex.seed) } });
  }

  protected toggle(option: string): void {
    this.multi.update((set) => {
      const copy = new Set(set);
      if (copy.has(option)) copy.delete(option);
      else copy.add(option);
      return copy;
    });
  }

  protected togglePair(a: string, b: string): void {
    const ex = this.current();
    const key = `${a},${b}`;
    const next = new Set(this.pairSel());
    if (next.has(key)) next.delete(key);
    else next.add(key);
    this.pairSel.set(next);
    // Keep the textual answer in sync, in the order of the domain.
    const dom = ex?.pairDomain ?? [];
    const ordered = dom.flatMap((x) => dom.map((y) => `${x},${y}`)).filter((k) => next.has(k));
    this.answer.set(ordered.map((k) => `(${k})`).join(', '));
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const ex = this.current();
    if (!ex) return;
    const value =
      ex.kind === 'multi'
        ? [...this.multi()].join(',')
        : ex.pairDomain && this.answer().trim() === ''
          ? '∅'
          : this.answer();
    if (ex.kind !== 'multi' && value.trim() === '') return;
    const fb = ex.check(value);
    const first = this.feedback() === undefined;
    this.feedback.set(fb);
    if (first) {
      void this.progress.record('drill', ex.drill, `seed:${ex.seed}`, fb.correct);
      this.score.update((s) => ({
        correct: s.correct + (fb.correct ? 1 : 0),
        attempted: s.attempted + 1,
      }));
      this.streak.update((s) => (fb.correct ? s + 1 : 0));
      if (fb.correct) {
        const msg = streakMessage(this.streak());
        this.celebration.celebrate(msg ? 'streak' : 'correct', msg);
      }
    }
    if (fb.correct) this.showSolution.set(true);
    this.focusAfterRender(fb.correct ? 'next' : 'answer');
  }

  protected reveal(): void {
    const ex = this.current();
    if (!ex) return;
    if (this.feedback() === undefined) {
      void this.progress.record('drill', ex.drill, `seed:${ex.seed}`, false);
      this.score.update((s) => ({ correct: s.correct, attempted: s.attempted + 1 }));
      this.streak.set(0);
      this.feedback.set({ correct: false, message: `Answer: ${ex.answer}` });
    }
    this.showSolution.set(true);
    this.focusAfterRender('next');
  }

  protected openTask(id: string): void {
    void this.router.navigate(['/practice/tasks', id], { queryParams: { seed: freshSeed() } });
  }

  protected generatorsOf(chapter: number) {
    return TASK_GENERATORS.filter((g) => g.chapter === chapter);
  }

  protected drillsOf(chapter: number) {
    return DRILLS.filter((d) => d.chapter === chapter);
  }
}
