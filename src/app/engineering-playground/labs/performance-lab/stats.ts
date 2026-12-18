import { percentile } from '../architecture-lab/sim.parts';

export interface Stats {
  runs: number;
  total: number;
  mean: number;
  median: number;
  p95: number;
  min: number;
  max: number;
  /** Coeficiente de variação, em %: quanto as execuções diferem entre si */
  variation: number;
}

// #region snippet:stats
/** Resumo das amostras (ms). A mediana é o número principal: resiste a pausas isoladas */
export function summarize(samples: readonly number[]): Stats {
  if (!samples.length) return { runs: 0, total: 0, mean: 0, median: 0, p95: 0, min: 0, max: 0, variation: 0 };
  const sorted = [...samples].sort((a, b) => a - b);
  const total = sorted.reduce((s, x) => s + x, 0);
  const mean = total / sorted.length;
  const mid = sorted.length >> 1;
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const deviation = Math.sqrt(sorted.reduce((s, x) => s + (x - mean) ** 2, 0) / sorted.length);
  return { runs: sorted.length, total, mean, median, p95: percentile(sorted, 95), min: sorted[0], max: sorted[sorted.length - 1], variation: mean ? (deviation / mean) * 100 : 0 };
}

export const opsPerSecond = (operations: number, medianMs: number): number => (medianMs > 0 ? (operations * 1000) / medianMs : 0);

/** Diferença percentual de `value` em relação à base (negativo = menor) */
export const difference = (base: number, value: number): number | null => (base > 0 ? ((value - base) / base) * 100 : null);
// #endregion

/** Quadros perdidos: intervalos maiores que o da tela em repouso (16,7 ms a 60 Hz) */
export function droppedFrames(gaps: readonly number[], frame: number): number {
  return gaps.reduce((s, g) => s + Math.max(0, Math.round(g / frame) - 1), 0);
}
