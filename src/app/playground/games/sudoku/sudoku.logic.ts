import { Rng, shuffle } from '../../core/random';
import { Level } from '../../playground-strings';

/** Grade 9×9 linearizada (índice = linha × 9 + coluna); 0 = casa vazia */
export type Grid = number[];

export interface Puzzle {
  puzzle: Grid;
  solution: Grid;
  level: Level;
  /** Técnica mais difícil exigida pelo resolvedor lógico (1 a 4) */
  grade: number;
  clues: number;
}

const ALL = 0x1ff; // 9 bits: dígitos 1..9

export const row = (i: number) => Math.floor(i / 9);
export const col = (i: number) => i % 9;
export const box = (i: number) => Math.floor(row(i) / 3) * 3 + Math.floor(col(i) / 3);

/** As 27 unidades (9 linhas, 9 colunas, 9 regiões 3×3) e as unidades de cada casa */
export const UNITS: number[][] = [
  ...Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => r * 9 + c)),
  ...Array.from({ length: 9 }, (_, c) => Array.from({ length: 9 }, (_, r) => r * 9 + c)),
  ...Array.from({ length: 9 }, (_, b) =>
    Array.from({ length: 9 }, (_, k) => (Math.floor(b / 3) * 3 + Math.floor(k / 3)) * 9 + (b % 3) * 3 + (k % 3)),
  ),
];

/** Casas que compartilham linha, coluna ou região com i (20 por casa) */
export const PEERS: number[][] = Array.from({ length: 81 }, (_, i) => {
  const peers = new Set<number>();
  for (const unit of UNITS) if (unit.includes(i)) unit.forEach((j) => j !== i && peers.add(j));
  return [...peers];
});

const bit = (digit: number) => 1 << (digit - 1);
const popcount = (mask: number) => {
  let n = 0;
  for (let m = mask; m; m &= m - 1) n++;
  return n;
};
const digitsOf = (mask: number) => {
  const digits: number[] = [];
  for (let d = 1; d <= 9; d++) if (mask & bit(d)) digits.push(d);
  return digits;
};

/** Candidatos de uma casa: dígitos ausentes nos pares */
export function candidates(grid: Grid, index: number): number {
  let used = 0;
  for (const p of PEERS[index]) if (grid[p]) used |= bit(grid[p]);
  return ALL & ~used;
}

// #region snippet:backtracking
/**
 * Backtracking com heurística MRV (casa com menos candidatos primeiro).
 * Conta soluções até `limit`: com limit = 2 basta para provar unicidade.
 */
export function countSolutions(grid: Grid, limit = 2): number {
  const work = [...grid];
  let count = 0;
  const search = (): boolean => {
    let best = -1;
    let bestMask = 0;
    let bestCount = 10;
    for (let i = 0; i < 81; i++) {
      if (work[i]) continue;
      const mask = candidates(work, i);
      const n = popcount(mask);
      if (n === 0) return false; // beco sem saída: volta
      if (n < bestCount) {
        best = i;
        bestMask = mask;
        bestCount = n;
        if (n === 1) break;
      }
    }
    if (best === -1) return ++count >= limit; // grade completa = uma solução
    for (const digit of digitsOf(bestMask)) {
      work[best] = digit;
      if (search()) return true;
    }
    work[best] = 0;
    return false;
  };
  search();
  return count;
}

/** Preenche uma grade completa válida, com dígitos em ordem aleatória */
export function solvedGrid(rng: Rng): Grid {
  const grid: Grid = Array(81).fill(0);
  const fill = (index: number): boolean => {
    if (index === 81) return true;
    const mask = candidates(grid, index);
    for (const digit of shuffle(digitsOf(mask), rng)) {
      grid[index] = digit;
      if (fill(index + 1)) return true;
    }
    grid[index] = 0;
    return false;
  };
  fill(0);
  return grid;
}
// #endregion

export function solve(grid: Grid): Grid | null {
  const work = [...grid];
  const search = (): boolean => {
    const index = work.indexOf(0);
    if (index === -1) return true;
    for (const digit of digitsOf(candidates(work, index))) {
      work[index] = digit;
      if (search()) return true;
    }
    work[index] = 0;
    return false;
  };
  return search() ? work : null;
}

// #region snippet:grade
/**
 * Resolvedor lógico usado para classificar a dificuldade pelas técnicas exigidas:
 * 1 = singles (nus e ocultos); 2 = candidatos bloqueados e pares nus;
 * 3 = pares ocultos e X-Wing; 4 = exige técnicas além dessas (tentativa e erro).
 */
export function grade(puzzle: Grid): number {
  const grid = [...puzzle];
  const cand = grid.map((v, i) => (v ? 0 : candidates(grid, i)));
  let hardest = 1;

  const place = (i: number, digit: number) => {
    grid[i] = digit;
    cand[i] = 0;
    for (const p of PEERS[i]) cand[p] &= ~bit(digit);
  };

  while (grid.includes(0)) {
    if (singles(grid, cand, place)) continue;
    if (lockedCandidates(cand) || nakedPairs(cand)) {
      hardest = Math.max(hardest, 2);
      continue;
    }
    if (hiddenPairs(cand) || xWing(cand)) {
      hardest = Math.max(hardest, 3);
      continue;
    }
    return 4;
  }
  return hardest;
}
// #endregion

/** Single nu (um candidato na casa) ou oculto (único lugar do dígito na unidade) */
function singles(grid: Grid, cand: number[], place: (i: number, d: number) => void): boolean {
  for (let i = 0; i < 81; i++) {
    if (!grid[i] && popcount(cand[i]) === 1) {
      place(i, digitsOf(cand[i])[0]);
      return true;
    }
  }
  for (const unit of UNITS) {
    for (let d = 1; d <= 9; d++) {
      const spots = unit.filter((i) => !grid[i] && cand[i] & bit(d));
      if (spots.length === 1) {
        place(spots[0], d);
        return true;
      }
    }
  }
  return false;
}

/** Remove candidatos; devolve true se algo mudou */
function eliminate(cand: number[], cells: number[], mask: number): boolean {
  let changed = false;
  for (const i of cells) {
    if (cand[i] & mask) {
      cand[i] &= ~mask;
      changed = true;
    }
  }
  return changed;
}

/** Pointing/claiming: dígito restrito à interseção de uma região com uma linha/coluna */
function lockedCandidates(cand: number[]): boolean {
  const boxes = UNITS.slice(18);
  const lines = UNITS.slice(0, 18);
  for (const b of boxes) {
    for (const line of lines) {
      const inter = b.filter((i) => line.includes(i));
      if (!inter.length) continue;
      for (let d = 1; d <= 9; d++) {
        const m = bit(d);
        const inBox = b.filter((i) => cand[i] & m);
        const inLine = line.filter((i) => cand[i] & m);
        if (inBox.length && inBox.every((i) => inter.includes(i)) && eliminate(cand, line.filter((i) => !inter.includes(i)), m)) return true;
        if (inLine.length && inLine.every((i) => inter.includes(i)) && eliminate(cand, b.filter((i) => !inter.includes(i)), m)) return true;
      }
    }
  }
  return false;
}

function nakedPairs(cand: number[]): boolean {
  for (const unit of UNITS) {
    const pairs = unit.filter((i) => popcount(cand[i]) === 2);
    for (let a = 0; a < pairs.length; a++) {
      for (let b = a + 1; b < pairs.length; b++) {
        if (cand[pairs[a]] !== cand[pairs[b]]) continue;
        const others = unit.filter((i) => i !== pairs[a] && i !== pairs[b]);
        if (eliminate(cand, others, cand[pairs[a]])) return true;
      }
    }
  }
  return false;
}

function hiddenPairs(cand: number[]): boolean {
  for (const unit of UNITS) {
    for (let d1 = 1; d1 <= 9; d1++) {
      const s1 = unit.filter((i) => cand[i] & bit(d1));
      if (s1.length !== 2) continue;
      for (let d2 = d1 + 1; d2 <= 9; d2++) {
        const s2 = unit.filter((i) => cand[i] & bit(d2));
        if (s2.length !== 2 || s1[0] !== s2[0] || s1[1] !== s2[1]) continue;
        const keep = bit(d1) | bit(d2);
        let changed = false;
        for (const i of s1) {
          if (cand[i] & ~keep) {
            cand[i] &= keep;
            changed = true;
          }
        }
        if (changed) return true;
      }
    }
  }
  return false;
}

/** X-Wing em linhas e em colunas */
function xWing(cand: number[]): boolean {
  for (const [primary, secondary] of [[0, 1], [1, 0]] as const) {
    const pick = (unit: number, k: number) => (primary === 0 ? unit * 9 + k : k * 9 + unit);
    for (let d = 1; d <= 9; d++) {
      const m = bit(d);
      const positions = Array.from({ length: 9 }, (_, u) =>
        Array.from({ length: 9 }, (_, k) => k).filter((k) => cand[pick(u, k)] & m),
      );
      for (let u1 = 0; u1 < 9; u1++) {
        if (positions[u1].length !== 2) continue;
        for (let u2 = u1 + 1; u2 < 9; u2++) {
          const [k1, k2] = positions[u1];
          if (positions[u2].length !== 2 || positions[u2][0] !== k1 || positions[u2][1] !== k2) continue;
          const cross = UNITS[(secondary === 1 ? 9 : 0) + k1].concat(UNITS[(secondary === 1 ? 9 : 0) + k2]);
          const targets = cross.filter((i) => (primary === 0 ? row(i) : col(i)) !== u1 && (primary === 0 ? row(i) : col(i)) !== u2);
          if (eliminate(cand, targets, m)) return true;
        }
      }
    }
  }
  return false;
}

const TARGET: Record<Level, { grades: number[]; minClues: number }> = {
  easy: { grades: [1], minClues: 36 },
  medium: { grades: [2], minClues: 0 },
  hard: { grades: [3, 4], minClues: 0 },
};

// #region snippet:generate
/**
 * Gera um desafio com solução única: cria uma grade completa, remove casas em ordem
 * aleatória desde que a unicidade se mantenha e classifica pelo resolvedor lógico.
 * Repete até obter a dificuldade pedida (por isso roda num Web Worker).
 */
export function generate(level: Level, rng: Rng, maxAttempts = 400): Puzzle {
  const target = TARGET[level];
  let fallback: Puzzle | null = null;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const solution = solvedGrid(rng);
    const puzzle = [...solution];
    let clues = 81;
    for (const i of shuffle(Array.from({ length: 81 }, (_, k) => k), rng)) {
      if (clues <= target.minClues) break;
      const value = puzzle[i];
      puzzle[i] = 0;
      if (countSolutions(puzzle, 2) !== 1) puzzle[i] = value; // perderia a unicidade
      else clues--;
    }
    const g = grade(puzzle);
    const candidate = { puzzle, solution, level, grade: g, clues };
    if (target.grades.includes(g)) return candidate;
    // Guarda o mais próximo do alvo caso as tentativas acabem
    if (!fallback || Math.abs(g - target.grades[0]) < Math.abs(fallback.grade - target.grades[0])) fallback = candidate;
  }
  return fallback!;
}
// #endregion

// #region snippet:conflicts
/** Casas cujo valor se repete na mesma linha, coluna ou região */
export function conflicts(grid: Grid): Set<number> {
  const result = new Set<number>();
  for (const unit of UNITS) {
    const seen = new Map<number, number>();
    for (const i of unit) {
      const v = grid[i];
      if (!v) continue;
      if (seen.has(v)) {
        result.add(i);
        result.add(seen.get(v)!);
      } else seen.set(v, i);
    }
  }
  return result;
}
// #endregion

export function isComplete(grid: Grid, solution: Grid): boolean {
  return grid.every((v, i) => v === solution[i]);
}
