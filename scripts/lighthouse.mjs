#!/usr/bin/env node
/*
 * Executa o Lighthouse (via npx, sem dependência no projeto) sobre o build em docs/,
 * servido com gzip como no GitHub Pages, nos perfis mobile e desktop.
 * Uso: npm run build && npm run lighthouse [-- /pagina/ /outra/]
 * Relatórios JSON em e2e/results/lighthouse/.
 */
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findChrome } from './lib/chrome.mjs';
import { serveStatic } from './lib/static-server.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'e2e', 'results', 'lighthouse');
mkdirSync(out, { recursive: true });

const DEFAULT_PAGES = ['/', '/trabalhos/', '/projetos/', '/acessibilidade/', '/explore/architecture/'];
const pages = process.argv.slice(2).filter((a) => a.startsWith('/'));
if (!pages.length) pages.push(...DEFAULT_PAGES);
const chrome = findChrome();
const { server, url } = await serveStatic(join(root, 'docs'));
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const rows = [];

try {
  for (const page of pages) {
    for (const preset of ['mobile', 'desktop']) {
      const file = join(out, `${preset}${page.replace(/\//g, '_')}.json`);
      // Execução assíncrona: o servidor estático roda neste mesmo processo e precisa responder
      await promisify(execFile)(
        npx,
        [
          '--yes',
          'lighthouse@12',
          `${url}${page}`,
          '--quiet',
          '--output=json',
          `--output-path=${file}`,
          '--only-categories=performance,accessibility,best-practices,seo',
          '--chrome-flags=--headless=new',
          ...(preset === 'desktop' ? ['--preset=desktop'] : []),
        ],
        { shell: process.platform === 'win32', maxBuffer: 64 * 1024 * 1024, env: chrome ? { ...process.env, CHROME_PATH: chrome } : process.env },
      );
      const report = JSON.parse(readFileSync(file, 'utf8'));
      const score = (id) => Math.round(report.categories[id].score * 100);
      const a = report.audits;
      rows.push(
        `${preset.padEnd(8)} ${page.padEnd(24)} perf ${score('performance')} · a11y ${score('accessibility')} · bp ${score('best-practices')} · seo ${score('seo')}` +
          ` | FCP ${a['first-contentful-paint'].displayValue} · LCP ${a['largest-contentful-paint'].displayValue} · SI ${a['speed-index'].displayValue} · CLS ${a['cumulative-layout-shift'].displayValue} · TBT ${a['total-blocking-time'].displayValue}`,
      );
    }
  }
} finally {
  server.close();
}

console.log('Lighthouse (simulação; não substitui medições de campo nem avaliação manual):');
rows.forEach((row) => console.log('  ' + row));
