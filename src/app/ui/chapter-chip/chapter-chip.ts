import { Component, computed, input } from '@angular/core';
import { CHAPTER_BY_N } from '@content/course';
import type { ChapterNumber } from '@content/course/model';

/** Coloured dot + chapter name; colour is never the only carrier of meaning. */
@Component({
  selector: 'app-chapter-chip',
  template: `<span class="chip"
    ><span
      class="inline-block size-2.5 rounded-full"
      [style.background]="chapter()?.color"
      aria-hidden="true"
    ></span
    >Ch. {{ n() }}
    @if (!compact()) {
      · {{ chapter()?.short }}
    }
  </span>`,
})
export class ChapterChip {
  readonly n = input.required<ChapterNumber>();
  readonly compact = input(false);
  protected readonly chapter = computed(() => CHAPTER_BY_N.get(this.n()));
}
