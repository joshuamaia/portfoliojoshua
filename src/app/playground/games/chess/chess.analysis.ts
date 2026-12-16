import { MoveAnalysis, MoveClass } from './chess.game';
import { FULL_EVAL } from './chess.eval';
import { positionFromFen } from './chess.fen';
import { toSan } from './chess.notation';
import { FULL_ORDERING, NO_ORDERING, SearchOptions, SearchResult, Searcher, MATE_BOUND } from './chess.search';
import { TTStats } from './chess.tt';

// ───────────── Comparador de algoritmos ─────────────

export type CompareVariant = 'minimax' | 'alphabeta' | 'ordering' | 'tt' | 'iterative';
export const COMPARE_VARIANTS: readonly CompareVariant[] = ['minimax', 'alphabeta', 'ordering', 'tt', 'iterative'];
export type CompareMode = 'depth' | 'time';

// #region snippet:comparator
/**
 * Variantes comparadas: todas usam a MESMA avaliação e nenhuma quiescência, para que a
 * diferença medida venha só da técnica de busca. Dois modos distintos:
 * - profundidade fixa: todas buscam a mesma profundidade (compara nós e tempo para o mesmo resultado);
 * - orçamento de tempo: todas têm o mesmo tempo (compara a profundidade alcançada).
 */
export function compareOptions(variant: CompareVariant, mode: CompareMode, depth: number, timeMs: number): Partial<SearchOptions> {
  const ordering = { ...NO_ORDERING, mvvLva: true, promotions: true, killers: true, history: true };
  const base: Partial<SearchOptions> = {
    features: FULL_EVAL,
    quiescence: false,
    // Profundidade fixa: tempo de segurança generoso (o minimax pode ser lento); por tempo: profundidade "ilimitada"
    maxDepth: mode === 'depth' ? depth : 64,
    timeMs: mode === 'depth' ? 20_000 : timeMs,
    // No modo por tempo, todas aprofundam iterativamente para que a profundidade alcançada seja comparável
    iterative: mode === 'time',
  };
  switch (variant) {
    case 'minimax':
      return { ...base, algorithm: 'minimax', ordering: NO_ORDERING, useTT: false };
    case 'alphabeta':
      return { ...base, algorithm: 'alphabeta', ordering: NO_ORDERING, useTT: false };
    case 'ordering':
      return { ...base, algorithm: 'alphabeta', ordering, useTT: false };
    case 'tt':
      return { ...base, algorithm: 'alphabeta', ordering: { ...ordering, tt: true }, useTT: true };
    case 'iterative':
      return { ...base, algorithm: 'alphabeta', ordering: FULL_ORDERING, useTT: true, iterative: true, maxDepth: mode === 'depth' ? depth : 64 };
  }
}
// #endregion

export interface CompareRow {
  variant: CompareVariant;
  mode: CompareMode;
  san: string;
  score: number;
  depth: number;
  nodes: number;
  cutoffs: number;
  ms: number;
  nps: number;
  ttHitRate: number | null;
  aborted: boolean;
}

export function runComparison(fen: string, variant: CompareVariant, mode: CompareMode, depth: number, timeMs: number): CompareRow {
  // Cada variante começa com tabelas vazias: nenhuma herda trabalho de outra
  const searcher = new Searcher();
  const result = searcher.search(positionFromFen(fen), compareOptions(variant, mode, depth, timeMs), [], undefined, 4);
  return {
    variant,
    mode,
    san: result.san,
    score: result.score,
    depth: result.depth,
    nodes: result.stats.nodes,
    cutoffs: result.stats.cutoffs,
    ms: result.ms,
    nps: result.nps,
    ttHitRate: rate(result.tt),
    aborted: result.aborted,
  };
}

const rate = (tt: TTStats | null) => (tt && tt.probes ? tt.hits / tt.probes : null);

// ───────────── Análise lance a lance ─────────────

export const ANALYSIS_OPTIONS: Partial<SearchOptions> = {
  algorithm: 'alphabeta',
  maxDepth: 3,
  timeMs: 700,
  iterative: true,
  quiescence: true,
  qMaxDepth: 8,
  useTT: true,
  ordering: FULL_ORDERING,
  features: FULL_EVAL,
};

/** Limiares de perda (cp) para a classificação — julgamento do motor local, não verdade absoluta */
export const CLASS_THRESHOLDS: readonly [MoveClass, number][] = [
  ['best', 10],
  ['good', 50],
  ['inaccuracy', 100],
  ['mistake', 250],
  ['blunder', Infinity],
];

/** Mates contam como ±2000 cp no cálculo da perda (evita perdas "infinitas") */
const clampEval = (score: number) => (score > MATE_BOUND ? 2000 : score < -MATE_BOUND ? -2000 : Math.max(-2000, Math.min(2000, score)));

export function classify(loss: number, isBest: boolean): MoveClass {
  if (isBest) return 'best';
  return CLASS_THRESHOLDS.find(([, max]) => loss <= max)![0];
}

// #region snippet:move-analysis
/**
 * Analisa um lance jogado: busca a posição ANTERIOR (melhor lance e valor) e, se o lance
 * jogado for outro, busca a posição POSTERIOR. A perda é a diferença entre os dois valores
 * do ponto de vista de quem jogou. Avaliações em centipeões não são probabilidades.
 */
export function analyzeMove(searcher: Searcher, fenBefore: string, moveUci: string, history: [number, number][], options: Partial<SearchOptions> = ANALYSIS_OPTIONS): MoveAnalysis | null {
  const before = positionFromFen(fenBefore);
  const move = before.fromUci(moveUci);
  if (!move || !before.generateLegal().length) return null;
  const sign = before.side === 0 ? 1 : -1;
  const best: SearchResult = searcher.search(before, options, history);
  let after: number;
  let pv = best.pvSan;
  if (best.uci === moveUci) after = best.score;
  else {
    const next = before.clone();
    next.make(move);
    if (!next.generateLegal().length) {
      after = next.inCheck() ? 100_000 : 0;
      pv = [];
    } else {
      const reply = searcher.search(next, options, [...history, [next.hashHi, next.hashLo]]);
      after = -reply.score;
    }
  }
  const loss = Math.max(0, clampEval(best.score) - clampEval(after));
  return {
    eval: sign * after,
    bestEval: sign * best.score,
    best: best.uci,
    bestSan: best.san || toSan(before, best.move),
    pv,
    depth: best.depth,
    loss,
    classification: classify(loss, best.uci === moveUci),
  };
}
// #endregion
