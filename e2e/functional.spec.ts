import { expect, test } from '@playwright/test';
import { ROUTES, ready, withPrefs } from './helpers';

const NAV_ITEMS: [name: string, path: string][] = [
  ['Experiência', '/trabalhos'],
  ['Projetos', '/projetos'],
  ['Formação', '/escolaridades'],
  ['Certificações', '/certificados'],
  ['Explorar', '/explore/architecture'],
  ['Dev Playground', '/playground'],
  ['Engineering Playground', '/engineering-playground'],
  ['AI Playground', '/ai-playground'],
  ['Professional Tools', '/professional-tools'],
  ['Início', '/'],
];

// Menu em linha a partir de 1400 px; abaixo disso, botão de menu (os 10 itens não cabem sem quebrar o nome)
for (const width of [1440, 1280]) {
  test(`navegação principal leva a todas as páginas (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await withPrefs(page, { lang: 'pt-BR' });
    await page.goto('/');
    await ready(page);
    const nav = page.getByRole('navigation', { name: 'Navegação principal' });
    const toggle = page.getByRole('button', { name: 'Abrir ou fechar o menu' });
    await expect(toggle).toBeVisible({ visible: width < 1400 });
    for (const [name, path] of NAV_ITEMS) {
      if (width < 1400) {
        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      }
      await nav.getByRole('link', { name, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${path}/?$`));
      await expect(page.locator('h1')).toBeVisible();
    }
  });
}

test('alternância de idioma muda o conteúdo, o atributo lang e persiste após recarregar', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await page.getByRole('button', { name: 'EN – Switch to English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 2, name: 'About me' })).toBeVisible();
  await expect(page).toHaveTitle(/Software Architect/);
  await page.reload();
  await ready(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 2, name: 'About me' })).toBeVisible();
});

test('a URL com ?lang=en abre a versão em inglês', async ({ page }) => {
  await page.goto('/trabalhos/?lang=en');
  await ready(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Work experience');
});

test('alternância de tema persiste após recarregar', async ({ page }) => {
  await withPrefs(page, { theme: 'light' });
  await page.goto('/');
  await ready(page);
  await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'light');
  await page.getByRole('button', { name: 'Ativar tema escuro' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'dark');
});

test('preferências de acessibilidade persistem e são aplicadas antes do Angular iniciar', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.getByRole('button', { name: 'Abrir painel de acessibilidade' }).click();
  await page.getByRole('button', { name: 'Aumentar texto' }).click();
  await page.getByRole('button', { name: 'Alto contraste' }).click();
  await page.getByRole('button', { name: 'Fonte de fácil leitura' }).click();
  await page.keyboard.press('Escape');

  await page.reload({ waitUntil: 'domcontentloaded' });
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-contrast', 'high');
  await expect(html).toHaveClass(/a11y-readable-font/);
  expect(await html.evaluate((el) => el.style.getPropertyValue('--a11y-text-scale'))).toBe('1.1');
  const font = await page.locator('body').evaluate((el) => getComputedStyle(el).fontFamily);
  expect(font).toContain('Atkinson Hyperlegible');
});

test('os quatro PDFs do currículo estão disponíveis e o modal oferece as duas versões', async ({ page, request }) => {
  for (const file of [
    'Joshua_Maia_Rodrigues_CV_PT-BR.pdf',
    'Joshua_Maia_Rodrigues_CV_ATS_PT-BR.pdf',
    'Joshua_Maia_Rodrigues_CV_EN.pdf',
    'Joshua_Maia_Rodrigues_CV_ATS_EN.pdf',
  ]) {
    const response = await request.get(`/assets/cv/${file}`);
    expect(response.status(), file).toBe(200);
    expect(response.headers()['content-type']).toBe('application/pdf');
    expect((await response.body()).subarray(0, 4).toString()).toBe('%PDF');
  }
  await withPrefs(page, { lang: 'pt-BR' });
  await page.goto('/');
  await ready(page);
  await page.getByRole('button', { name: 'Baixar currículo (PDF)' }).click();
  const dialog = page.getByRole('dialog', { name: 'Currículo' });
  await expect(dialog.getByRole('link', { name: 'Baixar versão visual' })).toHaveAttribute('href', 'assets/cv/Joshua_Maia_Rodrigues_CV_PT-BR.pdf');
  await expect(dialog.getByRole('link', { name: 'Baixar versão ATS' })).toHaveAttribute('href', 'assets/cv/Joshua_Maia_Rodrigues_CV_ATS_PT-BR.pdf');
  const download = page.waitForEvent('download');
  await dialog.getByRole('link', { name: 'Baixar versão ATS' }).click();
  expect((await download).suggestedFilename()).toBe('Joshua_Maia_Rodrigues_CV_ATS_PT-BR.pdf');
});

test('o visualizador de PDF (pdf.js) só é baixado ao abrir o currículo e renderiza o documento', async ({ page }) => {
  const viewerChunks: string[] = [];
  page.on('request', (r) => {
    if (/pdf.worker|resume-pdf-viewer/.test(r.url())) viewerChunks.push(r.url());
  });
  await withPrefs(page, { lang: 'pt-BR' });
  await page.goto('/');
  await ready(page);
  expect(viewerChunks).toEqual([]);
  await page.getByRole('button', { name: 'Baixar currículo (PDF)' }).click();
  await expect(page.locator('.modal-pdf .page canvas').first()).toBeVisible({ timeout: 15000 });
  expect(viewerChunks.some((u) => u.includes('pdf.worker'))).toBeTruthy();
});

test('o currículo direcionado gera um PDF no navegador', async ({ page }) => {
  await withPrefs(page, { lang: 'en' });
  await page.goto('/explore/resume/?profile=backend');
  await ready(page);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download Backend Java resume/ }).click();
  expect((await download).suggestedFilename()).toBe('Joshua_Maia_Rodrigues_CV_Backend_Java_EN.pdf');
  await expect(page.getByRole('status').filter({ hasText: 'Generated' })).toBeVisible();
});

test('links externos abrem com rel="noopener"', async ({ page }) => {
  for (const route of ['/', '/projetos/', '/acessibilidade/']) {
    await page.goto(route);
    await ready(page);
    const rels = await page.locator('a[target="_blank"]').evaluateAll((els) => els.map((e) => e.getAttribute('rel') ?? ''));
    expect(rels.length).toBeGreaterThan(0);
    rels.forEach((rel) => expect(rel).toContain('noopener'));
  }
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('o HTML pré-renderizado já contém o conteúdo profissional e os metadados', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Joshua Maia Rodrigues');
    await expect(page.getByText('Tech Lead | Arquiteto de Software | Desenvolvedor Full Stack Sênior').first()).toBeVisible();
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /16 anos de experiência/);
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    const person = ld['@graph'].find((n: { '@type': string }) => n['@type'] === 'Person');
    expect(person.sameAs).toContain('https://github.com/joshuamaia');
  });

  for (const route of ROUTES.filter((r) => !r.includes('?'))) {
    test(`acesso direto ${route} devolve a página pré-renderizada`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      expect(await page.locator('main h1, main h2').count()).toBeGreaterThan(0);
    });
  }
});

test('robots.txt, sitemap.xml e llms.txt são publicados', async ({ request }) => {
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://joshuamr.com.br/sitemap.xml');
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('<loc>https://joshuamr.com.br/projetos/</loc>');
  expect(sitemap).toContain('hreflang="en"');
  expect(await (await request.get('/llms.txt')).text()).toContain('# Joshua Maia Rodrigues');
});
