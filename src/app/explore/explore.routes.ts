import { Routes } from '@angular/router';
import { ExploreShellComponent } from './explore-shell/explore-shell.component';

/** Títulos por página (o SeoService compõe "<título> · Joshua Maia Rodrigues") */
export const EXPLORE_ROUTES: Routes = [
  {
    path: '',
    component: ExploreShellComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'architecture' },
      {
        path: 'architecture',
        data: { seoTitle: { pt: 'Architecture Explorer', en: 'Architecture Explorer' } },
        loadComponent: () =>
          import('./architecture/architecture-explorer.component').then((m) => m.ArchitectureExplorerComponent),
      },
      {
        path: 'challenges',
        data: { seoTitle: { pt: 'Engineering Challenges', en: 'Engineering Challenges' } },
        loadComponent: () => import('./challenges/challenge-list.component').then((m) => m.ChallengeListComponent),
      },
      {
        path: 'challenges/:id',
        data: { seoTitle: { pt: 'Engineering Challenges', en: 'Engineering Challenges' } },
        loadComponent: () => import('./challenges/challenge-detail.component').then((m) => m.ChallengeDetailComponent),
      },
      {
        path: 'skills',
        data: { seoTitle: { pt: 'Mapa de competências', en: 'Interactive Skills Map' } },
        loadComponent: () => import('./skills/skills-map.component').then((m) => m.SkillsMapComponent),
      },
      {
        path: 'timeline',
        data: { seoTitle: { pt: 'Linha do tempo profissional', en: 'Career Timeline' } },
        loadComponent: () => import('./timeline/career-timeline.component').then((m) => m.CareerTimelineComponent),
      },
      {
        path: 'resume',
        data: { seoTitle: { pt: 'Currículo direcionado', en: 'Tailored Resume' } },
        loadComponent: () => import('./resume/tailored-resume.component').then((m) => m.TailoredResumeComponent),
      },
    ],
  },
];
