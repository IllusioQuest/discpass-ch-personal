import { Component, computed, input } from '@angular/core';
import { hasDirectVisUrl, visUrl } from '@content/exams/vis-links';

/** External link to an exam on the VIS Community Solutions portal. */
@Component({
  selector: 'app-vis-link',
  template: `<a
    [href]="href()"
    target="_blank"
    rel="noopener noreferrer"
    class="link tap inline-flex min-h-6 min-w-6 items-center justify-center gap-1"
    [attr.title]="title()"
  >
    @if (!iconOnly()) {
      {{ label() || exam() }}
    }
    <span aria-hidden="true">↗</span
    ><span class="sr-only">
      @if (iconOnly()) {
        {{ exam() }}
      }
      (opens the VIS exam portal in a new tab; ETH login required)</span
    ></a
  >`,
})
export class VisLink {
  readonly exam = input.required<string>();
  /** Visible text; defaults to the exam id. */
  readonly label = input<string>('');
  /** Show only the ↗ icon (the exam id stays available to screen readers). */
  readonly iconOnly = input(false);
  protected readonly href = computed(() => visUrl(this.exam()));
  protected readonly title = computed(() =>
    hasDirectVisUrl(this.exam())
      ? `${this.exam()} on the VIS exam portal`
      : `VIS exam portal — open ${this.exam()} from the Diskrete Mathematik category`,
  );
}
