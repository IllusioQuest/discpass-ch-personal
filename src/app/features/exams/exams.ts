import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CHAPTER_BY_N } from '@content/course';
import type { ChapterNumber } from '@content/course/model';
import {
  BOOST,
  BOOSTED_LABEL,
  BOOSTED_SIZE,
  chapterShares,
  chapterSummary,
  CURRENT_ERA,
  examTotal,
  EXAMS_CHRONO,
  meanModeShares,
  typeStats,
  WINDOW_LABEL,
  WINDOW_SIZE,
} from '@content/exams/analytics';
import type { Exam } from '@content/exams/model';
import { ChapterChip } from '../../ui/chapter-chip/chapter-chip';
import { formatIsoDate } from '../../ui/format';
import { RichText } from '../../ui/rich-text/rich-text';
import { VisLink } from '../../ui/vis-link/vis-link';

/** Stacking order = fixed palette order (ch3, ch4, ch5, ch6, ch2). */
const STACK_ORDER: readonly ChapterNumber[] = [3, 4, 5, 6, 2];

interface Column {
  readonly exam: Exam;
  readonly total: number;
  readonly x: number;
  readonly segments: readonly {
    chapter: ChapterNumber;
    y: number;
    h: number;
    percent: number;
    points: number;
  }[];
}

@Component({
  selector: 'app-exams',
  imports: [RouterLink, ChapterChip, VisLink, RichText],
  templateUrl: './exams.html',
})
export class Exams {
  protected readonly exams = EXAMS_CHRONO;
  protected readonly windowSize = WINDOW_SIZE;
  protected readonly windowLabel = WINDOW_LABEL;
  protected readonly boostedSize = BOOSTED_SIZE;
  protected readonly boostedLabel = BOOSTED_LABEL;
  protected readonly boost = BOOST;
  protected readonly stackOrder = STACK_ORDER;
  protected readonly chapterByN = CHAPTER_BY_N;
  protected readonly summary = chapterSummary();
  protected readonly stats = typeStats();
  protected readonly maxSummary = Math.max(...this.summary.map((s) => s.max));
  protected readonly modesAll = meanModeShares(EXAMS_CHRONO);
  protected readonly modesCurrent = meanModeShares(CURRENT_ERA);
  protected readonly totalPoints = EXAMS_CHRONO.reduce((s, e) => s + examTotal(e), 0);
  protected readonly minPoints = Math.min(...EXAMS_CHRONO.map(examTotal));
  protected readonly maxPoints = Math.max(...EXAMS_CHRONO.map(examTotal));
  protected readonly examRange = `${EXAMS_CHRONO[0].id} – ${EXAMS_CHRONO.at(-1)?.id}`;
  /** Whether some exams lie outside the ranking window (none at the moment). */
  protected readonly hasOlder = EXAMS_CHRONO.length > WINDOW_SIZE;
  protected readonly partCount = EXAMS_CHRONO.reduce(
    (s, e) =>
      s +
      e.tasks.reduce(
        (t, task) => t + task.parts.reduce((u, p) => u + Math.max(1, p.items.length), 0),
        0,
      ),
    0,
  );
  protected readonly format = formatIsoDate;
  protected readonly total = examTotal;

  /** The ranked table leaves out types that came up in at most this many exams. */
  protected readonly rareMax = 2;
  protected readonly ranked = this.stats.filter((s) => s.windowCount > this.rareMax);
  protected readonly rareCount = this.stats.length - this.ranked.length;

  /** Task types that appear in (almost) every exam. */
  protected readonly staples = this.stats.filter((s) => s.presence >= 0.9);

  // Stacked column chart geometry (viewBox units).
  protected readonly chartH = 220;
  protected readonly colW = 30;
  protected readonly gap = 12;
  protected readonly chartW = EXAMS_CHRONO.length * (30 + 12);
  protected readonly columns: readonly Column[] = EXAMS_CHRONO.map((exam, index) => {
    const shares = chapterShares(exam);
    let y = this.chartH;
    const segments = STACK_ORDER.map((chapter) => {
      const share = shares.find((s) => s.chapter === chapter);
      const h = ((share?.percent ?? 0) / 100) * this.chartH;
      y -= h;
      return { chapter, y, h, percent: share?.percent ?? 0, points: share?.points ?? 0 };
    }).filter((s) => s.h > 0);
    return {
      exam,
      total: examTotal(exam),
      x: index * (this.colW + this.gap) + this.gap / 2,
      segments,
    };
  });

  protected readonly selected = signal<Exam>(EXAMS_CHRONO[EXAMS_CHRONO.length - 2]);
  protected readonly selectedShares = computed(() => chapterShares(this.selected()));

  protected pct(value: number, digits = 0): string {
    return `${value.toFixed(digits)}%`;
  }
}
