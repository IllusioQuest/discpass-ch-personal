import { Component, computed, inject } from '@angular/core';
import { Celebration } from '../../services/celebration';

/** Renders the bursts of the Celebration service; the emojis are decorative, captions are announced. */
@Component({
  selector: 'app-celebration-burst',
  styles: `
    :host {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 60;
      overflow: hidden;
    }
    .burst {
      position: absolute;
      left: 50%;
      bottom: 22%;
    }
    .particle {
      position: absolute;
      left: 0;
      top: 0;
      font-size: 1.9rem;
      line-height: 1;
      color: var(--brand);
      font-family: var(--font-serif);
      font-weight: 700;
      opacity: 0;
      translate: -50% -50%;
      animation: fly 1.3s cubic-bezier(0.2, 0.7, 0.3, 1) forwards;
    }
    .caption {
      position: absolute;
      left: 0;
      top: 0;
      translate: -50% 0;
      white-space: nowrap;
      border-radius: 999px;
      border: 1px solid var(--line);
      background: var(--surface);
      color: var(--ink);
      padding: 0.45rem 0.9rem;
      font-size: 0.95rem;
      font-weight: 600;
      box-shadow: 0 10px 30px -12px rgb(0 0 0 / 0.35);
      animation: pop 1.8s ease forwards;
    }
    @keyframes fly {
      0% {
        opacity: 0;
        transform: translate(0, 0) scale(0.4) rotate(0deg);
      }
      15% {
        opacity: 1;
      }
      75% {
        opacity: 1;
      }
      100% {
        opacity: 0;
        transform: translate(var(--dx), var(--dy)) scale(1.15) rotate(var(--rot));
      }
    }
    @keyframes pop {
      0% {
        opacity: 0;
        transform: translateY(12px) scale(0.9);
      }
      12%,
      80% {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
      100% {
        opacity: 0;
        transform: translateY(-6px) scale(1);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .particle {
        animation: none;
        opacity: 0;
      }
      .particle:first-child {
        opacity: 1;
        translate: -50% -160%;
      }
      .caption {
        animation: none;
      }
    }
  `,
  template: `
    <p class="sr-only" aria-live="polite">{{ caption() }}</p>
    @for (b of celebration.bursts(); track b.id) {
      <div class="burst" aria-hidden="true">
        @for (p of b.particles; track $index) {
          <span
            class="particle"
            [style.--dx]="p.dx + 'px'"
            [style.--dy]="p.dy + 'px'"
            [style.--rot]="p.rot + 'deg'"
            [style.animation-delay.ms]="p.delay"
            >{{ p.char }}</span
          >
        }
        @if (b.caption) {
          <span class="caption">{{ b.caption }}</span>
        }
      </div>
    }
  `,
})
export class CelebrationBurst {
  protected readonly celebration = inject(Celebration);
  protected readonly caption = computed(() => this.celebration.bursts().at(-1)?.caption ?? '');
}
