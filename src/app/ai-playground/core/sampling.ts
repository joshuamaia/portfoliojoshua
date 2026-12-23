/** Softmax com temperatura, filtros Top-K/Top-P e amostragem — usados pelo Temperature & Sampling Lab */

export { rng } from '../../engineering-playground/labs/architecture-lab/sim.parts';

export interface SamplingConfig {
  /** 0 = determinístico (argmax) */
  temperature: number;
  /** 0 ou ≥ n = sem limite */
  topK: number;
  /** 1 = sem limite */
  topP: number;
}

export type Removal = 'top-k' | 'top-p' | null;

export interface Distribution {
  /** softmax(logits / T), antes dos filtros */
  base: number[];
  /** Probabilidades finais, renormalizadas sobre os candidatos mantidos (0 nos removidos) */
  probs: number[];
  removedBy: Removal[];
  kept: number;
  /** Entropia da distribuição final, em bits */
  entropy: number;
}

// #region snippet:softmax
/** softmax(zᵢ / T) com subtração do máximo (estabilidade numérica); T ≤ 0 vira argmax */
export function softmax(logits: readonly number[], temperature = 1): number[] {
  if (!logits.length) return [];
  if (temperature <= 0) {
    const best = logits.indexOf(Math.max(...logits));
    return logits.map((_, i) => (i === best ? 1 : 0));
  }
  const max = Math.max(...logits);
  const exps = logits.map((z) => Math.exp((z - max) / temperature));
  const sum = exps.reduce((s, x) => s + x, 0);
  return exps.map((x) => x / sum);
}
// #endregion

// #region snippet:filters
/** Aplica temperatura, depois Top-K (os k mais prováveis) e Top-P (o menor prefixo com massa ≥ p) */
export function distribution(logits: readonly number[], config: SamplingConfig): Distribution {
  const base = softmax(logits, config.temperature);
  const order = base.map((_, i) => i).sort((a, b) => base[b] - base[a] || a - b);
  const removedBy: Removal[] = base.map(() => null);
  const k = config.topK > 0 ? Math.min(config.topK, base.length) : base.length;
  order.slice(k).forEach((i) => (removedBy[i] = 'top-k'));
  let mass = 0;
  for (const i of config.topP < 1 ? order.slice(0, k) : []) {
    if (mass >= config.topP - 1e-12) removedBy[i] = 'top-p';
    else mass += base[i];
  }
  const keptMass = base.reduce((s, p, i) => (removedBy[i] ? s : s + p), 0);
  const probs = base.map((p, i) => (removedBy[i] || keptMass === 0 ? 0 : p / keptMass));
  return { base, probs, removedBy, kept: removedBy.filter((r) => r === null).length, entropy: entropy(probs) };
}
// #endregion

export function entropy(probs: readonly number[]): number {
  return probs.reduce((s, p) => (p > 0 ? s - p * Math.log2(p) : s), 0);
}

// #region snippet:sample
/** Amostragem por transformada inversa: sorteia u ∈ [0, 1) e acumula até ultrapassar u */
export function sample(probs: readonly number[], random: () => number): number {
  const u = random();
  let acc = 0;
  let last = -1;
  for (let i = 0; i < probs.length; i++) {
    if (probs[i] <= 0) continue;
    acc += probs[i];
    last = i;
    if (u < acc) return i;
  }
  return last;
}
// #endregion

export function sampleMany(probs: readonly number[], n: number, random: () => number): number[] {
  const counts = probs.map(() => 0);
  for (let i = 0; i < n; i++) {
    const k = sample(probs, random);
    if (k >= 0) counts[k]++;
  }
  return counts;
}
