/** Álgebra linear densa compartilhada: distâncias (Vector Search), matrizes (Attention) e utilidades */

export type Vec = readonly number[];
export type Matrix = readonly (readonly number[])[];

// #region snippet:distances
export function dotDense(a: Vec, b: Vec): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * (b[i] ?? 0);
  return s;
}

export const normDense = (a: Vec): number => Math.sqrt(dotDense(a, a));

/** cos(a, b) = a·b / (‖a‖‖b‖); 0 quando um dos vetores é nulo */
export function cosineDense(a: Vec, b: Vec): number {
  const n = normDense(a) * normDense(b);
  return n === 0 ? 0 : dotDense(a, b) / n;
}

/** Distância euclidiana (L2): √Σ(aᵢ − bᵢ)² */
export function euclidean(a: Vec, b: Vec): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - (b[i] ?? 0);
    s += d * d;
  }
  return Math.sqrt(s);
}

/** Distância Manhattan (L1): Σ|aᵢ − bᵢ| */
export function manhattan(a: Vec, b: Vec): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - (b[i] ?? 0));
  return s;
}
// #endregion

export function normalize(a: Vec): number[] {
  const n = normDense(a);
  return n === 0 ? [...a] : a.map((x) => x / n);
}

export type Metric = 'cosine' | 'euclidean' | 'manhattan' | 'dot';

/** Pontuação em que maior = mais parecido (distâncias viram negativas) */
export function similarity(metric: Metric, a: Vec, b: Vec): number {
  switch (metric) {
    case 'cosine':
      return cosineDense(a, b);
    case 'dot':
      return dotDense(a, b);
    case 'euclidean':
      return -euclidean(a, b);
    case 'manhattan':
      return -manhattan(a, b);
  }
}

// #region snippet:matrix
/** Produto matricial A (m × k) · B (k × n) */
export function matmul(a: Matrix, b: Matrix): number[][] {
  const m = a.length;
  const k = b.length;
  const n = b[0]?.length ?? 0;
  if (m && a[0].length !== k) throw new Error(`dimensões incompatíveis: ${m}×${a[0].length} · ${k}×${n}`);
  const out: number[][] = [];
  for (let i = 0; i < m; i++) {
    const row = new Array<number>(n).fill(0);
    for (let p = 0; p < k; p++) {
      const x = a[i][p];
      if (x === 0) continue;
      for (let j = 0; j < n; j++) row[j] += x * b[p][j];
    }
    out.push(row);
  }
  return out;
}

export const transpose = (a: Matrix): number[][] => (a[0] ?? []).map((_, j) => a.map((row) => row[j]));

export const scale = (a: Matrix, s: number): number[][] => a.map((row) => row.map((x) => x * s));

/** Softmax por linha, estável; entradas −∞ (máscara) recebem probabilidade 0 */
export function softmaxRows(a: Matrix): number[][] {
  return a.map((row) => {
    const finite = row.filter((x) => Number.isFinite(x));
    if (!finite.length) return row.map(() => 0);
    const max = Math.max(...finite);
    const exps = row.map((x) => (Number.isFinite(x) ? Math.exp(x - max) : 0));
    const sum = exps.reduce((s, x) => s + x, 0);
    return exps.map((x) => x / sum);
  });
}
// #endregion

/** Matriz rows × cols com valores uniformes em [−amp, amp) a partir de um gerador com semente */
export function randomMatrix(rows: number, cols: number, random: () => number, amp = 1): number[][] {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => +((random() * 2 - 1) * amp).toFixed(2)));
}
