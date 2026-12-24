import { Routes } from '@angular/router';
import { L } from '../i18n/i18n';
import { ToolId } from './tool.model';
import { TOOLS } from './tools.catalog';

type Loader = NonNullable<Routes[number]['loadComponent']>;

/**
 * Um chunk lazy por ferramenta; o Record obriga a registrar o carregador de cada id do catálogo.
 * Bibliotecas pesadas (SQLite, pdf-lib, PDF.js, yaml) são importadas dinamicamente dentro de cada
 * ferramenta, só quando a função que precisa delas é usada.
 */
const TOOL_LOADERS: Record<ToolId, Loader> = {
  'json-studio': () => import('./tools/json-studio/json-studio.component').then((m) => m.JsonStudioComponent),
  'regex-studio': () => import('./tools/regex-studio/regex-studio.component').then((m) => m.RegexStudioComponent),
  'cron-studio': () => import('./tools/cron-studio/cron-studio.component').then((m) => m.CronStudioComponent),
  'data-converter': () => import('./tools/data-converter/data-converter.component').then((m) => m.DataConverterComponent),
  'diff-merge': () => import('./tools/diff-merge/diff-merge.component').then((m) => m.DiffMergeComponent),
  'test-data-factory': () => import('./tools/test-data-factory/test-data-factory.component').then((m) => m.TestDataFactoryComponent),
  'sql-studio': () => import('./tools/sql-studio/sql-studio.component').then((m) => m.SqlStudioComponent),
  'jwt-security': () => import('./tools/jwt-security/jwt-security.component').then((m) => m.JwtSecurityComponent),
  'api-contract': () => import('./tools/api-contract/api-contract.component').then((m) => m.ApiContractComponent),
  'data-privacy': () => import('./tools/data-privacy/data-privacy.component').then((m) => m.DataPrivacyComponent),
  'document-studio': () => import('./tools/document-studio/document-studio.component').then((m) => m.DocumentStudioComponent),
  'career-salary': () => import('./tools/career-salary/career-salary.component').then((m) => m.CareerSalaryComponent),
};

/** Título da aba: "<ferramenta> · Professional Tools" (o SeoService acrescenta o nome do autor) */
const title = (name: L): L => ({ pt: `${name.pt} · Professional Tools`, en: `${name.en} · Professional Tools` });

export const TOOLS_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/tools-home.component').then((m) => m.ToolsHomeComponent),
  },
  ...TOOLS.map((tool) => ({ path: tool.id, data: { seoTitle: title(tool.name) }, loadComponent: TOOL_LOADERS[tool.id] })),
];
