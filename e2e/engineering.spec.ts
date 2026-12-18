import { expect, test } from '@playwright/test';
import { ready, withPrefs } from './helpers';

const LABS: [id: string, name: string][] = [
  ['algorithms', 'Algorithm Lab'],
  ['architecture', 'Architecture Lab'],
  ['sql', 'SQL Playground'],
  ['data-structures', 'Data Structure Lab'],
  ['terminal', 'Dev Terminal'],
  ['challenges', 'System Design Challenge'],
  ['concurrency', 'Concurrency Lab'],
  ['design-patterns', 'Design Patterns Lab'],
  ['debugging', 'Debugging Lab'],
  ['workflow', 'Workflow Lab'],
  ['security', 'Security Lab'],
  ['performance', 'Performance Lab'],
];

test.beforeEach(async ({ page }) => {
  await withPrefs(page, { lang: 'pt-BR', theme: 'light' });
});

test('hub do Engineering Playground lista os 12 laboratórios e cada card abre o seu', async ({ page }) => {
  await page.goto('/engineering-playground/');
  await ready(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Engineering Playground' })).toBeVisible();
  await expect(page.locator('.eh-card')).toHaveCount(LABS.length);
  for (const [id, name] of LABS) {
    await page.getByRole('link', { name: `Abrir ${name}`, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/engineering-playground/${id}/?$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
    await expect(page).toHaveTitle(new RegExp(`${name} · Engineering Playground`));
    await page.getByRole('link', { name: 'Voltar ao Engineering Playground' }).click();
    await expect(page).toHaveURL(/\/engineering-playground\/?$/);
  }
  await page.getByRole('link', { name: 'Abrir Dev Terminal' }).click();
  await page.getByRole('link', { name: 'Voltar ao currículo' }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('Dev Terminal executa comandos com histórico e autocompletar', async ({ page }) => {
  await page.goto('/engineering-playground/terminal/');
  await ready(page);
  const input = page.getByRole('textbox').first();
  await input.fill('whoam');
  await input.press('Tab');
  // Como num shell, o autocompletar acrescenta um espaço após o comando único
  await expect(input).toHaveValue(/^whoami ?$/);
  await input.press('Enter');
  await expect(page.getByRole('log')).toContainText('Joshua Maia Rodrigues');
  await input.press('ArrowUp');
  await expect(input).toHaveValue(/^whoami ?$/);
});

test('System Design Challenge: responde uma questão e recebe explicação', async ({ page }) => {
  await page.goto('/engineering-playground/challenges/');
  await ready(page);
  await page.getByRole('button', { name: /Começar/ }).click();
  await page.getByRole('radio').first().check();
  await page.getByRole('button', { name: /Confirmar/ }).click();
  await expect(page.getByRole('status').filter({ hasText: /Correto|Incorreto|Resposta/ }).first()).toBeVisible();
});

test('Algorithm Lab ordena de verdade (a barra final fica ordenada)', async ({ page }) => {
  await page.goto('/engineering-playground/algorithms/');
  await ready(page);
  await page.getByRole('button', { name: 'Executar', exact: true }).click();
  await page.getByRole('button', { name: 'Concluir' }).click();
  // A altura de cada barra é proporcional ao valor: ao final, crescem da esquerda para a direita
  const heights = await page.locator('.sp-bars span').evaluateAll((els) => els.map((e) => parseFloat((e as HTMLElement).style.height)));
  expect(heights.length).toBeGreaterThan(5);
  expect([...heights].sort((a, b) => a - b)).toEqual(heights);
});

test('Data Structure Lab: busca na BST encontra o valor', async ({ page }) => {
  await page.goto('/engineering-playground/data-structures/');
  await ready(page);
  await page.getByLabel('Operação').selectOption('search');
  await page.getByLabel('Valor').fill('35');
  await page.getByRole('button', { name: 'Executar operação' }).click();
  // A busca tem poucos passos: a animação termina sozinha (clicar em "Concluir" seria uma corrida)
  await expect(page.locator('.ds-msg')).toContainText('Encontrado', { timeout: 15_000 });
});

test('SQL Playground: executa SQL no SQLite (WebAssembly) e valida um desafio', async ({ page }) => {
  await page.goto('/engineering-playground/sql/');
  await ready(page);
  await expect(page.locator('.sq-status')).toContainText('Banco pronto', { timeout: 30000 });
  const editor = page.locator('#sql-input');
  await editor.fill('SELECT COUNT(*) FROM customers;');
  await editor.press('Control+Enter');
  await expect(page.locator('app-sql-result td').nth(1)).toHaveText('30');
  await page.getByRole('tab', { name: 'Desafios' }).click();
  await editor.fill("SELECT name, city FROM customers WHERE state = 'SP' ORDER BY name;");
  await page.getByRole('button', { name: 'Verificar resposta' }).click();
  await expect(page.locator('.sq-challenge')).toContainText('Correto!');
});

test('Architecture Lab: a simulação gera métricas e é identificada como educacional', async ({ page }) => {
  await page.goto('/engineering-playground/architecture/');
  await ready(page);
  await expect(page.getByRole('note')).toContainText('Simulação educacional');
  await page.getByLabel('Velocidade').selectOption('5');
  await page.getByRole('button', { name: 'Iniciar', exact: true }).click();
  await expect(page.locator('.al-tiles')).toContainText('req/s');
  await expect.poll(async () => Number((await page.locator('.al-tiles div').last().locator('dd').innerText()).replace(/\D/g, '')), { timeout: 10000 }).toBeGreaterThan(50);
  await page.getByRole('button', { name: 'Pausar' }).click();
});

for (const id of ['concurrency', 'design-patterns', 'debugging', 'workflow', 'security', 'performance']) {
  test(`Demonstração rápida de ${id}: percorre as etapas, mostra o conceito e pode ser interrompida`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.text().includes('Content Security Policy') && errors.push(m.text()));
    await page.goto(`/engineering-playground/${id}/`);
    await ready(page);
    const demo = page.locator('app-quick-demo');
    await demo.getByRole('button', { name: 'Iniciar demonstração' }).click();
    const next = demo.getByRole('button', { name: 'Próxima etapa' });
    for (let i = 0; i < 12 && (await next.count()); i++) {
      await expect(demo).not.toContainText('não pôde ser concluída');
      await page.waitForTimeout(900);
      if (await next.count()) await next.click();
    }
    await expect(demo).toContainText('O que você viu');
    await demo.getByRole('button', { name: 'Ver de novo' }).click();
    await demo.getByRole('button', { name: 'Interromper' }).click();
    await expect(demo.getByRole('button', { name: 'Iniciar demonstração' })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('Concurrency Lab: a condição de corrida perde incrementos e a proteção corrige', async ({ page }) => {
  await page.goto('/engineering-playground/concurrency/');
  await ready(page);
  const result = page.getByRole('region', { name: 'Resultado' });
  const protection = page.locator('.cc-checks input').first();
  await protection.uncheck();
  await page.getByRole('button', { name: 'Concluir', exact: true }).click();
  await expect(result.getByRole('status')).toContainText('✗');
  await protection.check();
  await page.getByRole('button', { name: 'Concluir', exact: true }).click();
  await expect(result.getByRole('status')).toContainText('✓');
});

test('Design Patterns Lab: busca e abre um padrão', async ({ page }) => {
  await page.goto('/engineering-playground/design-patterns/');
  await ready(page);
  await page.getByRole('searchbox').fill('circuit');
  await page.locator('.dp-item').first().click();
  await expect(page.getByRole('heading', { level: 2, name: 'Circuit Breaker' })).toBeVisible();
});

test('Debugging Lab: abre um incidente, avalia uma hipótese e libera as ações', async ({ page }) => {
  await page.goto('/engineering-playground/debugging/');
  await ready(page);
  await page.getByRole('button', { name: /^Investigar/ }).first().click();
  await expect(page.locator('.db-alert')).toContainText('Alerta');
  await expect(page.locator('.db-alert')).toContainText('fictíci');
  const hypotheses = page.getByRole('region', { name: 'Hipóteses' });
  await expect(page.getByText('Avalie ao menos uma hipótese')).toBeVisible();
  await hypotheses.getByRole('radio').first().check();
  await hypotheses.getByRole('button', { name: 'Avaliar hipótese' }).click();
  await expect(page.getByText('Avalie ao menos uma hipótese')).toHaveCount(0);
});

test('Security Lab: assina um JWT real, recusa o adulterado e abre os dez módulos', async ({ page }) => {
  await page.goto('/engineering-playground/security/');
  await ready(page);
  await expect(page.locator('app-sec-jwt')).toBeVisible();
  const verdict = page.locator('app-sec-jwt').getByRole('status').first();
  await expect(verdict).toHaveClass(/lab-ok/);
  await page.getByRole('button', { name: 'Virar administrador' }).click();
  await expect(verdict).toHaveClass(/lab-error/);
  await expect(page.locator('.sl-tab')).toHaveCount(10);
  for (const tab of await page.locator('.sl-tab').all()) {
    await tab.click();
    await expect(tab).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('.sl-module .lab-panel').first()).toBeVisible();
  }
});

test('Performance Lab: mede de verdade, guarda o histórico e cancela', async ({ page }) => {
  await page.goto('/engineering-playground/performance/');
  await ready(page);
  await page.getByRole('button', { name: 'Executar benchmark' }).click();
  await expect(page.locator('app-bench-chart')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.pf-history li')).toHaveCount(1);
  await page.reload();
  await ready(page);
  await expect(page.locator('.pf-history li')).toHaveCount(1);
  await page.getByRole('button', { name: 'Detecção de mudanças' }).click();
  await page.getByRole('button', { name: 'Executar benchmark' }).click();
  await expect(page.getByRole('row', { name: /Filhos verificados/ })).toContainText('0');
  await page.getByRole('button', { name: 'Apagar histórico' }).click();
  await expect(page.locator('.pf-history')).toHaveCount(0);
});

test('Workflow Lab: simula, edita, exporta e importa um BPMN sem requisições externas', async ({ page }) => {
  await page.goto('/engineering-playground/workflow/');
  await ready(page);
  const external: string[] = [];
  page.on('request', (r) => !/^(http:\/\/(localhost|127\.0\.0\.1)|data:|blob:)/.test(r.url()) && external.push(r.url()));
  await page.getByLabel('Cenário').selectOption('purchase');
  await expect(page.locator('.wf-canvas [data-element-id="Manager"]').first()).toBeVisible();
  await page.getByLabel('Velocidade').selectOption('10');
  await page.getByRole('button', { name: 'Iniciar', exact: true }).click();
  await page.getByRole('button', { name: /^Aprovar: #1/ }).click({ timeout: 15_000 });
  await expect(page.getByText('Todas as instâncias terminaram.')).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Modelar', exact: true }).click();
  await page.getByRole('combobox', { name: 'Elemento', exact: true }).selectOption('Order');
  await page.getByLabel('Nome', { exact: true }).fill('Pagar e arquivar');
  await page.getByLabel('Nome', { exact: true }).press('Tab');
  await expect(page.getByRole('button', { name: 'Desfazer' })).toBeEnabled();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exportar BPMN' }).click()]);
  expect(download.suggestedFilename()).toBe('aprovacao-de-compras.bpmn');
  await page.locator('input[type=file]').setInputFiles({ name: 'x.bpmn', mimeType: 'text/xml', buffer: Buffer.from('<!DOCTYPE a [<!ENTITY b "c">]><a/>') });
  await expect(page.locator('.wf-process').getByRole('alert')).toContainText('recusado');
  await page.locator('input[type=file]').setInputFiles(await download.path());
  await expect(page.locator('.wf-process option:checked')).toContainText('Modelo próprio');
  await expect(page.getByRole('region', { name: 'Validação' })).toContainText('Processo válido');
  expect(external).toEqual([]);
});
