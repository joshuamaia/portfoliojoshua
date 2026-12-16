import { FULL_EVAL, MATERIAL_ONLY } from './chess.eval';
import { FULL_ORDERING, NO_ORDERING, SearchOptions } from './chess.search';

export type LevelId = 'beginner' | 'easy' | 'intermediate' | 'advanced' | 'expert' | 'master';

export const LEVEL_IDS: readonly LevelId[] = ['beginner', 'easy', 'intermediate', 'advanced', 'expert', 'master'];

// #region snippet:levels
/**
 * Os seis níveis diferem no ALGORITMO, não só no nome: cada um liga uma técnica a mais.
 * Os orçamentos de tempo são os padrões; o Modo Desenvolvedor permite ajustá-los.
 * Os nomes descrevem a técnica — não são estimativas de Elo.
 */
export const LEVELS: Readonly<Record<LevelId, Omit<SearchOptions, 'seed' | 'treeDepth' | 'treeLimit' | 'exactRoot'>>> = {
  /** Lance legal aleatório */
  beginner: { algorithm: 'random', maxDepth: 0, timeMs: 0, iterative: false, quiescence: false, qMaxDepth: 0, useTT: false, ordering: NO_ORDERING, features: MATERIAL_ONLY, randomness: 0, timeManagement: false },
  /** Um meio-lance: material + ruído de ±60 cp (erra trocas, mas captura peças soltas) */
  easy: { algorithm: 'greedy', maxDepth: 1, timeMs: 100, iterative: false, quiescence: false, qMaxDepth: 0, useTT: false, ordering: NO_ORDERING, features: MATERIAL_ONLY, randomness: 60, timeManagement: false },
  /** Minimax puro de 2 meios-lances, material + tabelas peça-casa */
  intermediate: {
    algorithm: 'minimax',
    maxDepth: 2,
    timeMs: 250,
    iterative: false,
    quiescence: false,
    qMaxDepth: 0,
    useTT: false,
    ordering: NO_ORDERING,
    features: { ...MATERIAL_ONLY, pst: true },
    randomness: 0,
    timeManagement: false,
  },
  /** Alfa-beta com ordenação (MVV-LVA e promoções), 3 meios-lances, mobilidade/centro/segurança do rei */
  advanced: {
    algorithm: 'alphabeta',
    maxDepth: 3,
    timeMs: 500,
    iterative: false,
    quiescence: false,
    qMaxDepth: 0,
    useTT: false,
    ordering: { ...NO_ORDERING, mvvLva: true, promotions: true },
    features: { ...FULL_EVAL, pawns: false, bishopPair: false, rooks: false },
    randomness: 0,
    timeManagement: false,
  },
  /** Alfa-beta + quiescência + Zobrist/TT, 4 meios-lances, avaliação completa */
  expert: {
    algorithm: 'alphabeta',
    maxDepth: 4,
    timeMs: 1500,
    iterative: false,
    quiescence: true,
    qMaxDepth: 8,
    useTT: true,
    ordering: { ...NO_ORDERING, mvvLva: true, promotions: true, tt: true },
    features: FULL_EVAL,
    randomness: 0,
    timeManagement: false,
  },
  /** Aprofundamento iterativo + PV + killers + histórico + gerência de tempo */
  master: {
    algorithm: 'alphabeta',
    maxDepth: 64,
    timeMs: 3000,
    iterative: true,
    quiescence: true,
    qMaxDepth: 10,
    useTT: true,
    ordering: FULL_ORDERING,
    features: FULL_EVAL,
    randomness: 0,
    timeManagement: true,
  },
};
// #endregion

/** Orçamento de tempo considerando o relógio: nunca gasta mais que ~1/25 do tempo restante + incremento */
export function clockBudget(levelMs: number, remainingMs: number | null, incrementMs: number): number {
  if (remainingMs === null) return levelMs;
  return Math.max(50, Math.min(levelMs, Math.floor(remainingMs / 25 + incrementMs * 0.75)));
}
