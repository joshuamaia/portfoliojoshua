#!/usr/bin/env node
/*
 * Extrai os trechos de código exibidos em "Por trás do código" (Dev Playground)
 * diretamente do código-fonte dos jogos. Assim os exemplos nunca divergem da
 * implementação real.
 *
 * No fonte, um trecho é delimitado por:
 *   // #region snippet:<id>
 *   ...código...
 *   // #endregion
 *
 * Para cada pasta src/app/playground/games/<jogo>/ é gerado <jogo>.snippets.ts, e para cada
 * src/app/engineering-playground/labs/<laboratório>/, <laboratório>.snippets.ts.
 * Uso: node scripts/generate-snippets.mjs   (executado por npm run static e test:ci)
 */
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const gamesDir = join(root, 'src', 'app', 'playground', 'games');

const START = /^\s*\/\/ #region snippet:([\w-]+)\s*$/;
const END = /^\s*\/\/ #endregion\s*$/;

function dedent(lines) {
  const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length);
  const min = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(min)).join('\n').trim();
}

function extract(file, source) {
  const snippets = {};
  let current = null;
  source.split(/\r?\n/).forEach((line, index) => {
    const start = line.match(START);
    if (start) {
      if (current) throw new Error(`${file}:${index + 1}: região "${current.id}" não foi fechada`);
      current = { id: start[1], lines: [] };
    } else if (current && END.test(line)) {
      if (snippets[current.id]) throw new Error(`${file}: trecho duplicado "${current.id}"`);
      snippets[current.id] = dedent(current.lines);
      current = null;
    } else if (current) {
      current.lines.push(line);
    }
  });
  if (current) throw new Error(`${file}: região "${current.id}" não foi fechada`);
  return snippets;
}

/** Trechos de core/ (código compartilhado) ficam disponíveis para todos os jogos */
function collect(dir, relative) {
  const found = {};
  const files = readdirSync(dir).filter((f) => /\.ts$/.test(f) && !/\.(spec|snippets)\.ts$/.test(f)).sort();
  for (const file of files) {
    for (const [id, code] of Object.entries(extract(file, readFileSync(join(dir, file), 'utf8')))) {
      if (found[id]) throw new Error(`${relative}: trecho "${id}" definido em mais de um arquivo`);
      found[id] = { file: `${relative}/${file}`, code };
    }
  }
  return found;
}

const shared = collect(join(root, 'src', 'app', 'playground', 'core'), 'src/app/playground/core');
const summary = [];
if (existsSync(gamesDir)) {
  for (const game of readdirSync(gamesDir, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    const dir = join(gamesDir, game.name);
    const own = collect(dir, `src/app/playground/games/${game.name}`);
    for (const id of Object.keys(own)) {
      if (shared[id]) throw new Error(`${game.name}: trecho "${id}" já existe em core/`);
    }
    const all = { ...own, ...shared };
    const out =
      '// Arquivo gerado por scripts/generate-snippets.mjs a partir dos marcadores\n' +
      '// "#region snippet:<id>" do código-fonte. Não editar manualmente.\n\n' +
      `export const SNIPPETS: Record<string, { file: string; code: string }> = ${JSON.stringify(all, null, 2)};\n`;
    const target = join(dir, `${game.name}.snippets.ts`);
    if (!existsSync(target) || readFileSync(target, 'utf8') !== out) writeFileSync(target, out);
    summary.push(`${game.name} (${Object.keys(own).length})`);
  }
}
console.log(`Trechos do Dev Playground: ${summary.join(', ') || 'nenhum jogo'}`);

// Engineering Playground: cada laboratório vê os próprios trechos e os de shared/
const labsDir = join(root, 'src', 'app', 'engineering-playground', 'labs');
const labShared = collect(join(root, 'src', 'app', 'engineering-playground', 'shared'), 'src/app/engineering-playground/shared');
// Editor de código compartilhado do site: entra só nos laboratórios que citam o id do trecho
const editorShared = collect(join(root, 'src', 'app', 'shared', 'editor'), 'src/app/shared/editor');
const labSummary = [];
if (existsSync(labsDir)) {
  for (const lab of readdirSync(labsDir, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    const dir = join(labsDir, lab.name);
    const own = collect(dir, `src/app/engineering-playground/labs/${lab.name}`);
    for (const id of Object.keys(own)) {
      if (labShared[id]) throw new Error(`${lab.name}: trecho "${id}" já existe em engineering-playground/shared/`);
    }
    const sources = readdirSync(dir).filter((f) => /\.ts$/.test(f) && !/\.(spec|snippets)\.ts$/.test(f)).map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
    const cited = Object.fromEntries(Object.entries(editorShared).filter(([id]) => sources.includes(`'${id}'`)));
    const all = { ...own, ...labShared, ...cited };
    const out =
      '// Arquivo gerado por scripts/generate-snippets.mjs a partir dos marcadores\n' +
      '// "#region snippet:<id>" do código-fonte. Não editar manualmente.\n\n' +
      `export const SNIPPETS: Record<string, { file: string; code: string }> = ${JSON.stringify(all, null, 2)};\n`;
    const target = join(dir, `${lab.name}.snippets.ts`);
    if (!existsSync(target) || readFileSync(target, 'utf8') !== out) writeFileSync(target, out);
    labSummary.push(`${lab.name} (${Object.keys(own).length})`);
  }
}
console.log(`Trechos do Engineering Playground: ${labSummary.join(', ') || 'nenhum laboratório'}`);

// AI Playground: cada laboratório vê os próprios trechos e os dos algoritmos compartilhados (core/)
const aiLabsDir = join(root, 'src', 'app', 'ai-playground', 'labs');
// core/ e suas subpastas (runtime/, pipeline/, nn/): algoritmos compartilhados pelos laboratórios
const aiCoreDir = join(root, 'src', 'app', 'ai-playground', 'core');
const aiCore = {};
for (const [dir, rel] of [
  [aiCoreDir, 'src/app/ai-playground/core'],
  ...(existsSync(aiCoreDir) ? readdirSync(aiCoreDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => [join(aiCoreDir, d.name), `src/app/ai-playground/core/${d.name}`]) : []),
]) {
  for (const [id, snippet] of Object.entries(existsSync(dir) ? collect(dir, rel) : {})) {
    if (aiCore[id]) throw new Error(`ai-playground/core: trecho "${id}" definido em mais de um arquivo`);
    aiCore[id] = snippet;
  }
}
const aiSummary = [];
if (existsSync(aiLabsDir)) {
  for (const lab of readdirSync(aiLabsDir, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    const dir = join(aiLabsDir, lab.name);
    const own = collect(dir, `src/app/ai-playground/labs/${lab.name}`);
    for (const id of Object.keys(own)) {
      if (aiCore[id]) throw new Error(`${lab.name}: trecho "${id}" já existe em ai-playground/core/`);
    }
    // Só os trechos de core/ citados pelo laboratório (id: '<trecho>'), para não inflar o chunk
    const sources = readdirSync(dir).filter((f) => /\.ts$/.test(f) && !/\.(spec|snippets)\.ts$/.test(f)).map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
    const cited = Object.fromEntries(Object.entries(aiCore).filter(([id]) => sources.includes(`id: '${id}'`)));
    const all = { ...own, ...cited };
    const out =
      '// Arquivo gerado por scripts/generate-snippets.mjs a partir dos marcadores\n' +
      '// "#region snippet:<id>" do código-fonte. Não editar manualmente.\n\n' +
      `export const SNIPPETS: Record<string, { file: string; code: string }> = ${JSON.stringify(all, null, 2)};\n`;
    const target = join(dir, `${lab.name}.snippets.ts`);
    if (!existsSync(target) || readFileSync(target, 'utf8') !== out) writeFileSync(target, out);
    aiSummary.push(`${lab.name} (${Object.keys(own).length} + ${Object.keys(cited).length})`);
  }
}
console.log(`Trechos do AI Playground (próprios + citados de core/, de ${Object.keys(aiCore).length}): ${aiSummary.join(', ') || 'nenhum laboratório'}`);
