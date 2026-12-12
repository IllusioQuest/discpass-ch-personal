import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MemeBreak } from '../../ui/meme-break/meme-break';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, MemeBreak],
  template: `
    <section class="max-w-2xl">
      <p class="m-0 font-serif text-6xl font-semibold text-brand" aria-hidden="true">
        404 ∉ dom(<span class="italic">router</span>)
      </p>
      <h1 class="mt-4 mb-3 font-serif text-3xl font-semibold tracking-tight text-ink">
        This page is not in the domain
      </h1>
      <p class="mt-0 mb-2 text-muted">
        The router is a function, but not a total one. Proof by exhaustion: we looked everywhere.
      </p>
      <p class="mt-0 mb-6 text-muted">
        The link may be out of date. Everything from the exercise sessions is on one page.
      </p>
      <div class="flex flex-wrap gap-3">
        <a routerLink="/materials" class="btn btn-primary px-5 py-2.5"
          >Browse materials <span aria-hidden="true">→</span></a
        >
        <a routerLink="/" class="btn px-5 py-2.5">Back to the start</a>
      </div>
    </section>
    <section class="mt-6 max-w-2xl" aria-labelledby="meme-title">
      <app-meme-break heading="Since you are here anyway" />
    </section>
  `,
})
export class NotFound {}
