#!/usr/bin/env node
/*
 * Gera, a partir da fonte única de dados (src/app/data), os arquivos estáticos:
 *   - src/assets/cv/*.pdf   → currículo visual e ATS, em pt-BR e en
 *   - src/sitemap.xml, src/robots.txt, src/llms.txt
 *   - src/structured-data.json (JSON-LD inserido no HTML pelo prerender)
 *
 * Uso: npm run static   (executado automaticamente antes do build)
 */
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outFile = join(root, 'node_modules', '.cache', 'portfolio-static', 'entry.mjs');

await build({
  entryPoints: [join(root, 'scripts', 'static-entry.ts')],
  outfile: outFile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  external: ['jspdf'],
  logLevel: 'warning',
});

const entry = await import(pathToFileURL(outFile).href + `?t=${Date.now()}`);
const write = (path, content) => {
  const full = join(root, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
};

const report = [];
for (const lang of ['pt-BR', 'en']) {
  for (const kind of ['visual', 'ats']) {
    const { bytes, pages } = entry.generatePdf(kind, lang);
    const path = join('src', entry.resumeFile(kind, lang));
    write(path, Buffer.from(bytes));
    report.push(`${path} (${pages} ${pages === 1 ? 'página' : 'páginas'}, ${Math.round(bytes.byteLength / 1024)} KB)`);
  }
}

const today = new Date().toISOString().slice(0, 10);
write('src/sitemap.xml', entry.sitemap(today));
write('src/robots.txt', entry.robots());
write('src/llms.txt', entry.llmsTxt());
write('src/structured-data.json', JSON.stringify(entry.structuredData(), null, 2) + '\n');

console.log('Arquivos estáticos gerados:');
for (const line of [...report, 'src/sitemap.xml', 'src/robots.txt', 'src/llms.txt', 'src/structured-data.json']) {
  console.log('  - ' + line);
}
