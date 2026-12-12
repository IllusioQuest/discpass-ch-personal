import { Component, input } from '@angular/core';
import type { Meme as MemeData } from '@content/memes';
import { RichText } from '../rich-text/rich-text';

/** One meme, drawn as a card in its format. */
@Component({
  selector: 'app-meme',
  imports: [RichText],
  styles: `
    :host {
      display: block;
    }
    .frame {
      border: 2px solid var(--ink);
      border-radius: 0.5rem;
      overflow: hidden;
      background: var(--surface);
      box-shadow: 4px 4px 0 var(--ink);
    }
    .row {
      display: grid;
      grid-template-columns: 4.5rem 1fr;
      align-items: center;
      min-height: 4.5rem;
    }
    .row + .row {
      border-top: 2px solid var(--ink);
    }
    .face {
      display: grid;
      place-items: center;
      align-self: stretch;
      font-size: 2.4rem;
      background: var(--raised);
      border-right: 2px solid var(--ink);
    }
    .face.good {
      background: color-mix(in oklab, var(--accent) 18%, var(--surface));
    }
    .face.bad {
      background: color-mix(in oklab, var(--bad) 12%, var(--surface));
    }
    .text {
      padding: 0.75rem 1rem;
      font-weight: 600;
      color: var(--ink);
    }
    .label {
      display: block;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--muted);
    }
  `,
  template: `
    @let m = meme();
    <figure class="frame m-0">
      @switch (m.kind) {
        @case ('nope-yes') {
          <div class="row">
            <span class="face bad" aria-hidden="true">🙅</span>
            <p class="text m-0">
              <span class="sr-only">No: </span><app-rich-text [text]="m.nope" />
            </p>
          </div>
          <div class="row">
            <span class="face good" aria-hidden="true">😎</span>
            <p class="text m-0">
              <span class="sr-only">Yes: </span><app-rich-text [text]="m.yes" />
            </p>
          </div>
        }
        @case ('brain') {
          @for (s of m.steps; track $index) {
            <div class="row">
              <span class="face" aria-hidden="true" [style.font-size.rem]="1.3 + $index * 0.45">{{
                $last ? '🌌' : '🧠'
              }}</span>
              <p class="text m-0">
                <span class="sr-only">Level {{ $index + 1 }}: </span><app-rich-text [text]="s" />
              </p>
            </div>
          }
        }
        @case ('nobody') {
          <div class="row">
            <span class="face" aria-hidden="true">🦗</span>
            <p class="text m-0">Nobody:</p>
          </div>
          <div class="row">
            <span class="face" aria-hidden="true">🗣️</span>
            <p class="text m-0">{{ m.who }}: <app-rich-text [text]="m.says" /></p>
          </div>
        }
        @case ('versus') {
          <div class="row">
            <span class="face good" aria-hidden="true">🤩</span>
            <p class="text m-0">
              <span class="label">Expectation</span><app-rich-text [text]="m.expectation" />
            </p>
          </div>
          <div class="row">
            <span class="face bad" aria-hidden="true">🫠</span>
            <p class="text m-0">
              <span class="label">Reality</span><app-rich-text [text]="m.reality" />
            </p>
          </div>
        }
      }
    </figure>
  `,
})
export class Meme {
  readonly meme = input.required<MemeData>();
}
