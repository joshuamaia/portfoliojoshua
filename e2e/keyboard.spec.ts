import { expect, test } from '@playwright/test';
import { ready, withPrefs } from './helpers';

test.beforeEach(async ({ page }) => {
  await withPrefs(page, { lang: 'pt-BR', theme: 'light' });
  await page.goto('/');
  await ready(page);
});

test('o primeiro Tab mostra o atalho para o conteúdo principal, que leva o foco ao <main>', async ({ page }) => {
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Pular para o conteúdo principal' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('main#conteudo')).toBeFocused();
});

test('o foco é sempre visível (contorno) nos controles', async ({ page }) => {
  for (let i = 0; i < 6; i++) await page.keyboard.press('Tab');
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
  expect(outline).not.toBe('none');
});

test('não há tabindex positivo', async ({ page }) => {
  const positive = await page.locator('[tabindex]').evaluateAll((els) => els.filter((e) => Number(e.getAttribute('tabindex')) > 0).length);
  expect(positive).toBe(0);
});

test('painel de acessibilidade: abre pelo teclado, prende o foco, fecha com Escape e devolve o foco', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Abrir painel de acessibilidade' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Acessibilidade' });
  await expect(dialog).toBeVisible();

  // Diálogo modal: o restante da página fica inerte. O Tab percorre os controles do
  // diálogo e, no fim, pode ir à interface do navegador, nunca ao conteúdo de trás.
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab');
    const where = await page.evaluate(() => {
      const el = document.activeElement;
      return !el || el === document.body || el === document.documentElement ? 'browser' : el.closest('dialog') ? 'dialog' : 'page';
    });
    expect(where).not.toBe('page');
  }

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('alternâncias do painel funcionam pelo teclado (Espaço) e anunciam o estado', async ({ page }) => {
  await page.getByRole('button', { name: 'Abrir painel de acessibilidade' }).click();
  const toggle = page.getByRole('button', { name: 'Destacar links' });
  await toggle.focus();
  await page.keyboard.press('Space');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveClass(/a11y-highlight-links/);
});

test('abas do Architecture Explorer respondem às setas', async ({ page }) => {
  await page.goto('/explore/architecture/');
  await ready(page);
  const selected = page.locator('[role="tab"][aria-selected="true"]');
  await selected.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[role="tab"][aria-selected="true"]')).toHaveText(/Microservices/);
  await expect(page.locator('[role="tab"][aria-selected="true"]')).toBeFocused();
});

test('menu móvel fecha com Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const toggle = page.getByRole('button', { name: 'Abrir ou fechar o menu' });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});
