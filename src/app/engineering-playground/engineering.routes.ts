import { Routes } from '@angular/router';
import { L } from '../i18n/i18n';
import { LabId } from './lab.model';
import { labInfo } from './labs.catalog';

/** Título da aba: "<laboratório> · Engineering Playground" (o SeoService acrescenta o nome do autor) */
function title(id: LabId): L {
  const name = labInfo(id).name;
  return { pt: `${name.pt} · Engineering Playground`, en: `${name.en} · Engineering Playground` };
}

/** Cada laboratório é um chunk lazy independente (o SQLite/WebAssembly só é baixado no SQL Playground; o bpmn-js, no Workflow Lab) */
export const ENGINEERING_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/engineering-home.component').then((m) => m.EngineeringHomeComponent),
  },
  {
    path: 'terminal',
    data: { seoTitle: title('terminal') },
    loadComponent: () => import('./labs/dev-terminal/dev-terminal.component').then((m) => m.DevTerminalComponent),
  },
  {
    path: 'challenges',
    data: { seoTitle: title('challenges') },
    loadComponent: () => import('./labs/system-design/system-design.component').then((m) => m.SystemDesignComponent),
  },
  {
    path: 'algorithms',
    data: { seoTitle: title('algorithms') },
    loadComponent: () => import('./labs/algorithm-lab/algorithm-lab.component').then((m) => m.AlgorithmLabComponent),
  },
  {
    path: 'data-structures',
    data: { seoTitle: title('data-structures') },
    loadComponent: () => import('./labs/data-structures/data-structures.component').then((m) => m.DataStructuresComponent),
  },
  {
    path: 'sql',
    data: { seoTitle: title('sql') },
    loadComponent: () => import('./labs/sql-playground/sql-playground.component').then((m) => m.SqlPlaygroundComponent),
  },
  {
    path: 'architecture',
    data: { seoTitle: title('architecture') },
    loadComponent: () => import('./labs/architecture-lab/architecture-lab.component').then((m) => m.ArchitectureLabComponent),
  },
  {
    path: 'design-patterns',
    data: { seoTitle: title('design-patterns') },
    loadComponent: () => import('./labs/design-patterns-lab/design-patterns-lab.component').then((m) => m.DesignPatternsLabComponent),
  },
  {
    path: 'debugging',
    data: { seoTitle: title('debugging') },
    loadComponent: () => import('./labs/debugging-lab/debugging-lab.component').then((m) => m.DebuggingLabComponent),
  },
  {
    path: 'concurrency',
    data: { seoTitle: title('concurrency') },
    loadComponent: () => import('./labs/concurrency-lab/concurrency-lab.component').then((m) => m.ConcurrencyLabComponent),
  },
  {
    path: 'security',
    data: { seoTitle: title('security') },
    loadComponent: () => import('./labs/security-lab/security-lab.component').then((m) => m.SecurityLabComponent),
  },
  {
    path: 'performance',
    data: { seoTitle: title('performance') },
    loadComponent: () => import('./labs/performance-lab/performance-lab.component').then((m) => m.PerformanceLabComponent),
  },
  {
    path: 'workflow',
    data: { seoTitle: title('workflow') },
    loadComponent: () => import('./labs/workflow-lab/workflow-lab.component').then((m) => m.WorkflowLabComponent),
  },
];
