/** Busca textual (BM25), vetorial exata e aproximada (LSH), fusão de rankings e métricas de recuperação */
import { Metric, Vec, dotDense, similarity } from './linalg';
import { rng } from './sampling';

export interface Hit {
  index: number;
  score: number;
}

export interface SearchRun {
  hits: Hit[];
  /** Vetores (ou listas de termos) efetivamente comparados com a consulta */
  comparisons: number;
  /** Candidatos examinados (na busca aproximada, os que caíram nos mesmos baldes) */
  candidates: number;
  ms: number;
}

const topK = (scored: Hit[], k: number): Hit[] => scored.sort((a, b) => b.score - a.score || a.index - b.index).slice(0, k);
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

// #region snippet:bm25
export interface Bm25Index {
  postings: Map<string, Map<number, number>>;
  lengths: number[];
  avgLength: number;
}

export function buildBm25(docs: readonly (readonly string[])[]): Bm25Index {
  const postings = new Map<string, Map<number, number>>();
  docs.forEach((terms, d) => {
    for (const t of terms) {
      const list = postings.get(t) ?? new Map<number, number>();
      list.set(d, (list.get(d) ?? 0) + 1);
      postings.set(t, list);
    }
  });
  const lengths = docs.map((d) => d.length);
  return { postings, lengths, avgLength: lengths.reduce((s, x) => s + x, 0) / (lengths.length || 1) };
}

/** BM25 (k1 = 1,2; b = 0,75): idf · tf·(k1+1) / (tf + k1·(1 − b + b·|d|/avgdl)), só nos documentos com algum termo */
export function bm25Search(index: Bm25Index, query: readonly string[], k: number, allowed?: (i: number) => boolean, k1 = 1.2, b = 0.75): SearchRun {
  const start = now();
  const n = index.lengths.length;
  const scores = new Map<number, number>();
  let comparisons = 0;
  for (const term of new Set(query)) {
    const list = index.postings.get(term);
    if (!list) continue;
    const idf = Math.log(1 + (n - list.size + 0.5) / (list.size + 0.5));
    for (const [d, tf] of list) {
      if (allowed && !allowed(d)) continue;
      comparisons++;
      const norm = tf + k1 * (1 - b + (b * index.lengths[d]) / (index.avgLength || 1));
      scores.set(d, (scores.get(d) ?? 0) + (idf * (tf * (k1 + 1))) / norm);
    }
  }
  const hits = topK([...scores].map(([index, score]) => ({ index, score })), k);
  return { hits, comparisons, candidates: scores.size, ms: now() - start };
}
// #endregion

// #region snippet:exact
/** Busca exata (força bruta): compara a consulta com todos os vetores permitidos pelo filtro */
export function exactSearch(vectors: readonly Vec[], query: Vec, metric: Metric, k: number, allowed?: (i: number) => boolean): SearchRun {
  const start = now();
  const scored: Hit[] = [];
  for (let i = 0; i < vectors.length; i++) {
    if (allowed && !allowed(i)) continue;
    scored.push({ index: i, score: similarity(metric, vectors[i], query) });
  }
  return { hits: topK(scored, k), comparisons: scored.length, candidates: scored.length, ms: now() - start };
}
// #endregion

// #region snippet:lsh
export interface LshIndex {
  /** tables × bits hiperplanos aleatórios (vetores normais) */
  planes: number[][][];
  buckets: Map<number, number[]>[];
  bits: number;
}

/** Assinatura binária: bit j = 1 quando o vetor fica do lado positivo do hiperplano j (SimHash) */
function signature(planes: readonly number[][], v: Vec): number {
  let code = 0;
  for (let j = 0; j < planes.length; j++) if (dotDense(planes[j], v) >= 0) code |= 1 << j;
  return code;
}

/**
 * Locality-Sensitive Hashing por hiperplanos aleatórios: vetores com ângulo pequeno tendem a cair
 * no mesmo balde. Várias tabelas aumentam o recall; mais bits deixam os baldes menores (mais rápido).
 */
export function buildLsh(vectors: readonly Vec[], tables: number, bits: number, seed: number): LshIndex {
  const dims = vectors[0]?.length ?? 0;
  const random = rng(seed);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  const planes = Array.from({ length: tables }, () => Array.from({ length: bits }, () => Array.from({ length: dims }, gauss)));
  const buckets = planes.map((p) => {
    const table = new Map<number, number[]>();
    vectors.forEach((v, i) => {
      const code = signature(p, v);
      const list = table.get(code);
      if (list) list.push(i);
      else table.set(code, [i]);
    });
    return table;
  });
  return { planes, buckets, bits };
}

/** Consulta os baldes da assinatura (e, com probe, os vizinhos a 1 bit de distância) e compara só esses candidatos */
export function lshSearch(index: LshIndex, vectors: readonly Vec[], query: Vec, metric: Metric, k: number, probe = false, allowed?: (i: number) => boolean): SearchRun {
  const start = now();
  const seen = new Set<number>();
  index.planes.forEach((p, t) => {
    const code = signature(p, query);
    const codes = probe ? [code, ...Array.from({ length: index.bits }, (_, j) => code ^ (1 << j))] : [code];
    for (const c of codes) for (const i of index.buckets[t].get(c) ?? []) seen.add(i);
  });
  const scored: Hit[] = [];
  for (const i of seen) {
    if (allowed && !allowed(i)) continue;
    scored.push({ index: i, score: similarity(metric, vectors[i], query) });
  }
  return { hits: topK(scored, k), comparisons: scored.length, candidates: seen.size, ms: now() - start };
}
// #endregion

// #region snippet:fusion
/** Reciprocal Rank Fusion: score(d) = Σ 1 / (k + posição em cada ranking), com k = 60 (Cormack et al., 2009) */
export function reciprocalRankFusion(rankings: readonly (readonly Hit[])[], k: number, rrfK = 60): Hit[] {
  const scores = new Map<number, number>();
  for (const ranking of rankings) ranking.forEach((h, pos) => scores.set(h.index, (scores.get(h.index) ?? 0) + 1 / (rrfK + pos + 1)));
  return topK([...scores].map(([index, score]) => ({ index, score })), k);
}

/** Combinação linear após normalização min-max de cada lista: α·vetorial + (1 − α)·textual */
export function weightedFusion(vector: readonly Hit[], text: readonly Hit[], alpha: number, k: number): Hit[] {
  const norm = (hits: readonly Hit[]) => {
    const max = Math.max(...hits.map((h) => h.score));
    const min = Math.min(...hits.map((h) => h.score));
    return new Map(hits.map((h) => [h.index, max === min ? 1 : (h.score - min) / (max - min)]));
  };
  const v = norm(vector);
  const t = norm(text);
  const ids = new Set([...v.keys(), ...t.keys()]);
  return topK([...ids].map((index) => ({ index, score: alpha * (v.get(index) ?? 0) + (1 - alpha) * (t.get(index) ?? 0) })), k);
}

/** Recall@K: fração dos K resultados exatos que a busca aproximada também encontrou */
export function recallAtK(exact: readonly Hit[], approx: readonly Hit[]): number {
  if (!exact.length) return 1;
  const found = new Set(approx.map((h) => h.index));
  return exact.filter((h) => found.has(h.index)).length / exact.length;
}
// #endregion

/** Vetores sintéticos: grupos gaussianos em torno de centros aleatórios (para testar escala, sem significado) */
export function syntheticVectors(n: number, dims: number, clusters: number, seed: number, spread = 0.35): { vectors: number[][]; cluster: number[] } {
  const random = rng(seed);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  const centers = Array.from({ length: clusters }, () => Array.from({ length: dims }, gauss));
  const vectors: number[][] = [];
  const cluster: number[] = [];
  for (let i = 0; i < n; i++) {
    const c = i % clusters;
    vectors.push(centers[c].map((x) => x + gauss() * spread));
    cluster.push(c);
  }
  return { vectors, cluster };
}
