import { Direction } from '../../core/direction';
import { Rng, randomInt } from '../../core/random';

export const SIZE = 4;
export const GOAL = 2048;

export interface Tile {
  /** Identidade estável: permite animar o deslocamento da mesma peça */
  id: number;
  value: number;
  row: number;
  col: number;
  /** Peça resultante de uma combinação neste movimento */
  merged?: boolean;
  /** Peça recém-criada */
  fresh?: boolean;
}

export interface MergeState {
  tiles: readonly Tile[];
  score: number;
  /** Peças absorvidas no último movimento (animadas até o destino e depois removidas) */
  consumed: readonly Tile[];
  /** Já alcançou o objetivo (o jogador pode continuar) */
  reached: boolean;
  over: boolean;
  nextId: number;
}

export function emptyState(): MergeState {
  return { tiles: [], score: 0, consumed: [], reached: false, over: false, nextId: 1 };
}

export function newGame(rng: Rng): MergeState {
  return spawn(spawn(emptyState(), rng), rng);
}

/** Matriz de valores (0 = vazio): útil para testes e para detectar movimentos */
export function toGrid(tiles: readonly Tile[]): number[][] {
  const grid = Array.from({ length: SIZE }, () => Array<number>(SIZE).fill(0));
  for (const t of tiles) grid[t.row][t.col] = t.value;
  return grid;
}

export function fromGrid(grid: number[][]): MergeState {
  let id = 1;
  const tiles: Tile[] = [];
  grid.forEach((row, r) => row.forEach((value, c) => value && tiles.push({ id: id++, value, row: r, col: c })));
  return { ...emptyState(), tiles, nextId: id };
}

// #region snippet:spawn
/** Nova peça (90% "2", 10% "4") numa casa vazia sorteada */
export function spawn(state: MergeState, rng: Rng): MergeState {
  const grid = toGrid(state.tiles);
  const empty: [number, number][] = [];
  grid.forEach((row, r) => row.forEach((v, c) => v === 0 && empty.push([r, c])));
  if (!empty.length) return state;
  const [row, col] = empty[randomInt(rng, empty.length)];
  const tile: Tile = { id: state.nextId, value: rng() < 0.9 ? 2 : 4, row, col, fresh: true };
  return { ...state, tiles: [...state.tiles, tile], nextId: state.nextId + 1 };
}
// #endregion

/** Casas de cada linha na ordem em que as peças se acumulam (a primeira é a borda de destino) */
function lines(direction: Direction): [number, number][][] {
  const result: [number, number][][] = [];
  for (let i = 0; i < SIZE; i++) {
    const line: [number, number][] = [];
    for (let j = 0; j < SIZE; j++) {
      if (direction === 'left') line.push([i, j]);
      else if (direction === 'right') line.push([i, SIZE - 1 - j]);
      else if (direction === 'up') line.push([j, i]);
      else line.push([SIZE - 1 - j, i]);
    }
    result.push(line);
  }
  return result;
}

// #region snippet:merge-line
/**
 * Compacta uma linha na direção do movimento. Cada peça combina no máximo uma vez:
 * [2, 2, 2, 2] → [4, 4] (e não [8]); [4, 4, 8] → [8, 8].
 */
export function mergeLine(line: readonly Tile[], nextId: number) {
  const result: Tile[] = [];
  /** Peças absorvidas e a posição (na linha) da peça em que se transformaram */
  const consumed: { tile: Tile; index: number }[] = [];
  let gained = 0;
  for (const tile of line) {
    const last = result[result.length - 1];
    if (last && !last.merged && last.value === tile.value) {
      result[result.length - 1] = { ...last, id: nextId++, value: last.value * 2, merged: true };
      consumed.push({ tile: last, index: result.length - 1 }, { tile, index: result.length - 1 });
      gained += last.value * 2;
    } else {
      result.push({ ...tile, merged: false, fresh: false });
    }
  }
  return { result, consumed, gained, nextId };
}
// #endregion

// #region snippet:move
export function move(state: MergeState, direction: Direction, rng: Rng): { state: MergeState; moved: boolean } {
  if (state.over) return { state, moved: false };
  const byCell = new Map(state.tiles.map((t) => [t.row * SIZE + t.col, t]));
  let nextId = state.nextId;
  let gained = 0;
  let moved = false;
  const tiles: Tile[] = [];
  const consumed: Tile[] = [];

  for (const cells of lines(direction)) {
    const line = cells.map(([r, c]) => byCell.get(r * SIZE + c)).filter((t): t is Tile => !!t);
    const merged = mergeLine(line, nextId);
    nextId = merged.nextId;
    gained += merged.gained;
    merged.result.forEach((tile, index) => {
      const [row, col] = cells[index];
      if (tile.merged || tile.row !== row || tile.col !== col) moved = true;
      tiles.push({ ...tile, row, col });
    });
    // Peças absorvidas deslizam até a casa da peça combinada antes de sumir
    for (const { tile, index } of merged.consumed) {
      const [row, col] = cells[index];
      consumed.push({ ...tile, row, col });
    }
  }

  if (!moved) return { state, moved: false };
  const next = spawn({ ...state, tiles, consumed, nextId, score: state.score + gained }, rng);
  const reached = state.reached || next.tiles.some((t) => t.value >= GOAL);
  return { state: { ...next, reached, over: !canMove(next.tiles) }, moved: true };
}
// #endregion

// #region snippet:can-move
/** Ainda há jogada se existir casa vazia ou duas peças vizinhas iguais */
export function canMove(tiles: readonly Tile[]): boolean {
  const grid = toGrid(tiles);
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const v = grid[r][c];
      if (v === 0) return true;
      if (c + 1 < SIZE && grid[r][c + 1] === v) return true;
      if (r + 1 < SIZE && grid[r + 1][c] === v) return true;
    }
  }
  return false;
}
// #endregion

export function maxTile(tiles: readonly Tile[]): number {
  return tiles.reduce((max, t) => Math.max(max, t.value), 0);
}
