import { Component, effect, inject, input, signal } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';
import { MathRendererService } from '../../services/math-renderer.service';

/**
 * Renders one authored LaTeX string through KaTeX (ADR-0007).
 *
 * Until KaTeX has loaded — and if it never does — the raw LaTeX shows, which
 * is still readable content rather than a blank gap. The rendered markup
 * includes MathML, so screen readers get real math; it is trusted because all
 * LaTeX on the site is authored in the repo, never supplied by a student.
 */
@Component({
  selector: 'app-math',
  host: {
    '[class.is-display]': 'display()',
    '[class.scroll-hint]': 'display()',
  },
  styles: `
    /*
     * Inline math flows with the text and may break between terms like
     * KaTeX intends. It is deliberately not a scroll box: KaTeX makes
     * sub-/superscript stacks 2px wider than their layout width (a Chrome
     * workaround), which a scroll box turns into a useless scrollbar, and
     * overflow-y: hidden clipped tall subscripts.
     */
    :host {
      display: inline;
    }

    /* Display math and marked derivation lines may be wider than a phone: these scroll. */
    :host(.is-display),
    :host(.scroll-hint) {
      display: block;
      max-width: 100%;
      overflow-x: auto;
      overflow-y: hidden;
      padding-block: 0.2em;
    }

    :host(.is-display) {
      margin-block: 0.5rem;
    }

    .math-source {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.9em;
    }
  `,
  template: `
    @let rendered = html();
    @if (rendered) {
      <span [innerHTML]="rendered"></span>
    } @else {
      <span class="math-source">{{ tex() }}</span>
    }
  `,
})
export class MathTex {
  /** The LaTeX source, without delimiters. */
  readonly tex = input.required<string>();
  /** Display (centred, block) rather than inline math. */
  readonly display = input(false);

  private readonly renderer = inject(MathRendererService);
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly html = signal<SafeHtml | null>(null);

  constructor() {
    effect((onCleanup) => {
      const tex = this.tex();
      const display = this.display();
      let current = true;
      onCleanup(() => (current = false));

      void this.renderer.render(tex, display).then(
        (markup) => {
          if (current) {
            this.html.set(this.sanitizer.bypassSecurityTrustHtml(markup));
          }
        },
        () => {
          // KaTeX could not be loaded; the raw LaTeX fallback stays on screen.
        },
      );
    });
  }
}
