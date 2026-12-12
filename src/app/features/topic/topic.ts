import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TOPIC_BY_ID, TOPICS } from '@content/course';
import { COURSE_DOCUMENTS, EXERCISE_SHEETS, sheetFile } from '@content/documents';
import { EXAMS_CHRONO, occurrencesForTopic, topicRelevance } from '@content/exams/analytics';
import { LABS } from '@content/labs';
import { ChapterChip } from '../../ui/chapter-chip/chapter-chip';
import { RichText } from '../../ui/rich-text/rich-text';
import { VisLink } from '../../ui/vis-link/vis-link';

@Component({
  selector: 'app-topic',
  imports: [RouterLink, ChapterChip, RichText, VisLink],
  templateUrl: './topic.html',
})
export class Topic {
  readonly id = input.required<string>();
  protected readonly examCount = EXAMS_CHRONO.length;
  protected readonly sheetFile = sheetFile;
  private readonly heat = topicRelevance();

  protected readonly topic = computed(() => TOPIC_BY_ID.get(this.id()));
  protected readonly weight = computed(() => this.heat.get(this.id()) ?? 0);
  protected readonly types = computed(() =>
    occurrencesForTopic(this.id())
      .map((e) => {
        const seen = new Set<string>();
        const refs = [...e.occurrences]
          .reverse()
          .filter((o) => !seen.has(o.ref) && seen.add(o.ref));
        return { type: e.type, refs, exams: new Set(refs.map((o) => o.exam)).size };
      })
      .sort((a, b) => b.exams - a.exams),
  );
  private readonly matches = (covers: readonly string[] | undefined) =>
    (covers ?? []).some((c) => c === this.id() || c.startsWith(`${this.id()}.`));
  protected readonly docs = computed(() => COURSE_DOCUMENTS.filter((d) => this.matches(d.covers)));
  protected readonly sheets = computed(() => EXERCISE_SHEETS.filter((s) => this.matches(s.covers)));
  protected readonly labs = computed(() =>
    LABS.filter(
      (l) => this.matches(l.sections) || l.sections.some((s) => this.id().startsWith(`${s}.`)),
    ),
  );
  protected readonly index = computed(() => TOPICS.findIndex((t) => t.id === this.id()));
  protected readonly prev = computed(() => TOPICS[this.index() - 1]);
  protected readonly next = computed(() => TOPICS[this.index() + 1]);
}
