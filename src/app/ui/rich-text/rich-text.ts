import { Component, computed, input } from '@angular/core';
import { MathTex } from '../math/math';

interface Segment {
  readonly math: boolean;
  readonly text: string;
}

/** Splits authored text on `$…$` and renders the math parts with KaTeX. */
export function splitMath(source: string): readonly Segment[] {
  const parts = source.split('$');
  return parts
    .map((text, index) => ({ math: index % 2 === 1, text }))
    .filter((segment) => segment.text.length > 0);
}

/** Authored prose with inline `$…$` math (all content is repo-authored, never user input). */
@Component({
  selector: 'app-rich-text',
  imports: [MathTex],
  template: `@for (segment of segments(); track $index) {
    @if (segment.math) {
      <app-math [tex]="segment.text" />
    } @else {
      {{ segment.text }}
    }
  }`,
})
export class RichText {
  readonly text = input.required<string>();
  protected readonly segments = computed(() => splitMath(this.text()));
}
