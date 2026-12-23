#!/usr/bin/env node
/*
 * Pós-build (npm run build → postbuild):
 *  1. Pré-renderiza cada rota no Chrome headless e grava docs/<rota>/index.html,
 *     deixando o conteúdo profissional no HTML entregue (SEO, leitura sem JavaScript)
 *     e permitindo abrir qualquer URL diretamente no GitHub Pages.
 *  2. Insere o JSON-LD (src/structured-data.json) em todas as páginas.
 *  3. Insere a Content Security Policy (meta) com hashes dos scripts inline.
 *  4. Gera docs/404.html (shell da aplicação para rotas dinâmicas).
 *  5. Declara <link rel="modulepreload"> dos chunks da rota (componente carregado sob demanda e seus
 *     imports estáticos): o navegador baixa tudo em paralelo, sem a cascata chunk → import → import.
 *
 * Sem Chrome disponível, executa apenas os passos 2 a 4 e avisa.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { findChrome, goto, launchChrome } from './lib/chrome.mjs';
import { serveStatic } from './lib/static-server.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const docs = join(root, 'docs');
const entryFile = join(root, 'node_modules', '.cache', 'portfolio-static', 'entry.mjs');

if (!existsSync(entryFile)) execFileSync(process.execPath, [join(root, 'scripts', 'generate-static.mjs')], { stdio: 'inherit' });
const entry = await import(pathToFileURL(entryFile).href);

const jsonLd = readFileSync(join(root, 'src', 'structured-data.json'), 'utf8').trim();
// VLibras (Governo Federal): vlibras.gov.br redireciona os arquivos para o jsDelivr (repositório spbgovbr-vlibras)
const VLIBRAS = 'https://vlibras.gov.br https://*.vlibras.gov.br https://cdn.jsdelivr.net/gh/spbgovbr-vlibras/';

/** Hash SHA-256 (base64) de cada <script> inline executável */
function inlineScriptHashes(html) {
  return [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)].map(
    (m) => `'sha256-${createHash('sha256').update(m[1], 'utf8').digest('base64')}'`,
  );
}

function csp(html) {
  return [
    "default-src 'self'",
    `script-src 'self' ${inlineScriptHashes(html).join(' ')} ${VLIBRAS} 'wasm-unsafe-eval'`,
    `style-src 'self' 'unsafe-inline' ${VLIBRAS}`,
    `img-src 'self' data: blob: ${VLIBRAS}`,
    `font-src 'self' data: ${VLIBRAS}`,
    `connect-src 'self' ${VLIBRAS}`,
    `media-src 'self' blob: ${VLIBRAS}`,
    `frame-src ${VLIBRAS}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests',
  ].join('; ');
}

/** Insere JSON-LD e CSP (a CSP por último, pois depende dos scripts finais) */
function finalize(html) {
  let out = html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\s*/g, '');
  if (!out.includes('application/ld+json')) {
    out = out.replace('</head>', `  <script type="application/ld+json">${jsonLd}</script>\n  </head>`);
  }
  return out.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${csp(out)}" />`);
}

/** CSS global embutido nas páginas pré-renderizadas: sem requisição bloqueando a renderização */
function inlineStyles(html) {
  const href = html.match(/<link rel="stylesheet" href="(styles-[^"]+\.css)"[^>]*>/)?.[1];
  if (!href) return html;
  const css = readFileSync(join(docs, href), 'utf8');
  return html
    .replace(/<noscript><link rel="stylesheet" href="styles-[^"]+\.css"><\/noscript>/g, '')
    .replace(/<link rel="stylesheet" href="styles-[^"]+\.css"[^>]*>/, () => `<style>${css}</style>`)
    .replace(/<link rel="stylesheet" href="styles-[^"]+\.css"[^>]*>/g, '');
}

/** Limpa o estado aplicado em tempo de execução, mantendo o HTML renderizado */
function cleanSnapshot(html) {
  return (
    '<!DOCTYPE html>\n' +
    html
      // <html>: o script inline reaplica tema, idioma e preferências do visitante
      .replace(/<html[^>]*>/, '<html lang="pt-BR">')
      // O Angular recoloca ng-version ao iniciar: permite saber quando a página ficou interativa
      .replace(/(<app-root[^>]*?) ng-version="[^"]*"/, '$1')
      // Conteúdo com animação de entrada fica visível mesmo sem JavaScript
      .replace(/class="([^"]*\breveal\b[^"]*)"/g, (_, cls) => `class="${cls.includes('is-visible') ? cls : `${cls} is-visible`}"`)
      // Elementos criados apenas em tempo de execução
      .replace(/<div vw=""[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/g, '')
      // Canvas WebGL do cubo (Dev Playground): recriado pelo Three.js no navegador
      .replace(/<canvas data-engine="three\.js[^>]*><\/canvas>/g, '')
  );
}

// Grafo de módulos do build: imports estáticos de cada chunk e chunks das rotas (loadComponent/loadChildren)
const staticImports = new Map();
const routeChunks = new Set();
for (const file of readdirSync(docs).filter((n) => n.endsWith('.js'))) {
  const code = readFileSync(join(docs, file), 'utf8');
  staticImports.set(file, [...code.matchAll(/(?:^|[;}\s])(?:import|export)\s*(?:[^'"`;()]*?from\s*|)["'`]\.\/([\w.-]+\.js)["'`]/g)].map((m) => m[1]));
  // Componentes e módulos carregados sob demanda: loadComponent/loadChildren ou import(...).then((m) => m.XComponent)
  for (const m of code.matchAll(/import\(["'`]\.\/([\w.-]+\.js)["'`]\)(?:\.then\(\w+=>\w+\.\w+(?:Component|Module|Routes|ROUTES)\))?/g)) if (m[0].includes('.then') || /load(?:Component|Children):\(\)=>$/.test(code.slice(Math.max(0, m.index - 22), m.index))) routeChunks.add(m[1]);
}

/** Chunks a pré-carregar: rotas efetivamente usadas pela página e o fechamento dos seus imports estáticos */
function routePreloads(loaded, html) {
  const present = new Set([...html.matchAll(/(?:src|href)="([\w.-]+\.js)"/g)].map((m) => m[1]));
  const out = new Set();
  const visit = (file) => {
    if (out.has(file) || present.has(file) || !staticImports.has(file)) return;
    out.add(file);
    staticImports.get(file).forEach(visit);
  };
  loaded.filter((file) => routeChunks.has(file)).forEach(visit);
  return [...out];
}

function addPreloads(html, files) {
  if (!files.length) return html;
  const links = files.map((file) => `<link rel="modulepreload" href="${file}">`).join('');
  return html.replace('</head>', `${links}</head>`);
}

const shell = readFileSync(join(docs, 'index.html'), 'utf8');
writeFileSync(join(docs, '404.html'), finalize(shell));

const chromePath = findChrome();
if (!chromePath) {
  writeFileSync(join(docs, 'index.html'), finalize(shell));
  console.warn('Chrome não encontrado: páginas não pré-renderizadas (JSON-LD, CSP e 404.html aplicados).');
  process.exit(0);
}

const { server, url } = await serveStatic(docs);
const chrome = await launchChrome();
const results = [];
try {
  for (const route of entry.ROUTES) {
    await goto(chrome, `${url}${route.path}`);
    // Diagrama BPMN e sua folha de estilos: recriados pelo bpmn-js no navegador
    await chrome.evaluate(`document.querySelectorAll('link[href$="/bpmn.css"]').forEach((e) => e.remove()); document.querySelectorAll('.wf-canvas').forEach((e) => e.replaceChildren())`);
    const html = await chrome.evaluate('document.documentElement.outerHTML');
    const loaded = await chrome.evaluate(`performance.getEntriesByType('resource').map((e) => new URL(e.name).pathname.split('/').pop()).filter((n) => n.endsWith('.js'))`);
    // Um recurso pedido em tempo de execução gravaria o endereço do servidor local na página publicada
    if (html.includes(url)) throw new Error(`Endereço local no HTML de ${route.path}`);
    const title = await chrome.evaluate('document.title');
    const words = await chrome.evaluate(`(document.querySelector('main')?.innerText || '').split(/\\s+/).filter(Boolean).length`);
    const target = route.path === '/' ? join(docs, 'index.html') : join(docs, route.path, 'index.html');
    mkdirSync(dirname(target), { recursive: true });
    const preloads = routePreloads(loaded, html);
    writeFileSync(target, finalize(addPreloads(inlineStyles(cleanSnapshot(html)), preloads)));
    results.push(`${route.path.padEnd(48)} ${String(words).padStart(5)} palavras · ${String(preloads.length).padStart(2)} preload · ${title}`);
  }
} finally {
  chrome.close();
  server.close();
}

console.log(`Páginas pré-renderizadas (${results.length}):`);
results.forEach((line) => console.log('  ' + line));
