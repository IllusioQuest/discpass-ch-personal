import { Routes } from '@angular/router';

/** Every feature is lazily loaded. */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'discpass.ch — Diskrete Mathematik exam prep',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'exams',
    title: 'Exam analytics — discpass.ch',
    loadComponent: () => import('./features/exams/exams').then((m) => m.Exams),
  },
  { path: 'exams/:id', redirectTo: 'exams' },
  {
    path: 'tasks',
    title: 'Task types — discpass.ch',
    loadComponent: () => import('./features/task-types/task-types').then((m) => m.TaskTypes),
  },
  {
    path: 'tasks/:id',
    title: 'Task type — discpass.ch',
    loadComponent: () =>
      import('./features/task-type-detail/task-type-detail').then((m) => m.TaskTypeDetail),
  },
  {
    path: 'map',
    title: 'Concept map — discpass.ch',
    loadComponent: () => import('./features/concept-map/concept-map').then((m) => m.ConceptMap),
  },
  {
    path: 'topics',
    title: 'Topics — discpass.ch',
    loadComponent: () => import('./features/topics/topics').then((m) => m.Topics),
  },
  {
    path: 'topics/:id',
    title: 'Topic — discpass.ch',
    loadComponent: () => import('./features/topic/topic').then((m) => m.Topic),
  },
  {
    path: 'practice',
    title: 'Practice — discpass.ch',
    loadComponent: () => import('./features/practice/practice').then((m) => m.Practice),
  },
  {
    path: 'practice/tasks/:id',
    title: 'Exam-style task — discpass.ch',
    loadComponent: () =>
      import('./features/task-practice/task-practice').then((m) => m.TaskPractice),
  },
  {
    path: 'labs',
    title: 'Labs — discpass.ch',
    loadComponent: () => import('./features/labs/labs').then((m) => m.Labs),
  },
  {
    path: 'labs/:id',
    title: 'Lab — discpass.ch',
    loadComponent: () => import('./features/labs/labs').then((m) => m.Labs),
  },
  {
    path: 'materials',
    title: 'Materials — discpass.ch',
    loadComponent: () => import('./features/materials/materials').then((m) => m.Materials),
  },
  { path: 'documents', redirectTo: 'materials' },
  {
    path: 'about',
    title: 'About & disclaimer — discpass.ch',
    loadComponent: () => import('./features/about/about').then((m) => m.About),
  },
  {
    path: '**',
    title: 'Page not found — discpass.ch',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
