import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONCEPT_BY_ID, sectionLabel, topicOf } from '@content/course';
import { EXAMS_CHRONO, OCCURRENCES, typeStats } from '@content/exams/analytics';
import { TASK_TYPE_BY_ID } from '@content/exams/task-types';
import { LABS } from '@content/labs';
import { DRILLS } from '@content/drills';
import { TASK_GENERATORS } from '@kernel/tasks';
import { Confidence, type ConfidenceLevel } from '../../services/confidence';
import { ChapterChip } from '../../ui/chapter-chip/chapter-chip';
import { RichText } from '../../ui/rich-text/rich-text';
import { VisLink } from '../../ui/vis-link/vis-link';

@Component({
  selector: 'app-task-type-detail',
  imports: [RouterLink, ChapterChip, RichText, VisLink],
  templateUrl: './task-type-detail.html',
})
export class TaskTypeDetail {
  readonly id = input.required<string>();
  protected readonly confidence = inject(Confidence);
  protected readonly examCount = EXAMS_CHRONO.length;
  protected readonly type = computed(() => TASK_TYPE_BY_ID.get(this.id()));
  protected readonly stats = computed(() => typeStats().find((s) => s.type.id === this.id()));
  protected readonly concepts = computed(() =>
    (this.type()?.concepts ?? []).map((id) => CONCEPT_BY_ID.get(id)).filter((c) => c !== undefined),
  );
  protected readonly occurrences = computed(() =>
    [...(OCCURRENCES.get(this.id()) ?? [])].reverse(),
  );
  protected readonly lab = computed(() => LABS.find((l) => l.id === this.type()?.lab));
  protected readonly drill = computed(() => DRILLS.find((d) => d.id === this.type()?.drill));
  /** Exam-style task generators and short-question drills that train this task type. */
  protected readonly generators = computed(() =>
    TASK_GENERATORS.filter((g) => g.taskTypes.includes(this.id())),
  );
  protected readonly drills = computed(() =>
    DRILLS.filter((d) => d.taskType === this.id() || d.id === this.type()?.drill),
  );
  protected readonly level = computed(() => this.confidence.all().get(this.id()) ?? 0);
  protected readonly sectionLabel = sectionLabel;
  protected readonly topicOf = topicOf;
  protected readonly levels: readonly { value: ConfidenceLevel; label: string }[] = [
    { value: 1, label: "Can't do it yet" },
    { value: 2, label: 'Shaky' },
    { value: 3, label: 'Confident' },
  ];

  protected stars(n: number): string {
    return n > 0 ? '★'.repeat(n) : '—';
  }
}
