import { inject, Service } from '@angular/core';
import { PlatformService } from './platform.service';

type Katex = typeof import('katex');

/** Served from `public/` by the build (see `angular.json` assets). */
const KATEX_STYLESHEET = 'katex/katex.min.css';

/**
 * The only place that calls KaTeX (ADR-0007).
 *
 * Both the library and its stylesheet are fetched on first use, so neither
 * lands in the initial bundle. All LaTeX is authored in the repo — there is no
 * user-supplied LaTeX in v1 — hence `trust: false` and `throwOnError: false`,
 * which degrades a content typo into visible red source instead of a crash.
 */
@Service()
export class MathRendererService {
  private readonly platform = inject(PlatformService);
  private katex: Katex | undefined;
  private loading: Promise<Katex> | undefined;

  /** Loads KaTeX (idempotent). Callers that render on demand may ignore it. */
  load(): Promise<Katex> {
    if (this.katex) {
      return Promise.resolve(this.katex);
    }
    this.loading ??= (async () => {
      const [katex] = await Promise.all([
        import('katex'),
        this.platform.loadStylesheet(KATEX_STYLESHEET).catch(() => undefined),
      ]);
      this.katex = katex;
      return katex;
    })();
    return this.loading;
  }

  /**
   * Renders a LaTeX string to HTML with MathML included, so screen readers get
   * real math rather than the visual glyph soup (WCAG AA).
   */
  async render(tex: string, displayMode = false): Promise<string> {
    const katex = await this.load();
    return katex.renderToString(tex, {
      displayMode,
      output: 'htmlAndMathml',
      throwOnError: false,
      trust: false,
      strict: 'ignore',
    });
  }
}
