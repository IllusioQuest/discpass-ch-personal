import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONCEPTS } from '@content/course';
import { DRILLS } from '@content/drills';
import { EXAMS_CHRONO, typeStats, WINDOW_SIZE } from '@content/exams/analytics';
import { TASK_TYPES } from '@content/exams/task-types';
import { LABS } from '@content/labs';
import { COURSE_DOCUMENTS } from '@content/documents';
import { STUDY_ADVICE, WHATSAPP_GROUP } from '@content/links';
import { hasPersonalNote, PERSONAL_NOTE } from '@content/personal-note';
import { Confidence } from '../../services/confidence';
import { ChapterChip } from '../../ui/chapter-chip/chapter-chip';
import { formatIsoDate } from '../../ui/format';
import { MemeBreak } from '../../ui/meme-break/meme-break';
import { RichText } from '../../ui/rich-text/rich-text';

@Component({
  selector: 'app-home',
  imports: [RouterLink, NgOptimizedImage, ChapterChip, RichText, MemeBreak],
  templateUrl: './home.html',
})
export class Home {
  private readonly confidence = inject(Confidence);
  protected readonly examCount = EXAMS_CHRONO.length;
  protected readonly typeCount = TASK_TYPES.length;
  protected readonly advice = STUDY_ADVICE[0];
  /** The numbers at a glance, as cardinalities. */
  protected readonly glance = [
    { set: 'E', n: EXAMS_CHRONO.length, label: 'exams' },
    { set: 'T', n: TASK_TYPES.length, label: 'task types' },
    { set: 'C', n: CONCEPTS.length, label: 'concepts mapped' },
    { set: 'D', n: DRILLS.length, label: 'drills' },
    { set: 'L', n: LABS.length, label: 'labs' },
  ];
  protected readonly top = typeStats().slice(0, 8);
  protected readonly note = PERSONAL_NOTE;
  protected readonly showNote = hasPersonalNote();
  protected readonly whatsapp = WHATSAPP_GROUP;
  /** File behind the link under the tips, if any. */
  protected readonly tipsFile = COURSE_DOCUMENTS.find(
    (d) => d.id === PERSONAL_NOTE.tipsLink?.document,
  )?.file;
  protected readonly windowSize = WINDOW_SIZE;
  protected readonly formatDate = formatIsoDate;

  protected readonly rated = computed(() => {
    const levels = [...this.confidence.all().values()].filter((l) => l > 0);
    return {
      total: levels.length,
      confident: levels.filter((l) => l === 3).length,
      weak: levels.filter((l) => l === 1).length,
    };
  });

  protected readonly tools: readonly { path: string; title: string; text: string; icon: string }[] =
    [
      {
        path: '/exams',
        icon: '📊',
        title: 'Exam analytics',
        text: `Points per chapter and task type, the Maurer → Hofheinz shift, all ${EXAMS_CHRONO.length} exams at a glance.`,
      },
      {
        path: '/tasks',
        icon: '🧩',
        title: 'Task types',
        text: 'Every recurring kind of exam task with a recipe, pitfalls, the results you need, and all past occurrences.',
      },
      {
        path: '/map',
        icon: '🕸️',
        title: 'Concept map',
        text: 'All numbered definitions and theorems of the script as one connected map, shaded by exam weight.',
      },
      {
        path: '/practice',
        icon: '🏋️',
        title: 'Practice drills',
        text: 'Unlimited generated short questions, checked instantly, with worked solutions.',
      },
      {
        path: '/labs',
        icon: '🧪',
        title: 'Labs',
        text: 'Relation explorer, group explorer, finite-field workbench, resolution proof builder and more.',
      },
      {
        path: '/materials',
        icon: '📚',
        title: 'Materials',
        text: 'Useful links, exercise-session slides and this term’s exercise sheets.',
      },
    ];
}
