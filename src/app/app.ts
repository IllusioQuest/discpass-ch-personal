import { afterNextRender, Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { REPO_URL } from '@content/site';
import { MathRendererService } from './services/math-renderer.service';

interface NavItem {
  readonly path: string;
  readonly label: string;
}

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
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

  constructor() {
    // Warm up KaTeX right after first paint: nearly every page shows math.
    const math = inject(MathRendererService);
    afterNextRender(() => void math.load().catch(() => undefined));
    inject(Router).events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.menuOpen.set(false);
      }
    });
  }
}
