import { Component, computed, input, signal } from '@angular/core';
import { MEMES } from '@content/memes';
import { Meme } from '../meme/meme';

/** A meme with a "next one" button. The app may use Math.random; the kernel never does. */
@Component({
  selector: 'app-meme-break',
  imports: [Meme],
  template: `
    <div class="flex items-baseline justify-between gap-2">
      <h2 class="section-title" [id]="headingId()">{{ heading() }}</h2>
      <button type="button" class="btn text-sm" (click)="next()">
        <span aria-hidden="true">↻</span> Another one
      </button>
    </div>
    <div aria-live="polite">
      <app-meme [meme]="meme()" />
    </div>
  `,
})
export class MemeBreak {
  readonly heading = input('Meme break');
  readonly headingId = input('meme-title');
  private readonly index = signal(Math.floor(Math.random() * MEMES.length));
  protected readonly meme = computed(() => MEMES[this.index()]);

  protected next(): void {
    // Never the same one twice in a row.
    this.index.update(
      (i) => (i + 1 + Math.floor(Math.random() * (MEMES.length - 1))) % MEMES.length,
    );
  }
}
