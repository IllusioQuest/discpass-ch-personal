import { Component, computed, effect, inject, input, linkedSignal, untracked } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TASK_TYPE_BY_ID } from '@content/exams/task-types';
import { isLevel, levelsOf, makeTask, TASK_GENERATOR_BY_ID, type Level } from '@kernel/tasks';
import { Celebration } from '../../services/celebration';
import { PracticeProgress } from '../../services/practice-progress';
import { ChapterChip } from '../../ui/chapter-chip/chapter-chip';
import { RichText } from '../../ui/rich-text/rich-text';
import { TaskBlocks } from '../../ui/task-blocks/task-blocks';

/** A new random seed; the app may use Math.random, the kernel never does. */
export function freshSeed(): number {
  return 1 + Math.floor(Math.random() * 2147483646);
}

/** One generated exam-style task with per-part worked solutions. */
@Component({
  selector: 'app-task-practice',
  imports: [RouterLink, ChapterChip, RichText, TaskBlocks],
  styles: `
    .level-group {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 0.25rem;
      padding: 0.25rem;
      border: 1px solid var(--line);
      border-radius: 0.75rem;
      background: var(--surface);
    }
    .level-option {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      padding: 0 0.9rem;
      border-radius: 0.55rem;
      font-size: 0.875rem;
      color: var(--ink);
      cursor: pointer;
    }
    .level-option:hover {
      background: var(--raised);
    }
    .level-option:has(input:focus-visible) {
      outline: 2px solid var(--brand);
      outline-offset: 2px;
    }
    .level-active,
    .level-active:hover {
      background: var(--brand);
      color: var(--paper);
      font-weight: 600;
    }
  `,
  templateUrl: './task-practice.html',
})
export class TaskPractice {
  /** Route param and query param (router input binding). */
  readonly id = input.required<string>();
  readonly seed = input<string>();
  readonly level = input<string>();

  private readonly router = inject(Router);
  private readonly celebration = inject(Celebration);

  private readonly progress = inject(PracticeProgress);

  /** Self-report only: the site never grades free-form solutions. */
  protected solved(): void {
    this.report(true);
    const level = this.activeLevelInfo()?.label;
    this.celebration.celebrate(
      'correct',
      level === 'Impossible'
        ? 'You beat Impossible. Respect. 🏆'
        : 'Nice work. On to the next one!',
    );
  }

  /** Records the student's own verdict on this exact task (once per task). */
  protected notYet(): void {
    this.report(false);
  }

  private report(solved: boolean): void {
    this.reported.set(solved ? 'solved' : 'not-yet');
    void this.progress.record(
      'task',
      this.id(),
      `seed:${this.activeSeed()}:${this.activeLevel()}`,
      solved,
    );
  }

  protected readonly generator = computed(() => TASK_GENERATOR_BY_ID.get(this.id()));
  /** The seed in use: the query param if valid, otherwise one drawn once per generator. */
  private readonly fallbackSeed = linkedSignal({ source: this.id, computation: () => freshSeed() });
  protected readonly activeSeed = computed(() => {
    const s = Number(this.seed());
    return Number.isInteger(s) && s > 0 ? s : this.fallbackSeed();
  });
  protected readonly levels = computed(() => {
    const g = this.generator();
    return g ? levelsOf(g) : [];
  });
  protected readonly activeLevel = computed<Level>(() => {
    const l = this.level();
    return isLevel(l) && this.levels().some((x) => x.id === l) ? l : 'medium';
  });
  protected readonly activeLevelInfo = computed(() =>
    this.levels().find((l) => l.id === this.activeLevel()),
  );
  protected readonly task = computed(() => {
    const g = this.generator();
    return g ? makeTask(g.id, this.activeSeed(), this.activeLevel()) : undefined;
  });
  protected readonly taskTypes = computed(
    () =>
      this.generator()
        ?.taskTypes.map((t) => TASK_TYPE_BY_ID.get(t))
        .filter((t) => t !== undefined) ?? [],
  );

  /** The student's own report for the current task; reset for every new task. */
  protected readonly reported = linkedSignal<unknown, 'solved' | 'not-yet' | undefined>({
    source: this.task,
    computation: () => undefined,
  });

  /** Labels of the parts whose solution is open; reset for every new task. */
  protected readonly open = linkedSignal<unknown, ReadonlySet<string>>({
    source: this.task,
    computation: () => new Set(),
  });
  protected readonly allOpen = computed(
    () =>
      (this.task()?.parts.length ?? 0) > 0 &&
      this.task()?.parts.every((p) => this.open().has(p.label)),
  );

  constructor() {
    // Put the seed into the URL so the task can be shared and reloaded.
    effect(() => {
      const valid = Number.isInteger(Number(this.seed())) && Number(this.seed()) > 0;
      const id = this.id();
      if (valid || !TASK_GENERATOR_BY_ID.has(id)) return;
      const seed = untracked(() => this.fallbackSeed());
      void this.router.navigate(['/practice/tasks', id], {
        queryParams: { seed, level: untracked(() => this.activeLevel()) },
        replaceUrl: true,
      });
    });
  }

  protected toggle(label: string): void {
    this.open.update((s) => {
      const next = new Set(s);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  }

  protected toggleAll(): void {
    const parts = this.task()?.parts ?? [];
    this.open.set(this.allOpen() ? new Set() : new Set(parts.map((p) => p.label)));
  }

  protected next(): void {
    void this.router.navigate(['/practice/tasks', this.id()], {
      queryParams: { seed: freshSeed(), level: this.activeLevel() },
    });
  }

  protected setLevel(level: Level): void {
    if (level === this.activeLevel()) return;
    void this.router.navigate(['/practice/tasks', this.id()], {
      queryParams: { seed: freshSeed(), level },
    });
  }
}
