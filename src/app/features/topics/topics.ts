import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CHAPTERS, TOPICS } from '@content/course';
import { occurrencesForTopic, topicRelevance } from '@content/exams/analytics';
import { ChapterChip } from '../../ui/chapter-chip/chapter-chip';
import { plural } from '../../ui/format';

@Component({
  selector: 'app-topics',
  imports: [RouterLink, ChapterChip],
  templateUrl: './topics.html',
})
export class Topics {
  protected readonly plural = plural;
  private readonly heat = topicRelevance();
  private readonly maxHeat = Math.max(...this.heat.values());
  protected readonly groups = CHAPTERS.map((ch) => ({
    ch,
    topics: TOPICS.filter((t) => t.chapter === ch.n).map((t) => {
      const occ = occurrencesForTopic(t.id);
      return {
        t,
        heat: this.heat.get(t.id) ?? 0,
        width: ((this.heat.get(t.id) ?? 0) / this.maxHeat) * 100,
        types: occ.length,
        exams: new Set(occ.flatMap((o) => o.occurrences.map((x) => x.exam))).size,
      };
    }),
  }));
}
