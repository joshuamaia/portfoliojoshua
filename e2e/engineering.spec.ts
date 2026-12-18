import { expect, test } from '@playwright/test';
import { ready, withPrefs } from './helpers';

const LABS: [id: string, name: string][] = [
  ['algorithms', 'Algorithm Lab'],
  ['architecture', 'Architecture Lab'],
  ['sql', 'SQL Playground'],
  ['data-structures', 'Data Structure Lab'],
  ['terminal', 'Dev Terminal'],
  ['challenges', 'System Design Challenge'],
];

test.beforeEach(async ({ page }) => {
  await withPrefs(page, { lang: 'pt-BR', theme: 'light' });
});

test('hub do Engineering Playground lista os 6 laboratórios e cada card abre o seu', async ({ page }) => {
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
