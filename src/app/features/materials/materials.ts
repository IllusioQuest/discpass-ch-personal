import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CHAPTER_BY_N, chapterOf, topicOf } from '@content/course';
import type { ChapterNumber } from '@content/course/model';
import {
  COURSE_DOCUMENTS,
  DOCUMENT_KIND_LABEL,
  EXERCISE_SHEETS,
  groupByWeek,
  sheetFile,
} from '@content/documents';
import { LINK_GROUPS, linkHost, STUDY_ADVICE } from '@content/links';
import { formatIsoDate } from '../../ui/format';

@Component({
  selector: 'app-materials',
  imports: [RouterLink],
  templateUrl: './materials.html',
})
export class Materials {
  protected readonly weeks = groupByWeek();
  protected readonly sheets = EXERCISE_SHEETS;
  protected readonly kindLabel = DOCUMENT_KIND_LABEL;
  protected readonly sheetFile = sheetFile;
  protected readonly format = formatIsoDate;
  protected readonly topicOf = topicOf;
  protected readonly linkGroups = LINK_GROUPS;
  protected readonly advice = STUDY_ADVICE;
  protected readonly host = linkHost;

  /** A cover per week: a symbol of its topic, in the colour of its chapter. */
  protected coverOf(week: number): { symbol: string; color: string } {
    const first = COURSE_DOCUMENTS.find((d) => d.week === week && d.covers?.length);
    const ch: ChapterNumber = first?.covers ? chapterOf(first.covers[0]) : 2;
    return {
      symbol: WEEK_SYMBOL[week] ?? '∎',
      color: CHAPTER_BY_N.get(ch)?.color ?? 'var(--brand)',
    };
  }
}

const WEEK_SYMBOL: Record<number, string> = {
  1: '∧∨¬',
  2: '⊨',
  3: '∀∃',
  4: '⊆',
  5: 'ρ',
  6: '⪯',
  7: '≡ₘ',
  8: '⟨G;∗⟩',
  9: 'ℤ*ₘ',
  10: 'GF(q)',
  11: '⊢',
  13: '∅',
  12: '∀x∃y',
};
