import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="max-w-2xl">
      <p class="m-0 text-sm font-medium tracking-wide text-brand uppercase">404</p>
      <h1 class="mt-2 mb-3 font-serif text-3xl font-semibold tracking-tight text-ink">
        That page does not exist
      </h1>
      <p class="mt-0 mb-6 text-muted">
        The link may be out of date. The exercise-session documents are all on one page.
      </p>
      <a
        routerLink="/documents"
        class="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-3 font-medium text-white no-underline transition-colors hover:bg-brand-strong"
      >
        Browse documents
        <span aria-hidden="true">→</span>
      </a>
    </section>
  `,
})
export class NotFound {}
