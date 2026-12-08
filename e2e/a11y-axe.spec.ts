import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { ROUTES, Prefs, ready, withPrefs } from './helpers';

/*
 * Varredura automática (axe-core) com as regras WCAG 2.0/2.1/2.2 A e AA.
 * Falha com violações "serious" ou "critical"; as demais são registradas no relatório.
 * Ferramentas automáticas cobrem apenas parte da WCAG: ver a avaliação manual no README.
 */
const VARIANTS: { name: string; prefs: Prefs }[] = [
  { name: 'pt-BR · claro', prefs: { lang: 'pt-BR', theme: 'light' } },
  { name: 'en · escuro', prefs: { lang: 'en', theme: 'dark' } },
  { name: 'pt-BR · alto contraste escuro', prefs: { lang: 'pt-BR', theme: 'dark', a11y: { highContrast: true } } },
  { name: 'pt-BR · alto contraste claro', prefs: { lang: 'pt-BR', theme: 'light', a11y: { highContrast: true } } },
];

for (const variant of VARIANTS) {
  test.describe(`axe · ${variant.name}`, () => {
    for (const route of ROUTES) {
      test(route, async ({ page }, testInfo) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await withPrefs(page, variant.prefs);
        await page.goto(route);
        await ready(page);

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();

        const summary = results.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.length,
          help: v.help,
          targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
        }));
        await testInfo.attach('axe-violations', { body: JSON.stringify(summary, null, 2), contentType: 'application/json' });

        const blocking = summary.filter((v) => v.impact === 'serious' || v.impact === 'critical');
        expect(blocking, JSON.stringify(blocking, null, 2)).toEqual([]);
      });
    }
  });
}
