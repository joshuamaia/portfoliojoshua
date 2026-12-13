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
 * Para cada pasta src/app/playground/games/<jogo>/ é gerado <jogo>.snippets.ts.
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
