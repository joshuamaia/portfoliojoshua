import { Page, expect, test } from '@playwright/test';
import { TOOL_IDS, ready, withPrefs } from './helpers';

const NAMES: Record<string, string> = {
  'json-studio': 'JSON Studio',
  'regex-studio': 'Regex Studio',
  'cron-studio': 'Cron Studio',
  'data-converter': 'Data Converter',
  'diff-merge': 'Diff & Merge Studio',
  'test-data-factory': 'Test Data Factory',
  'sql-studio': 'SQL Studio',
  'jwt-security': 'JWT & Security Studio',
  'api-contract': 'API Contract Studio',
  'data-privacy': 'Data Privacy Studio',
  'document-studio': 'Document Studio',
  'career-salary': 'Career & Salary Studio',
};

/** Falha se a página pedir algo fora do próprio site ou registrar violação de CSP/erros de script */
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

test('hub mostra a promessa e as ferramentas, e cada card abre a sua', async ({ page }) => {
  const problems = guard(page);
  await page.goto('/professional-tools/');
  await ready(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Professional Tools' })).toBeVisible();
  await expect(page.getByText('Sem cadastro. Sem backend. Seus dados ficam no seu navegador.')).toBeVisible();
  await expect(page.locator('.th-card')).toHaveCount(TOOL_IDS.length);
  for (const id of TOOL_IDS) {
    const name = NAMES[id];
    await page.getByRole('link', { name: `Abrir ${name}`, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/professional-tools/${id}/?$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
    await expect(page).toHaveTitle(new RegExp(`${name} · Professional Tools`));
    await page.getByRole('link', { name: 'Voltar ao Professional Tools' }).first().click();
    await expect(page).toHaveURL(/\/professional-tools\/?$/);
  }
  expect(problems).toEqual([]);
});

test('busca sem acento, filtro por categoria e favorito persistente', async ({ page }) => {
  await page.goto('/professional-tools/');
  await ready(page);
  const search = page.getByRole('searchbox', { name: 'Pesquisar ferramentas' });
  await search.fill('expressao');
  await expect(page.locator('.th-card')).not.toHaveCount(0);
  await expect(page.locator('.th-card', { hasText: 'Regex Studio' })).toBeVisible();
  await search.fill('quartz');
  await expect(page.locator('.th-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await expect(page.locator('.th-card')).toHaveCount(TOOL_IDS.length);

  await page.getByRole('button', { name: 'Adicionar JSON Studio às favoritas' }).click();
  await page.reload();
  await ready(page);
  await expect(page.getByRole('button', { name: 'Remover JSON Studio das favoritas' })).toBeVisible();
  // só preferências não sensíveis ficam salvas
  const saved = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('proTools')));
  expect(saved.length).toBeGreaterThan(0);
});

test('JSON Studio valida, aponta erro com linha e gera TypeScript', async ({ page }) => {
  const problems = guard(page);
  await page.goto('/professional-tools/json-studio/');
  await ready(page);
  const examples = page.getByRole('combobox', { name: 'Exemplos' });
  await examples.selectOption('invalid');
  await expect(page.getByText('JSON inválido')).toBeVisible();
  await expect(page.locator('.lab-error').first()).toContainText(/linha 4/i);
  await examples.selectOption('order');
  await expect(page.getByText('JSON válido').first()).toBeVisible();
  await page.getByRole('tab', { name: 'Árvore' }).click();
  await expect(page.getByRole('tab', { name: 'Árvore' })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', { name: 'Gerar código' }).click();
  await expect(page.locator('pre, textarea').filter({ hasText: 'interface' }).first()).toBeVisible();
  // nada do editor é salvo automaticamente
  const stored = await page.evaluate(() => JSON.stringify(localStorage));
  expect(stored).not.toContain('Cliente Exemplo');
  expect(problems).toEqual([]);
});

test('Regex Studio encontra correspondências e encerra padrão catastrófico por timeout', async ({ page, browserName }) => {
  const problems = guard(page);
  await page.goto('/professional-tools/regex-studio/');
  await ready(page);
  await page.getByRole('button', { name: /^E-mail/ }).click();
  await expect(page.locator('#rx-pattern-status')).toContainText('correspondência(s)');
  await page.getByRole('button', { name: /^Exemplo de padrão perigoso/ }).click();
  await page.getByRole('button', { name: 'Executar', exact: true }).click();
  await expect(page.getByText(/backtracking exponencial/)).toBeVisible();
  if (browserName === 'webkit') {
    // O motor de regex do WebKit (JavaScriptCore) conclui este exemplo em ~0,6 s, antes do prazo de 2 s;
    // nele vale o desfecho que ocorrer (timeout ou resultado), sempre com o alerta heurístico acima
    await expect(page.getByText(/o worker foi encerrado|Nenhuma correspondência/).first()).toBeVisible({ timeout: 10_000 });
  } else {
    await expect(page.getByText(/o worker foi encerrado/)).toBeVisible({ timeout: 10_000 });
  }
  // a interface continua responsiva depois do timeout
  await page.getByRole('button', { name: /^E-mail/ }).click();
  await expect(page.locator('#rx-pattern-status')).toContainText('correspondência(s)', { timeout: 10_000 });
  expect(problems).toEqual([]);
});

test('Cron Studio explica a expressão, lista execuções e recusa campos inválidos', async ({ page }) => {
  const problems = guard(page);
  await page.goto('/professional-tools/cron-studio/');
  await ready(page);
  const expr = page.getByRole('textbox', { name: 'Expressão', exact: true });
  await expr.fill('0 9 * * 1-5');
  await expect(page.locator('#cr-status')).toContainText('segunda a sexta');
  await expect(page.getByRole('heading', { name: 'Próximas execuções' })).toBeVisible();
  await expr.fill('61 * * * *');
  await expect(page.locator('#cr-status')).toContainText('Expressão inválida');
  await expect(expr).toHaveAttribute('aria-invalid', 'true');
  expect(problems).toEqual([]);
});

test('ferramentas funcionam em inglês', async ({ page }) => {
  await withPrefs(page, { lang: 'en' });
  await page.goto('/professional-tools/?lang=en');
  await ready(page);
  await expect(page.getByText('No registration. No backend. Your data stays in your browser.')).toBeVisible();
  await page.goto('/professional-tools/cron-studio/?lang=en');
  await ready(page);
  await page.getByRole('textbox', { name: 'Expression', exact: true }).fill('*/5 * * * *');
  await expect(page.locator('#cr-status')).toContainText('Every 5 minutes');
});

test('Data Converter converte CSV brasileiro para JSON e recusa XML com DOCTYPE', async ({ page }) => {
  const problems = guard(page);
  await page.goto('/professional-tools/data-converter/');
  await ready(page);
  await page.getByRole('combobox', { name: 'Exemplos' }).selectOption('csv-json');
  await expect(page.locator('.dc-detected')).toHaveText('detectado: CSV');
  await expect(page.locator('#dc-output')).toHaveValue(/"preço": 2\.5/);
  await page.getByRole('combobox', { name: 'Destino' }).selectOption('sql');
  await expect(page.locator('#dc-output')).toHaveValue(/INSERT INTO "dados"/);
  await page.locator('#dc-input').fill('<!DOCTYPE x [<!ENTITY e SYSTEM "file:///etc/passwd">]><x>&e;</x>');
  await expect(page.locator('#dc-status')).toContainText('DOCTYPE');
  expect(problems).toEqual([]);
});

test('Diff & Merge compara, navega pelo teclado e resolve conflito de três vias', async ({ page }) => {
  const problems = guard(page);
  await page.goto('/professional-tools/diff-merge/');
  await ready(page);
  await expect(page.locator('.df-result .pt-badge').first()).toContainText('diferença');
  await page.getByRole('button', { name: 'Próxima diferença' }).click();
  await expect(page.locator('[data-change="0"]').first()).toBeFocused();
  await page.getByRole('tab', { name: 'Merge de três vias' }).click();
  await expect(page.getByText(/1 conflito\(s\) · 3 mudança/)).toBeVisible();
  await expect(page.locator('#df-merged3')).toHaveValue(/<<<<<<< ours/);
  await page.getByRole('button', { name: 'Usar direita' }).click();
  await expect(page.getByText('Todos os conflitos resolvidos.')).toBeVisible();
  await expect(page.locator('#df-merged3')).not.toHaveValue(/<<<<<<</);
  expect(problems).toEqual([]);
});

test('Test Data Factory gera dados relacionados reproduzíveis e exporta SQL', async ({ page }) => {
  const problems = guard(page);
  await page.goto('/professional-tools/test-data-factory/');
  await ready(page);
  await page.getByRole('button', { name: 'Gerar dados' }).click();
  await expect(page.getByText(/515 registro\(s\) gerados/)).toBeVisible();
  await expect(page.getByText(/referência\(s\) inválida/)).toHaveCount(0);
  const first = await page.locator('.tf-table tbody tr').first().innerText();
  await page.getByRole('button', { name: 'Gerar dados' }).click();
  await expect.poll(() => page.locator('.tf-table tbody tr').first().innerText()).toBe(first);
  await page.getByRole('combobox', { name: 'Formato' }).selectOption('sql');
  await expect(page.locator('pre.pt-out')).toContainText('INSERT INTO "categorias"');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Baixar', exact: true }).click();
  expect((await download).suggestedFilename()).toBe('dados-ficticios.sql');
  expect(problems).toEqual([]);
});

test('SQL Studio roda SQLite real no worker e aponta erro de execução', async ({ page }) => {
  const problems = guard(page);
  await page.goto('/professional-tools/sql-studio/');
  await ready(page);
  await expect(page.getByText(/SQLite 3\.\d+/).first()).toBeVisible({ timeout: 15000 });
  await page.locator('#sq-editor').fill('SELECT COUNT(*) AS total FROM customers;');
  await page.getByRole('button', { name: 'Executar', exact: true }).click();
  await expect(page.locator('.sq-table')).toContainText('total');
  await page.locator('#sq-editor').fill('SELECT * FROM nao_existe;');
  await page.getByRole('button', { name: 'Executar', exact: true }).click();
  await expect(page.locator('.lab-error').first()).toContainText('nao_existe');
  expect(problems).toEqual([]);
});

test('JWT & Security verifica HS256, rejeita alg=none e limpa a sessão', async ({ page }) => {
  const problems = guard(page);
  await page.goto('/professional-tools/jwt-security/');
  await ready(page);
  await page.getByRole('button', { name: 'HS256 válido' }).click();
  await page.getByRole('button', { name: 'Verificar', exact: true }).click();
  await expect(page.getByText('Assinatura válida').first()).toBeVisible();
  await page.getByRole('button', { name: 'alg = none' }).click();
  await page.getByRole('button', { name: 'Verificar', exact: true }).click();
  await expect(page.getByText(/alg "none"/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Limpar dados da sessão' }).click();
  await expect(page.getByRole('textbox', { name: 'Token JWT' })).toHaveValue('');
  expect(await page.evaluate(() => Object.values(localStorage).some((v) => v.includes('eyJ')))).toBe(false);
  expect(problems).toEqual([]);
});

test('API Contract Studio valida o contrato, simula o mock local e gera cURL', async ({ page }) => {
  const problems = guard(page);
  await page.goto('/professional-tools/api-contract/');
  await ready(page);
  await expect(page.getByText('0 erro(s), 0 aviso(s)', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Contrato com erros' }).click();
  await expect(page.getByText('info.version é obrigatório.')).toBeVisible();
  await page.getByRole('button', { name: 'API de Pedidos (3.0)' }).click();
  await page.getByRole('tab', { name: 'Mock local' }).click();
  await page.getByRole('combobox', { name: 'Endpoint' }).selectOption('post /pedidos');
  await page.getByRole('button', { name: 'Enviar (simulado)' }).click();
  await expect(page.getByText('201 Created')).toBeVisible();
  await page.getByRole('tab', { name: 'Código' }).click();
  await page.getByRole('combobox', { name: 'Saída' }).selectOption('curl');
  await expect(page.locator('#ac-code')).toHaveValue(/curl -X POST 'https:\/\/api\.example\.com\/v1\/pedidos'/);
  expect(problems).toEqual([]);
});

test('Data Privacy Studio detecta e mascara dados fictícios sem guardar o texto', async ({ page }) => {
  const problems = guard(page);
  await page.goto('/professional-tools/data-privacy/');
  await ready(page);
  const out = page.locator('#dp-output');
  await expect(out).toHaveValue(/a\*\*\*@example\.com/, { timeout: 15000 });
  await expect(out).not.toHaveValue(/ana\.ficticia@example\.com/);
  await expect(out).not.toHaveValue(/4111 1111 1111 1111/);
  expect(await page.evaluate(() => Object.values(localStorage).some((v) => v.includes('ficticia')))).toBe(false);
  await page.getByRole('button', { name: 'Limpar dados da sessão' }).click();
  await expect(page.locator('#dp-output')).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('Document Studio une PDFs de exemplo, gira página e gera o arquivo localmente', async ({ page }) => {
  const problems = guard(page);
  await page.goto('/professional-tools/document-studio/');
  await ready(page);
  await page.getByRole('button', { name: 'Gerar PDFs de exemplo' }).click();
  await expect(page.locator('.ds-thumb img')).toHaveCount(5, { timeout: 20000 });
  await page.getByRole('button', { name: 'Girar 90° horário — 2' }).click();
  await page.getByRole('button', { name: 'Gerar PDF', exact: true }).click();
  await expect(page.locator('.ds-result')).toContainText('5', { timeout: 20000 });
  const download = page.waitForEvent('download');
  await page.locator('.ds-result a[download]').first().click();
  expect((await download).suggestedFilename()).toMatch(/\.pdf$/);
  await page.getByRole('button', { name: 'Limpar tudo' }).click();
  await expect(page.locator('.ds-thumb')).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('Career & Salary Studio calcula CLT 2026, compara com PJ e não salva valores', async ({ page }) => {
  const problems = guard(page);
  await page.goto('/professional-tools/career-salary/');
  await ready(page);
  await expect(page.getByText('Estimativas educacionais, não cálculo oficial de folha de pagamento.', { exact: false })).toBeVisible();
  await page.getByRole('spinbutton', { name: 'Salário bruto mensal' }).fill('5000');
  await page.getByRole('spinbutton', { name: 'Vale-refeição (pago pela empresa)' }).fill('0');
  await page.getByRole('spinbutton', { name: 'Plano de saúde (parte da empresa)' }).fill('0');
  await expect(page.locator('.cs-dl .cs-strong dd').first()).toHaveText('R$ 4.498,49');
  await page.getByRole('tab', { name: 'CLT × PJ' }).click();
  await expect(page.locator('#cs-compare')).toContainText('Total comparável');
  await expect(page.locator('.cs-bar path')).toHaveCount(10);
  await page.getByRole('tab', { name: 'Regras e fontes' }).click();
  await expect(page.getByRole('link', { name: /Lei nº 15\.270/ })).toHaveAttribute('href', /planalto\.gov\.br/);
  expect(await page.evaluate(() => Object.values(localStorage).some((v) => v.includes('5000') || v.includes('4498')))).toBe(false);
  expect(problems).toEqual([]);
});
