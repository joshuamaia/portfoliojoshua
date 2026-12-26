import AxeBuilder from '@axe-core/playwright';
import { Locator, Page, expect, test } from '@playwright/test';
import { ready, withPrefs } from './helpers';

/*
 * Edição de texto com interações reais de teclado e mouse (digitação sequencial, cursor, seleção,
 * atalhos), nos editores com destaque de sintaxe e em campos nativos. Roda também em Firefox e
 * WebKit (playwright.browsers.config.ts) e com toque no projeto de celular.
 */

const caret = (el: Locator) => el.evaluate((t: HTMLTextAreaElement | HTMLInputElement) => ({ s: t.selectionStart ?? -1, e: t.selectionEnd ?? -1, v: t.value }));
const focused = (el: Locator) => el.evaluate((t) => document.activeElement === t);

/** O cursor está dentro da área visível do próprio campo (que é quem rola) */
const caretVisible = (el: Locator) =>
  el.evaluate((t: HTMLTextAreaElement) => {
    const cs = getComputedStyle(t);
    const lh = parseFloat(cs.lineHeight);
    const line = t.value.slice(0, t.selectionStart).split('\n').length;
    const y = parseFloat(cs.paddingTop) + (line - 1) * lh;
    return y + lh * 0.3 >= t.scrollTop && y + lh * 0.7 <= t.scrollTop + t.clientHeight;
  });

/** Leva o cursor à posição n (setas a partir do início, como uma pessoa faria) */
async function moveTo(page: Page, el: Locator, n: number): Promise<void> {
  await el.click();
  await page.keyboard.press('ControlOrMeta+Home');
  for (let i = 0; i < n; i++) await page.keyboard.press('ArrowRight');
}

test.beforeEach(async ({ page }) => {
  await withPrefs(page, { lang: 'pt-BR', theme: 'light' });
});

test('SQL Playground: digitação no meio, acentos, seleção, recortar/colar, desfazer/refazer e Enter', async ({ page }) => {
  await page.goto('/engineering-playground/sql/');
  await ready(page);
  const ed = page.locator('#sql-input');
  await ed.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('SELECT nome FROM clientes;', { delay: 5 });
  await expect(ed).toHaveValue('SELECT nome FROM clientes;');

  // edição no meio da linha: depois de "SELECT "
  await moveTo(page, ed, 7);
  await page.keyboard.type('id, ', { delay: 5 });
  let c = await caret(ed);
  expect(c.v).toBe('SELECT id, nome FROM clientes;');
  expect(c.s).toBe(11);

  // início e fim da linha
  await page.keyboard.press('Home');
  await page.keyboard.type('-- consulta ção 😀\n', { delay: 5 });
  await page.keyboard.press('End');
  await page.keyboard.type(' -- fim', { delay: 5 });
  c = await caret(ed);
  expect(c.v).toBe('-- consulta ção 😀\nSELECT id, nome FROM clientes; -- fim');
  expect(c.s).toBe(c.v.length);

  // seleção parcial pelo teclado e recortar/colar
  for (let i = 0; i < 7; i++) await page.keyboard.press('Shift+ArrowLeft');
  c = await caret(ed);
  expect(c.v.slice(c.s, c.e)).toBe(' -- fim');
  await page.keyboard.press('ControlOrMeta+x');
  await expect(ed).toHaveValue('-- consulta ção 😀\nSELECT id, nome FROM clientes;');
  await page.keyboard.press('ControlOrMeta+Home');
  await page.keyboard.press('ControlOrMeta+v');
  await expect(ed).toHaveValue(' -- fim-- consulta ção 😀\nSELECT id, nome FROM clientes;');

  // desfazer e refazer
  await page.keyboard.press('ControlOrMeta+z');
  await expect(ed).toHaveValue('-- consulta ção 😀\nSELECT id, nome FROM clientes;');
  await page.keyboard.press('ControlOrMeta+Shift+z');
  await expect(ed).toHaveValue(' -- fim-- consulta ção 😀\nSELECT id, nome FROM clientes;');

  // Backspace e Delete
  await page.keyboard.press('ControlOrMeta+Home');
  await page.keyboard.press('Delete');
  await page.keyboard.press('End');
  await page.keyboard.press('Backspace');
  await expect(ed).toHaveValue('-- fim-- consulta ção \nSELECT id, nome FROM clientes;');

  // a camada de cores mostra o mesmo texto do campo
  await expect(page.locator('.ce-code')).toContainText('SELECT id, nome FROM clientes;');
  expect(await focused(ed)).toBe(true);
});

test('SQL Playground: Tab indenta, Shift+Tab recua e Esc libera o Tab para sair do editor', async ({ page }) => {
  await page.goto('/engineering-playground/sql/');
  await ready(page);
  const ed = page.locator('#sql-input');
  await ed.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('SELECT 1\nFROM t', { delay: 5 });
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Tab');
  await expect(ed).toHaveValue('  SELECT 1\n  FROM t');
  expect(await focused(ed)).toBe(true);
  await page.keyboard.press('Shift+Tab');
  await expect(ed).toHaveValue('SELECT 1\nFROM t');
  await expect(page.locator('#sql-input-keys')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Tab');
  expect(await focused(ed)).toBe(false);
  await expect(ed).toHaveValue('SELECT 1\nFROM t');
});

test('SQL Playground: conteúdo extenso — Page Down, setas e Ctrl+End mantêm o cursor visível; executar não tira o foco', async ({ page }) => {
  await page.goto('/engineering-playground/sql/');
  await ready(page);
  const ed = page.locator('#sql-input');
  const long = Array.from({ length: 120 }, (_, i) => `SELECT ${i} AS n; -- linha ${i} ${'x'.repeat(i % 9 === 0 ? 140 : 4)}`).join('\n');
  await ed.fill(long);
  await ed.click();
  await page.keyboard.press('ControlOrMeta+Home');
  await page.keyboard.press('PageDown');
  await page.waitForTimeout(150);
  expect((await caret(ed)).s).toBeGreaterThan(0);
  expect(await caretVisible(ed)).toBe(true);
  await page.keyboard.press('ControlOrMeta+Home');
  for (let i = 0; i < 50; i++) await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(150);
  expect(await caretVisible(ed)).toBe(true);
  await page.keyboard.press('ControlOrMeta+End');
  await page.waitForTimeout(150);
  expect(await caretVisible(ed)).toBe(true);
  // digitação no fim do texto longo continua precisa
  await page.keyboard.type(' -- ok', { delay: 5 });
  expect((await caret(ed)).v.endsWith(' -- ok')).toBe(true);
  // só a janela visível da camada de cores é renderizada
  expect(await page.locator('.ce-line').count()).toBeLessThan(120);
  await page.keyboard.press('ControlOrMeta+Enter');
  await expect(page.locator('.lab-table, .sq-result, [role=status]').first()).toBeVisible();
  expect(await focused(ed)).toBe(true);
});

test('Regex Studio: padrão e texto editáveis no meio enquanto os resultados atualizam; padrão perigoso não trava a digitação', async ({ page }) => {
  await page.goto('/professional-tools/regex-studio/');
  await ready(page);
  const pattern = page.locator('#rx-pattern');
  await pattern.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('\\d+', { delay: 10 });
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.type('{2,}', { delay: 10 });
  await expect(pattern).toHaveValue('\\d{2,}+');
  await page.keyboard.press('End');
  await page.keyboard.press('Backspace');
  await expect(pattern).toHaveValue('\\d{2,}');

  const text = page.locator('#rx-text');
  await text.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('pedido 7 e 42, código 1234', { delay: 10 });
  await expect(page.locator('#rx-pattern-status')).toContainText('2 correspondência(s)');
  await moveTo(page, text, 7);
  await page.keyboard.type('99 ', { delay: 10 });
  await expect(text).toHaveValue('pedido 99 7 e 42, código 1234');
  expect((await caret(text)).s).toBe(10);
  await expect(page.locator('#rx-pattern-status')).toContainText('3 correspondência(s)');
  expect(await focused(text)).toBe(true);

  // padrão catastrófico: o worker processa; a digitação no texto segue imediata
  await pattern.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('^(a+)+$', { delay: 10 });
  await text.click();
  await page.keyboard.press('ControlOrMeta+a');
  const t0 = Date.now();
  await page.keyboard.type('a'.repeat(30) + '!', { delay: 0 });
  expect(Date.now() - t0).toBeLessThan(3000);
  await expect(text).toHaveValue('a'.repeat(30) + '!');
});

test('JSON Studio: conteúdo temporariamente inválido é mantido, com erro na linha, até ser corrigido', async ({ page }) => {
  await page.goto('/professional-tools/json-studio/');
  await ready(page);
  const ed = page.locator('#js-editor');
  await ed.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('{\n  "nome": "Ana",\n  "idade": ', { delay: 5 });
  await page.waitForTimeout(600);
  // nada foi reformatado nem apagado enquanto o JSON está incompleto
  await expect(ed).toHaveValue('{\n  "nome": "Ana",\n  "idade": ');
  await expect(ed).toHaveAttribute('aria-invalid', 'true');
  await page.keyboard.type('30\n}', { delay: 5 });
  await expect(ed).toHaveValue('{\n  "nome": "Ana",\n  "idade": 30\n}');
  await expect(ed).not.toHaveAttribute('aria-invalid', 'true');
  expect(await focused(ed)).toBe(true);
});

test('campos numéricos mantêm o que está sendo digitado ("007", "-") e ajustam só ao sair', async ({ page }) => {
  await page.goto('/engineering-playground/data-structures/');
  await ready(page);
  const n = page.locator('input[type=number]:visible').first();
  await n.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('-', { delay: 10 });
  await expect(n).toHaveValue('');
  expect(await n.evaluate((e: HTMLInputElement) => e.validity.badInput || e.value === '')).toBe(true);
  await page.keyboard.press('Backspace');
  await page.keyboard.type('007', { delay: 10 });
  await expect(n).toHaveValue('007');
  await page.keyboard.press('Tab');
  await expect(n).toHaveValue('7');
});

test('campo nativo multilinha (Prompt Lab): digitação, Enter e edição no meio', async ({ page }) => {
  await page.goto('/ai-playground/prompt/');
  await ready(page);
  const ta = page.locator('textarea:visible').first();
  await ta.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('Você é um assistente.\nResponda em português.', { delay: 5 });
  await moveTo(page, ta, 7);
  await page.keyboard.type('sempre ', { delay: 5 });
  await expect(ta).toHaveValue('Você é sempre um assistente.\nResponda em português.');
  expect(await focused(ta)).toBe(true);
});

test('editor com foco e dica de teclado visível não tem violações de acessibilidade', async ({ page }) => {
  await page.goto('/professional-tools/json-studio/');
  await ready(page);
  await page.locator('#js-editor').click();
  await expect(page.locator('#js-editor-keys')).toBeVisible();
  const results = await new AxeBuilder({ page }).include('app-code-editor').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
});

test('toque: tocar no editor posiciona o cursor e o teclado digita; fonte de pelo menos 16px evita o zoom do iOS', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await withPrefs(page, { lang: 'pt-BR', theme: 'light' });
  await page.goto('/engineering-playground/sql/');
  await ready(page);
  const ed = page.locator('#sql-input');
  expect(await ed.evaluate((t) => parseFloat(getComputedStyle(t).fontSize))).toBeGreaterThanOrEqual(16);
  await ed.tap();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('SELECT 1;', { delay: 10 });
  await expect(ed).toHaveValue('SELECT 1;');
  // nenhum campo de texto visível abaixo de 16px no celular
  const small = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]), textarea, select')]
      .filter((e) => e.offsetParent && parseFloat(getComputedStyle(e).fontSize) < 16)
      .map((e) => e.id || e.tagName),
  );
  expect(small).toEqual([]);
  await context.close();
});
