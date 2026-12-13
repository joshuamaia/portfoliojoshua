import { Grid, PEERS, Puzzle, conflicts, isComplete } from './sudoku.logic';

/** Estado de uma partida em andamento (separado da geração do desafio) */
export interface PlayState {
  puzzle: Puzzle;
  values: Grid;
  /** Anotações por casa (bitmask dos dígitos 1..9) */
  notes: number[];
  errors: number;
  hints: number;
  /** O jogador pediu para ver a solução: a partida não conta para recordes */
  revealed: boolean;
  won: boolean;
}

export function startPlay(puzzle: Puzzle): PlayState {
  return { puzzle, values: [...puzzle.puzzle], notes: Array(81).fill(0), errors: 0, hints: 0, revealed: false, won: false };
}

export const isGiven = (state: PlayState, index: number) => state.puzzle.puzzle[index] !== 0;
const locked = (state: PlayState, index: number) => isGiven(state, index) || state.won || state.revealed;

// #region snippet:enter-digit
/**
 * Coloca um dígito. Valores diferentes da solução contam como erro; ao acertar,
 * o dígito sai das anotações das casas relacionadas (linha, coluna e região).
 */
export function enterDigit(state: PlayState, index: number, digit: number): PlayState {
  if (locked(state, index) || state.values[index] === digit) return state;
  const values = [...state.values];
  values[index] = digit;
  const notes = [...state.notes];
  notes[index] = 0;
  const correct = state.puzzle.solution[index] === digit;
  if (correct) for (const p of PEERS[index]) notes[p] &= ~(1 << (digit - 1));
  const won = isComplete(values, state.puzzle.solution);
  return { ...state, values, notes, errors: state.errors + (correct ? 0 : 1), won };
}
// #endregion

export function erase(state: PlayState, index: number): PlayState {
  if (locked(state, index)) return state;
  const values = [...state.values];
  const notes = [...state.notes];
  values[index] = 0;
  notes[index] = 0;
  return { ...state, values, notes };
}

export function toggleNote(state: PlayState, index: number, digit: number): PlayState {
  if (locked(state, index) || state.values[index] !== 0) return state;
  const notes = [...state.notes];
  notes[index] ^= 1 << (digit - 1);
  return { ...state, notes };
}

/** Dica: preenche a casa indicada (se vazia ou errada) ou a primeira casa ainda não resolvida */
export function hint(state: PlayState, preferred: number | null): { state: PlayState; index: number | null } {
  if (state.won || state.revealed) return { state, index: null };
  const wrongOrEmpty = (i: number) => state.values[i] !== state.puzzle.solution[i];
  const index = preferred !== null && wrongOrEmpty(preferred) ? preferred : state.values.findIndex((_, i) => wrongOrEmpty(i));
  if (index < 0) return { state, index: null };
  const next = enterDigit({ ...state, hints: state.hints + 1 }, index, state.puzzle.solution[index]);
  return { state: next, index };
}

export function revealSolution(state: PlayState): PlayState {
  return { ...state, values: [...state.puzzle.solution], notes: Array(81).fill(0), revealed: true };
}

export function restartPlay(state: PlayState): PlayState {
  return startPlay(state.puzzle);
}

/** Casas com repetição em linha, coluna ou região */
export function conflictCells(state: PlayState): Set<number> {
  return conflicts(state.values);
}

/** Quantas vezes cada dígito ainda falta no tabuleiro (para o teclado virtual) */
export function remaining(state: PlayState): number[] {
  const counts = Array(10).fill(9);
  for (const v of state.values) if (v) counts[v]--;
  return counts;
}

/** Tempo considerado no recorde: cada dica acrescenta 30 segundos */
export function recordTime(elapsedMs: number, hints: number): number {
  return elapsedMs + hints * 30_000;
}
