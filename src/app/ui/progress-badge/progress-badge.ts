import { Component, computed, input } from '@angular/core';
import type { TileStatus } from '../../services/practice-progress';

/**
 * Small score in the corner of a practice tile: `x / y` correct, plus a clock
 * when the item has not been practised for a week. The tile itself gets its
 * colour from the `tile-scored` / `tile-stale` classes (see `tileClass`).
 */
@Component({
  selector: 'app-progress-badge',
  styles: `
    :host {
      position: absolute;
      top: 0.5rem;
      right: 0.6rem;
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      font-size: 0.75rem;
      line-height: 1;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }
    .clock {
      width: 0.95rem;
      height: 0.95rem;
      color: var(--brand);
    }
  `,
  template: `
    <span class="sr-only">Your score:</span>
    <span>{{ status().correct }} / {{ status().total }}</span>
    <span class="sr-only">correct, last practised {{ lastPractised() }}.</span>
    @if (status().stale) {
      <svg class="clock" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" />
        <path
          d="M12 7v5l3 2"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        />
      </svg>
      <span class="sr-only">Not practised for over a week.</span>
    }
  `,
  host: { '[attr.title]': 'title()' },
})
export class ProgressBadge {
  readonly status = input.required<TileStatus>();

  protected readonly lastPractised = computed(() => formatDay(this.status().lastAt));
  protected readonly title = computed(
    () =>
      `${this.status().correct} of ${this.status().total} correct · last practised ${this.lastPractised()}` +
      (this.status().stale ? ' · time to revise' : ''),
  );
}

/** Tile classes and colour variable for a status; empty when never practised. */
export function tileClass(status: TileStatus | undefined): string {
  if (!status) return '';
  return status.stale ? 'tile-stale' : 'tile-scored';
}

/** `14 Dec 2026` in the viewer's local calendar. */
function formatDay(date: Date): string {
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}
