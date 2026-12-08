import { defineConfig, devices } from '@playwright/test';

/**
 * Testes e2e e de acessibilidade (axe-core) sobre o build de produção (docs/),
 * servido como no GitHub Pages. Pré-requisito: npm run build.
 * Usa o Google Chrome instalado (channel: 'chrome'); em CI, troque por
 * "npx playwright install chromium" e remova o channel.
 */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: [['list'], ['json', { outputFile: 'e2e/results/results.json' }]],
  outputDir: 'e2e/results/artifacts',
  use: {
    baseURL: 'http://127.0.0.1:4400',
    channel: 'chrome',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node scripts/serve-docs.mjs 4400',
    url: 'http://127.0.0.1:4400/',
    reuseExistingServer: true,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: 'chrome' }, testMatch: /responsive|a11y-axe/ },
  ],
});
