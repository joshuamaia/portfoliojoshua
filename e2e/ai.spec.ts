import { Page, expect, test } from '@playwright/test';
import { ready, withPrefs } from './helpers';

const LABS: [id: string, name: string][] = [
  ['tokenization', 'Tokenization Lab'],
  ['embeddings', 'Embedding & Similarity Lab'],
  ['rag', 'RAG Lab'],
  ['sampling', 'Temperature & Sampling Lab'],
  ['agent', 'AI Agent Lab'],
  ['context-window', 'Context Window Lab'],
];

/** Falha se a página pedir algo fora do próprio site (nenhuma API de IA) ou registrar violação de CSP/erros */
function guard(page: Page): string[] {
  const problems: string[] = [];
  page.on('request', (r) => {
    const url = new URL(r.url());
    if (!['http:', 'https:'].includes(url.protocol)) return;
    if (url.origin !== new URL(page.url() === 'about:blank' ? r.url() : page.url()).origin) problems.push(`externa: ${r.url()}`);
  });
  page.on('console', (m) => {
    if (m.type() === 'error' && /Content Security Policy|Refused/.test(m.text())) problems.push(`CSP: ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`erro: ${e.message}`));
  return problems;
}

test.beforeEach(async ({ page }) => {
  await withPrefs(page, { lang: 'pt-BR', theme: 'light' });
});

test('hub do AI Playground mostra as garantias e os 6 laboratórios, e cada card abre o seu', async ({ page }) => {
  const problems = guard(page);
  await page.goto('/ai-playground/');
  await ready(page);
  await expect(page.getByRole('heading', { level: 1, name: 'AI Playground' })).toBeVisible();
  await expect(page.getByText('Processamento 100% local').first()).toBeVisible();
  await expect(page.getByText('Sem custos com APIs')).toBeVisible();
  await expect(page.locator('.ah-card')).toHaveCount(LABS.length);
  for (const [id, name] of LABS) {
    await page.getByRole('link', { name: `Abrir ${name}`, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/ai-playground/${id}/?$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
    await expect(page).toHaveTitle(new RegExp(`${name} · AI Playground`));
    await page.getByRole('link', { name: 'Voltar ao AI Playground' }).click();
    await expect(page).toHaveURL(/\/ai-playground\/?$/);
  }
  expect(problems).toEqual([]);
});

test('Tokenization Lab tokeniza com o vocabulário local e alterna para IDs', async ({ page }) => {
  const problems = guard(page);
  await page.goto('/ai-playground/tokenization/');
  await ready(page);
  await page.getByRole('textbox', { name: 'Texto a tokenizar' }).fill('hello world');
  const list = page.getByRole('listbox');
  await expect(list.getByRole('option')).toHaveCount(2);
  await page.getByRole('button', { name: 'IDs', exact: true }).click();
  await expect(list.getByRole('option').first()).toHaveText('15339');
  await expect(page.locator('.tz-compare tbody tr')).toHaveCount(5);
  expect(problems).toEqual([]);
});

test('Embedding Lab detalha o cosseno de um par', async ({ page }) => {
  await page.goto('/ai-playground/embeddings/');
  await ready(page);
  await page.getByRole('button', { name: /^F1 × F2:/ }).click();
  await expect(page.locator('.em-formula')).toContainText('cos(θ)');
  await expect(page.getByRole('img', { name: /projeção 2D/ })).toBeVisible();
});

test('RAG Lab recupera trechos, monta o contexto e responde com fontes', async ({ page }) => {
  const problems = guard(page);
  await page.goto('/ai-playground/rag/');
  await ready(page);
  await page.getByRole('button', { name: 'Qual o tempo de resposta para um incidente SEV1?' }).click();
  await expect(page.locator('.rg-hit').first()).toContainText('Procedimento de incidentes');
  await expect(page.locator('.rg-answer')).toContainText('15 minutos');
  await expect(page.locator('.rg-prompt')).toContainText('[1]');
  await expect(page.getByText(/\d+ tokens \(cl100k_base\)/)).toBeVisible();
  await page.getByRole('button', { name: 'Qual é a capital da Austrália?' }).click();
  await expect(page.locator('.rg-answer')).toContainText('Não encontrei');
  expect(problems).toEqual([]);
});

test('Sampling Lab amostra e compara configurações', async ({ page }) => {
  await page.goto('/ai-playground/sampling/');
  await ready(page);
  await page.getByRole('button', { name: 'Amostrar 1 000' }).click();
  await expect(page.getByText('Total de amostras: 1000')).toBeVisible();
  await page.getByRole('button', { name: 'Aplicar: Determinístico' }).click();
  await expect(page.locator('.sp-out')).toHaveCount(0);
  await expect(page.locator('.sp-cur')).toContainText('100.0%');
});

test('Agent Lab executa um cenário até a conclusão e falha com ferramenta indisponível', async ({ page }) => {
  await page.goto('/ai-playground/agent/');
  await ready(page);
  await page.getByRole('button', { name: 'Investigação de incidente' }).click();
  await page.getByRole('button', { name: 'Próximo passo' }).click();
  await expect(page.locator('.ag-state[aria-current]')).toContainText('Planejamento');
  await page.getByRole('button', { name: 'Executar até o fim' }).click();
  await expect(page.locator('.ag-conclusion')).toContainText('db-pool-exhausted');
  await page.getByLabel('Ferramenta indisponível').selectOption('search');
  await page.getByRole('button', { name: 'Reiniciar' }).click();
  await page.getByRole('button', { name: 'Executar até o fim' }).click();
  await expect(page.getByRole('alert')).toContainText('falhou');
});

test('Context Window Lab mostra estouro e aplica compactação', async ({ page }) => {
  await page.goto('/ai-playground/context-window/');
  await ready(page);
  await expect(page.getByText(/Estouro: o contexto excede/)).toBeVisible();
  await page.getByRole('radio', { name: /Compactação/ }).check();
  await expect(page.locator('.cw-sumtext')).toBeVisible();
  await expect(page.locator('.cw-compacted').first()).toBeVisible();
  await expect(page.getByText(/Estouro: o contexto excede/)).toHaveCount(0);
});
