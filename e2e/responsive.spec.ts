import { expect, test } from '@playwright/test';
import { ROUTES, ready, withPrefs } from './helpers';

async function horizontalOverflow(page: import('@playwright/test').Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

test.describe('reflow e ampliação', () => {
  for (const route of ROUTES) {
    test(`320 px (equivalente a zoom de 400%) sem rolagem horizontal: ${route}`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await withPrefs(page, { lang: 'pt-BR' });
      await page.goto(route);
      await ready(page);
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    });
  }

  for (const route of ['/', '/trabalhos/', '/projetos/', '/acessibilidade/']) {
    test(`texto em 200% (painel) sem perda de conteúdo: ${route}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await withPrefs(page, { lang: 'pt-BR', a11y: { textScale: 2 } });
      await page.goto(route);
      await ready(page);
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe('32px');
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    });
  }

  test('espaçamentos da WCAG 1.4.12 não cortam conteúdo', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await withPrefs(page, { lang: 'pt-BR', a11y: { lineHeight: true, letterSpacing: true, wordSpacing: true } });
    await page.goto('/');
    await ready(page);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
  });

  test('orientação horizontal no celular', async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto('/');
    await ready(page);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    await expect(page.getByRole('button', { name: 'Abrir painel de acessibilidade' })).toBeVisible();
  });

  test('áreas de toque dos controles têm pelo menos 24×24 px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await ready(page);
    const small = await page.locator('header button, header a, .a11y-fab, .hero-cta a, .hero-cta button').evaluateAll((els) =>
      els
        .filter((e) => (e as HTMLElement).offsetParent !== null)
        .map((e) => e.getBoundingClientRect())
        .filter((r) => r.width < 24 || r.height < 24).length,
    );
    expect(small).toBe(0);
  });
});
