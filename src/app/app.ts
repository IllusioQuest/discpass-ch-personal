import { afterNextRender, Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { REPO_URL } from '@content/site';
import { Celebration } from './services/celebration';
import { PlatformService } from './services/platform.service';
import { CelebrationBurst } from './ui/celebration-burst/celebration-burst';
import { MathRendererService } from './services/math-renderer.service';

interface NavItem {
  readonly path: string;
  readonly label: string;
}

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CelebrationBurst],
  selector: 'app-root',
  host: { '(document:keydown)': 'onKey($event)' },
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly nav: readonly NavItem[] = [
    { path: '/exams', label: 'Exam analytics' },
    { path: '/tasks', label: 'Task types' },
    { path: '/map', label: 'Concept map' },
    { path: '/topics', label: 'Topics' },
    { path: '/practice', label: 'Practice' },
    { path: '/labs', label: 'Labs' },
    { path: '/materials', label: 'Materials' },
  ];
  protected readonly repoUrl = REPO_URL;
  protected readonly menuOpen = signal(false);
  private readonly celebration = inject(Celebration);
  private konami = 0;

  constructor() {
    // Warm up KaTeX right after first paint: nearly every page shows math.
    const math = inject(MathRendererService);
    const platform = inject(PlatformService);
    afterNextRender(() => {
      void math.load().catch(() => undefined);
      platform.greetConsole([
        'Hi there, fellow curious mind. 👋',
        `discpass.ch is open source: ${REPO_URL}`,
        'Found a bug? Then it is a counterexample, and we love those. Issues and PRs welcome.',
        'Psst: ↑ ↑ ↓ ↓ ← → ← → B A',
      ]);
    });
    inject(Router).events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.menuOpen.set(false);
      }
    });
  }

  /** ↑ ↑ ↓ ↓ ← → ← → B A. */
  protected onKey(event: KeyboardEvent): void {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    this.konami = key === KONAMI[this.konami] ? this.konami + 1 : key === KONAMI[0] ? 1 : 0;
    if (this.konami === KONAMI.length) {
      this.konami = 0;
      this.celebration.celebrate('secret', '∀ε > 0 ∃ a pass. Good luck! 🍀');
    }
  }
}

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];
