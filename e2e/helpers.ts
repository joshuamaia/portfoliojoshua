import { Page } from '@playwright/test';

/** Ferramentas publicadas em /professional-tools (atualizar a cada bloco) */
export const TOOL_IDS = ['json-studio', 'regex-studio', 'cron-studio', 'data-converter', 'diff-merge', 'test-data-factory', 'sql-studio', 'jwt-security', 'api-contract', 'data-privacy', 'document-studio', 'career-salary'];

export const ROUTES = [
  '/',
  '/trabalhos/',
  '/projetos/',
  '/escolaridades/',
  '/escolaridades/extra/',
  '/certificados/',
  '/acessibilidade/',
  '/explore/architecture/',
  '/explore/challenges/',
  '/explore/challenges/high-volume-messaging/?approach=kafka',
  '/explore/skills/',
  '/explore/timeline/',
  '/explore/resume/',
  '/playground/',
  ...['tic-tac-toe', 'memory', 'snake', 'number-merge', 'block-drop', 'minesweeper', 'sudoku', 'cube', 'maze-chase', 'neural-flight', 'pixel-expedition', 'chess'].map((id) => `/playground/${id}/`),
  '/engineering-playground/',
  ...['algorithms', 'architecture', 'sql', 'data-structures', 'terminal', 'challenges', 'concurrency', 'design-patterns', 'debugging', 'workflow', 'security', 'performance'].map((id) => `/engineering-playground/${id}/`),
  '/ai-playground/',
  ...['tokenization', 'attention', 'context-window', 'local-llm', 'sampling', 'prompt', 'embeddings', 'vector-search', 'neural-network', 'rag', 'agent', 'pipeline'].map((id) => `/ai-playground/${id}/`),
  '/professional-tools/',
  ...TOOL_IDS.map((id) => `/professional-tools/${id}/`),
];

export interface Prefs {
  lang?: 'pt-BR' | 'en';
  theme?: 'light' | 'dark';
  a11y?: Record<string, unknown>;
}

/** Define preferências salvas antes de a página carregar */
export async function withPrefs(page: Page, prefs: Prefs): Promise<void> {
  await page.addInitScript((p: Prefs) => {
    try {
      // Só na primeira carga: recarregar a página deve manter o que o teste alterou
      if (sessionStorage.getItem('__e2e_prefs')) return;
      sessionStorage.setItem('__e2e_prefs', '1');
      if (p.lang) localStorage.setItem('lang', p.lang);
      if (p.theme) localStorage.setItem('theme', p.theme);
      if (p.a11y) localStorage.setItem('a11y-prefs', JSON.stringify(p.a11y));
    } catch {}
  }, prefs);
}

/** Espera o Angular renderizar a página */
export async function ready(page: Page): Promise<void> {
  // O HTML pré-renderizado aparece antes; espera o Angular iniciar (ng-version) para interagir
  await page.waitForFunction(() => !!document.querySelector('app-root[ng-version]') && document.querySelectorAll('main *').length > 20);
  await page.waitForLoadState('networkidle');
}
