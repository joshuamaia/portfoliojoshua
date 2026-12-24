import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

/*
 * Títulos, descriptions e canonical por página são definidos pelo SeoService
 * a partir de data.seo (textos em src/app/i18n/ui-strings.ts → meta).
 */
const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    data: { seo: 'home' },
    loadChildren: () => import('./home/home.module').then((m) => m.HomeModule),
  },
  // Endereço antigo da página inicial
  { path: 'home', pathMatch: 'full', redirectTo: '' },
  {
    path: 'trabalhos',
    data: { seo: 'experience' },
    loadChildren: () => import('./trabalho/trabalho.module').then((m) => m.TrabalhoModule),
  },
  {
    path: 'projetos',
    data: { seo: 'projects' },
    loadComponent: () => import('./projetos/projects-page.component').then((m) => m.ProjectsPageComponent),
  },
  {
    path: 'escolaridades',
    loadChildren: () => import('./escolaridades/escolaridades.module').then((m) => m.EscolaridadesModule),
  },
  {
    path: 'certificados',
    data: { seo: 'certificates' },
    loadChildren: () => import('./certificados/certificados.module').then((m) => m.CertificadosModule),
  },
  {
    path: 'acessibilidade',
    data: { seo: 'accessibility' },
    loadComponent: () =>
      import('./acessibilidade/accessibility-statement.component').then((m) => m.AccessibilityStatementComponent),
  },
  {
    path: 'explore',
    data: { seo: 'explore' },
    loadChildren: () => import('./explore/explore.routes').then((m) => m.EXPLORE_ROUTES),
  },
  {
    path: 'playground',
    data: { seo: 'playground' },
    loadChildren: () => import('./playground/playground.routes').then((m) => m.PLAYGROUND_ROUTES),
  },
  {
    path: 'engineering-playground',
    data: { seo: 'engineering' },
    loadChildren: () => import('./engineering-playground/engineering.routes').then((m) => m.ENGINEERING_ROUTES),
  },
  {
    path: 'ai-playground',
    data: { seo: 'ai' },
    loadChildren: () => import('./ai-playground/ai.routes').then((m) => m.AI_ROUTES),
  },
  {
    path: 'professional-tools',
    data: { seo: 'tools' },
    loadChildren: () => import('./professional-tools/tools.routes').then((m) => m.TOOLS_ROUTES),
  },
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      // O topo é tratado por scrollToTopOnPageChange (AppComponent): mudanças só de query não rolam a página
      scrollPositionRestoration: 'disabled',
      anchorScrolling: 'enabled',
    }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
