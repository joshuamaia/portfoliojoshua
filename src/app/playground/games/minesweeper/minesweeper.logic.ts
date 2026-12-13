import { Rng, shuffle } from '../../core/random';
import { Level } from '../../playground-strings';

export interface Cell {
  mine: boolean;
  /** Minas nas 8 casas vizinhas */
  adjacent: number;
  revealed: boolean;
  flagged: boolean;
}

export type Status = 'ready' | 'playing' | 'won' | 'lost';

export interface MinesState {
  rows: number;
  cols: number;
  mines: number;
  /** Matriz linearizada: índice = linha * cols + coluna */
  cells: readonly Cell[];
  status: Status;
  revealed: number;
  flags: number;
  /** Mina que explodiu (derrota) */
  exploded: number | null;
}

export const CONFIGS: Record<Level, { rows: number; cols: number; mines: number }> = {
  easy: { rows: 9, cols: 9, mines: 10 },
  medium: { rows: 16, cols: 16, mines: 40 },
  hard: { rows: 16, cols: 30, mines: 99 },
};

export function createBoard(rows: number, cols: number, mines: number): MinesState {
  const cells = Array.from({ length: rows * cols }, () => ({ mine: false, adjacent: 0, revealed: false, flagged: false }));
  return { rows, cols, mines, cells, status: 'ready', revealed: 0, flags: 0, exploded: null };
}

// #region snippet:neighbours
/** Índices das até 8 casas vizinhas */
export function neighbours(index: number, rows: number, cols: number): number[] {
  const row = Math.floor(index / cols);
  const col = index % cols;
  const result: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < rows && c >= 0 && c < cols) result.push(r * cols + c);
    }
  }
  return result;
}
// #endregion

// #region snippet:place-mines
/**
 * Distribui as minas depois do primeiro clique, nunca na casa clicada nem nas vizinhas
 * (quando há espaço), garantindo um primeiro clique seguro que abre uma área.
 */
export function placeMines(state: MinesState, safeIndex: number, rng: Rng): MinesState {
  const { rows, cols, mines } = state;
  const area = new Set([safeIndex, ...neighbours(safeIndex, rows, cols)]);
  const total = rows * cols;
  const excluded = total - area.size >= mines ? area : new Set([safeIndex]);
  const candidates = Array.from({ length: total }, (_, i) => i).filter((i) => !excluded.has(i));
  const mineSet = new Set(shuffle(candidates, rng).slice(0, mines));

  const cells = state.cells.map((cell, i) => ({
    ...cell,
    mine: mineSet.has(i),
    adjacent: neighbours(i, rows, cols).filter((n) => mineSet.has(n)).length,
  }));
  return { ...state, cells, status: 'playing' };
}
// #endregion

// #region snippet:flood-fill
/**
 * Revela a casa e, se ela não tiver minas vizinhas, expande pela vizinhança com
 * busca em largura (fila) — iterativa, sem risco de estouro da pilha de recursão.
 */
export function floodReveal(cells: Cell[], start: number, rows: number, cols: number): number {
  let opened = 0;
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const index = queue[head];
    const cell = cells[index];
    if (cell.revealed || cell.flagged || cell.mine) continue;
    cells[index] = { ...cell, revealed: true };
    opened++;
    if (cell.adjacent === 0) {
      for (const n of neighbours(index, rows, cols)) if (!cells[n].revealed) queue.push(n);
    }
  }
  return opened;
}
// #endregion

function finishIfWon(state: MinesState): MinesState {
  if (state.revealed !== state.rows * state.cols - state.mines) return state;
  // Vitória: marca automaticamente as minas restantes
  const cells = state.cells.map((c) => (c.mine ? { ...c, flagged: true } : c));
  return { ...state, cells, flags: state.mines, status: 'won' };
}

function explode(state: MinesState, index: number): MinesState {
  const cells = state.cells.map((c) => (c.mine && !c.flagged ? { ...c, revealed: true } : c));
  return { ...state, cells, status: 'lost', exploded: index };
}

/** Clique para revelar. Numa casa numerada já aberta, abre as vizinhas se as bandeiras baterem (chord). */
export function reveal(state: MinesState, index: number, rng: Rng): MinesState {
  if (state.status === 'won' || state.status === 'lost') return state;
  let current = state.status === 'ready' ? placeMines(state, index, rng) : state;
  const cell = current.cells[index];
  if (cell.flagged) return current;
  if (cell.revealed) return chord(current, index);
  if (cell.mine) return explode(current, index);

  const cells = [...current.cells];
  const opened = floodReveal(cells, index, current.rows, current.cols);
  current = { ...current, cells, revealed: current.revealed + opened };
  return finishIfWon(current);
}

function chord(state: MinesState, index: number): MinesState {
  const cell = state.cells[index];
  const around = neighbours(index, state.rows, state.cols);
  const flags = around.filter((n) => state.cells[n].flagged).length;
  if (cell.adjacent === 0 || flags !== cell.adjacent) return state;
  const hit = around.find((n) => state.cells[n].mine && !state.cells[n].flagged);
  if (hit !== undefined) return explode(state, hit);
  const cells = [...state.cells];
  let opened = 0;
  for (const n of around) opened += floodReveal(cells, n, state.rows, state.cols);
  return finishIfWon({ ...state, cells, revealed: state.revealed + opened });
}

export function toggleFlag(state: MinesState, index: number): MinesState {
  if (state.status === 'won' || state.status === 'lost') return state;
  const cell = state.cells[index];
  if (cell.revealed) return state;
  const cells = state.cells.map((c, i) => (i === index ? { ...c, flagged: !c.flagged } : c));
  return { ...state, cells, flags: state.flags + (cell.flagged ? -1 : 1) };
}

export function minesLeft(state: MinesState): number {
  return state.mines - state.flags;
}
