#!/usr/bin/env node
/*
 * Suíte estendida de perft do Xadrez do Dev Playground (inclui profundidade 5).
 * Os testes unitários (npm run test:ci) cobrem as profundidades 1 a 4; aqui ficam as
 * contagens maiores, que levam alguns segundos e não precisam rodar a cada teste.
 *
 * Uso:
 *   npm run perft                 → todas as posições de referência, profundidade máxima de cada uma
 *   npm run perft -- --depth 3    → limita a profundidade
 *   npm run perft -- --fen "<FEN>" --depth 4 [--divide]
 */
import { build } from 'esbuild';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outFile = join(root, 'node_modules', '.cache', 'portfolio-chess', 'perft.mjs');
const chess = join(root, 'src', 'app', 'playground', 'games', 'chess');

await build({
  stdin: {
    contents: `export * from './chess.board'; export * from './chess.fen';`,
    resolveDir: chess,
    loader: 'ts',
  },
  outfile: outFile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  logLevel: 'warning',
});
const { perft, divide, positionFromFen, START_FEN } = await import(pathToFileURL(outFile).href + `?t=${Date.now()}`);

/** Contagens de referência publicadas (Chess Programming Wiki — "Perft Results") */
const REFERENCE = [
  { name: 'Inicial', fen: START_FEN, counts: [20, 400, 8902, 197281, 4865609] },
  { name: 'Kiwipete', fen: 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', counts: [48, 2039, 97862, 4085603] },
  { name: 'Posição 3', fen: '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', counts: [14, 191, 2812, 43238, 674624] },
  { name: 'Posição 4', fen: 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', counts: [6, 264, 9467, 422333] },
  { name: 'Posição 5', fen: 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', counts: [44, 1486, 62379, 2103487] },
  { name: 'Posição 6', fen: 'r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10', counts: [46, 2079, 89890, 3894594] },
];

const args = process.argv.slice(2);
const option = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const maxDepth = Number(option('--depth') ?? 99);
const customFen = option('--fen');

if (customFen) {
  const pos = positionFromFen(customFen);
  const depth = Number.isFinite(maxDepth) && maxDepth < 99 ? maxDepth : 4;
  if (args.includes('--divide')) {
    let total = 0;
    for (const [move, n] of divide(pos, depth)) {
      console.log(`${move}: ${n}`);
      total += n;
    }
    console.log(`\nTotal: ${total}`);
  } else {
    const t = performance.now();
    const n = perft(pos, depth);
    console.log(`perft(${depth}) = ${n}  (${Math.round(performance.now() - t)} ms)`);
  }
  process.exit(0);
}

let failures = 0;
console.log('Posição      Prof.        Nós   Esperado   Tempo (ms)       Nós/s  Resultado');
for (const { name, fen, counts } of REFERENCE) {
  const pos = positionFromFen(fen);
  counts.forEach((expected, i) => {
    const depth = i + 1;
    if (depth > maxDepth) return;
    const t = performance.now();
    const nodes = perft(pos, depth);
    const ms = performance.now() - t;
    const ok = nodes === expected;
    if (!ok) failures++;
    const nps = ms > 0 ? Math.round(nodes / (ms / 1000)) : 0;
    console.log(
      `${name.padEnd(12)} ${String(depth).padStart(5)} ${String(nodes).padStart(10)} ${String(expected).padStart(10)} ${ms.toFixed(0).padStart(12)} ${String(nps).padStart(11)}  ${ok ? 'OK' : 'FALHOU'}`,
    );
  });
}
console.log(failures ? `\n${failures} contagem(ns) divergente(s).` : '\nTodas as contagens conferem.');
process.exit(failures ? 1 : 0);
