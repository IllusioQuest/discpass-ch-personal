import { visUrl } from '@content/exams/vis-links';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CHAPTERS } from '@content/course';
import type { ChapterNumber } from '@content/course/model';
import { EXAMS_CHRONO, OCCURRENCES, typeStats } from '@content/exams/analytics';
import { Confidence, type ConfidenceLevel } from '../../services/confidence';
import { ChapterChip } from '../../ui/chapter-chip/chapter-chip';
import { RichText } from '../../ui/rich-text/rich-text';

type SortKey = 'points' | 'presence' | 'chapter';

@Component({
  selector: 'app-task-types',
  imports: [RouterLink, ChapterChip, RichText],
  templateUrl: './task-types.html',
})
export class TaskTypes {
  protected readonly confidence = inject(Confidence);
  protected readonly chapters = CHAPTERS;
  protected readonly examCount = EXAMS_CHRONO.length;
  private readonly stats = typeStats();

  protected readonly chapter = signal<ChapterNumber | 0>(0);
  protected readonly sort = signal<SortKey>('points');
  protected readonly query = signal('');
  protected readonly onlyWeak = signal(false);

  protected readonly rows = computed(() => {
    const ch = this.chapter();
    const q = this.query().trim().toLowerCase();
    const levels = this.confidence.all();
    const sorted = this.stats
      .filter((s) => ch === 0 || s.type.chapter === ch)
      .filter((s) => !q || `${s.type.title} ${s.type.summary}`.toLowerCase().includes(q))
      .filter((s) => !this.onlyWeak() || (levels.get(s.type.id) ?? 0) < 3);
    const key = this.sort();
    return [...sorted].sort((a, b) =>
      key === 'presence'
        ? b.presence - a.presence || b.meanPercent - a.meanPercent
        : key === 'chapter'
          ? a.type.chapter - b.type.chapter || b.meanPercent - a.meanPercent
          : b.meanPercent - a.meanPercent,
    );
  });

  protected readonly progress = computed(() => {
    const levels = this.confidence.all();
    const counts = [0, 0, 0, 0];
    for (const s of this.stats) counts[levels.get(s.type.id) ?? 0]++;
    return { counts, total: this.stats.length };
  });

  /** Most recent occurrences of a type (newest first, deduplicated by part). */
  protected recent(typeId: string) {
    const seen = new Set<string>();
    return [...(OCCURRENCES.get(typeId) ?? [])]
      .reverse()
      .filter((o) => !seen.has(o.ref) && seen.add(o.ref))
      .slice(0, 4);
  }

  protected setChapter(value: string): void {
    this.chapter.set(Number(value) as ChapterNumber | 0);
  }

  protected readonly levelLabel: Record<ConfidenceLevel, string> = {
    0: 'Not rated',
    1: "Can't do yet",
    2: 'Shaky',
    3: 'Confident',
  };

  protected vis(exam: string): string {
    return visUrl(exam);
  }
}
