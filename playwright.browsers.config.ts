import { defineConfig, devices } from '@playwright/test';

/**
 * Execução dos fluxos e2e em outros motores (sobre o mesmo build de produção, docs/).
 * Pré-requisitos: npm run build e npx playwright install firefox webkit.
 * Uso: npx playwright test -c playwright.browsers.config.ts [--project=firefox]
 *
 * São motores automatizados pelo Playwright (Gecko e WebKit do próprio Playwright, Chrome e Edge instalados,
 * e emulação de celular): não substituem testes em aparelhos físicos nem no Safari de um Mac ou iPhone.
 */
export default defineConfig({
  testDir: 'e2e',
  testMatch: /(ai|functional|playground|tools|editing)\.spec\.ts/,
  fullyParallel: true,
  workers: 4,
  reporter: [['list'], ['json', { outputFile: 'e2e/results/browsers.json' }]],
  outputDir: 'e2e/results/artifacts-browsers',
  use: { baseURL: 'http://127.0.0.1:4400', trace: 'retain-on-failure' },
  webServer: [
    { command: 'node scripts/serve-docs.mjs 4400', url: 'http://127.0.0.1:4400/', reuseExistingServer: true },
    { command: 'node scripts/serve-docs.mjs 4401 --http-local', url: 'http://127.0.0.1:4401/', reuseExistingServer: true },
  ],
  projects: [
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    // WebKit aplica o upgrade-insecure-requests da CSP também a http://127.0.0.1 e troca os pedidos por HTTPS
    // (falham com SSL connect error). No GitHub Pages o site é servido em HTTPS. Por isso o WebKit usa um servidor
    // que retira só essa diretiva; o restante da CSP continua valendo.
    { name: 'webkit', use: { ...devices['Desktop Safari'], baseURL: 'http://127.0.0.1:4401' } },
    { name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge' } },
    { name: 'mobile-webkit', use: { ...devices['iPhone 14'], baseURL: 'http://127.0.0.1:4401' }, testMatch: /(ai|editing)\.spec\.ts/ },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'], channel: 'chrome' }, testMatch: /(ai|editing)\.spec\.ts/ },
  ],
});
