import { Rng, shuffle } from '../../core/random';
import { Level } from '../../playground-strings';

export interface Card {
  /** Posição no tabuleiro (estável durante a partida) */
  id: number;
  /** Identificador do símbolo: as duas cartas de um par têm o mesmo */
  symbol: number;
  faceUp: boolean;
  matched: boolean;
}

export interface MemoryState {
  cards: readonly Card[];
  /** Índices das cartas viradas ainda não resolvidas (0, 1 ou 2) */
  open: readonly number[];
  attempts: number;
  pairs: number;
}

export type FlipResult = 'ignored' | 'first' | 'match' | 'mismatch';

export const BOARDS: Record<Level, { pairs: number; columns: number }> = {
  easy: { pairs: 6, columns: 4 },
  medium: { pairs: 8, columns: 4 },
  hard: { pairs: 12, columns: 6 },
};

// #region snippet:deal
/** Cria os pares e embaralha com Fisher-Yates (core/random.ts) */
export function deal(pairs: number, rng: Rng, symbolCount = pairs): MemoryState {
  const symbols = shuffle(Array.from({ length: symbolCount }, (_, i) => i), rng).slice(0, pairs);
  const deck = shuffle([...symbols, ...symbols], rng);
  return {
    cards: deck.map((symbol, id) => ({ id, symbol, faceUp: false, matched: false })),
    open: [],
    attempts: 0,
    pairs: 0,
  };
}
// #endregion

// #region snippet:flip
/**
 * Vira uma carta. Com duas cartas abertas o tabuleiro fica "travado" até
 * hideMismatch() — o componente chama essa função depois da animação.
 */
export function flip(state: MemoryState, index: number): { state: MemoryState; result: FlipResult } {
  const card = state.cards[index];
  if (!card || card.faceUp || card.matched || state.open.length >= 2) return { state, result: 'ignored' };

  const cards = state.cards.map((c, i) => (i === index ? { ...c, faceUp: true } : c));
  if (state.open.length === 0) return { state: { ...state, cards, open: [index] }, result: 'first' };

  const first = state.open[0];
  const attempts = state.attempts + 1;
  if (cards[first].symbol === card.symbol) {
    const matched = cards.map((c, i) => (i === first || i === index ? { ...c, matched: true } : c));
    return { state: { cards: matched, open: [], attempts, pairs: state.pairs + 1 }, result: 'match' };
  }
  return { state: { ...state, cards, open: [first, index], attempts }, result: 'mismatch' };
}

/** Desvira o par incorreto e libera o tabuleiro */
export function hideMismatch(state: MemoryState): MemoryState {
  if (state.open.length < 2) return state;
  const open = new Set(state.open);
  return { ...state, cards: state.cards.map((c, i) => (open.has(i) ? { ...c, faceUp: false } : c)), open: [] };
}
// #endregion

export function isComplete(state: MemoryState): boolean {
  return state.cards.length > 0 && state.cards.every((c) => c.matched);
}

export function isLocked(state: MemoryState): boolean {
  return state.open.length >= 2;
}

// #region snippet:score
/**
 * Pontuação: 100 por par, menos 15 por tentativa errada e 1 por segundo,
 * multiplicada pelo tamanho do tabuleiro (tabuleiros maiores valem mais). Mínimo de 10 por par.
 */
export function score(pairs: number, attempts: number, elapsedMs: number): number {
  const misses = Math.max(0, attempts - pairs);
  const seconds = Math.floor(elapsedMs / 1000);
  const raw = pairs * 100 - misses * 15 - seconds;
  return Math.max(pairs * 10, Math.round(raw * (pairs / 6)));
}
// #endregion
