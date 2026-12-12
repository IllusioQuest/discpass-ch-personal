import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONCEPTS } from '@content/course';
import { DRILLS } from '@content/drills';
import { EXAMS_CHRONO, meanModeShares, typeStats, WINDOW_SIZE } from '@content/exams/analytics';
import { TASK_TYPES } from '@content/exams/task-types';
import { LABS } from '@content/labs';
import { PERSONAL_NOTES } from '@content/personal-notes';
import { Confidence } from '../../services/confidence';
import { ChapterChip } from '../../ui/chapter-chip/chapter-chip';
import { formatIsoDate } from '../../ui/format';
import { RichText } from '../../ui/rich-text/rich-text';

@Component({
  selector: 'app-home',
  imports: [RouterLink, ChapterChip, RichText],
  templateUrl: './home.html',
})
export class Home {
  private readonly confidence = inject(Confidence);
  protected readonly examCount = EXAMS_CHRONO.length;
  protected readonly typeCount = TASK_TYPES.length;
  protected readonly conceptCount = CONCEPTS.length;
  protected readonly drillCount = DRILLS.length;
  protected readonly labCount = LABS.length;
  protected readonly shortShare = meanModeShares(EXAMS_CHRONO).short;
  protected readonly top = typeStats().slice(0, 8);
  protected readonly notes = PERSONAL_NOTES;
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

  protected readonly tools: readonly { path: string; title: string; text: string }[] = [
    {
      path: '/exams',
      title: 'Exam analytics',
      text: 'Points per chapter, the Maurer → Hofheinz shift, a task-type heat map over all 18 exams.',
    },
    {
      path: '/tasks',
      title: 'Task types',
      text: 'Every recurring kind of exam task with a recipe, pitfalls, the results you need, and all past occurrences.',
    },
    {
      path: '/map',
      title: 'Concept map',
      text: 'All numbered definitions and theorems of the script as one connected map, shaded by exam weight.',
    },
    {
      path: '/practice',
      title: 'Practice drills',
      text: 'Unlimited generated short questions, checked instantly, with worked solutions.',
    },
    {
      path: '/labs',
      title: 'Labs',
      text: 'Relation explorer, group explorer, finite-field workbench, resolution proof builder and more.',
    },
    {
      path: '/materials',
      title: 'Materials',
      text: 'Useful links, exercise-session slides and this term’s exercise sheets.',
    },
  ];
}
