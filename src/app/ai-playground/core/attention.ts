/** Atenção do Transformer: Scaled Dot-Product Attention, máscaras, multi-head e positional encoding */
import { Matrix, matmul, randomMatrix, scale, softmaxRows, transpose } from './linalg';
import { rng } from './sampling';

export const ATTENTION_LIMITS = { tokens: 12, dModel: 8, dK: 8, heads: 4 } as const;

/**
 * Embeddings educacionais: um vetor determinístico por ID de token (mesmo token → mesmo vetor),
 * gerado por semente. Não vêm de um modelo treinado.
 */
export function educationalEmbeddings(ids: readonly number[], dModel: number, seed: number): number[][] {
  return ids.map((id) => {
    const random = rng((seed * 7919 + id * 104729) >>> 0);
    return Array.from({ length: dModel }, () => +((random() * 2 - 1)).toFixed(2));
  });
}

// #region snippet:positional
/** Positional encoding senoidal (Vaswani et al., 2017): PE(pos, 2i) = sin(pos/10000^(2i/d)), PE(pos, 2i+1) = cos(...) */
export function positionalEncoding(n: number, d: number): number[][] {
  return Array.from({ length: n }, (_, pos) =>
    Array.from({ length: d }, (_, k) => {
      const angle = pos / Math.pow(10000, (2 * Math.floor(k / 2)) / d);
      return k % 2 === 0 ? Math.sin(angle) : Math.cos(angle);
    }),
  );
}
// #endregion

/** Máscara causal: o token i só enxerga j ≤ i (geração da esquerda para a direita) */
export const causalMask = (n: number): boolean[][] => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => j <= i));

export interface AttentionResult {
  /** QKᵀ */
  scores: number[][];
  /** QKᵀ / √dₖ */
  scaled: number[][];
  /** Depois da máscara (−∞ onde bloqueado) */
  masked: number[][];
  /** softmax por linha: cada linha soma 1 */
  weights: number[][];
  /** weights · V */
  output: number[][];
}

// #region snippet:sdpa
/** Attention(Q, K, V) = softmax(QKᵀ / √dₖ + M) · V, com M = −∞ nas posições mascaradas */
export function scaledDotProductAttention(q: Matrix, k: Matrix, v: Matrix, mask?: readonly (readonly boolean[])[]): AttentionResult {
  const dK = k[0]?.length ?? 1;
  const scores = matmul(q, transpose(k));
  const scaled = scale(scores, 1 / Math.sqrt(dK));
  const masked = scaled.map((row, i) => row.map((x, j) => (mask && !mask[i][j] ? -Infinity : x)));
  const weights = softmaxRows(masked);
  return { scores, scaled, masked, weights, output: matmul(weights, v) };
}
// #endregion

export interface HeadWeights {
  wq: number[][];
  wk: number[][];
  wv: number[][];
}

/** Pesos educacionais (d_model × dₖ) por cabeça, com semente; editáveis na tela */
export function makeHeads(dModel: number, dK: number, heads: number, seed: number): HeadWeights[] {
  const random = rng(seed);
  return Array.from({ length: heads }, () => ({
    wq: randomMatrix(dModel, dK, random),
    wk: randomMatrix(dModel, dK, random),
    wv: randomMatrix(dModel, dK, random),
  }));
}

export interface HeadResult extends AttentionResult {
  q: number[][];
  k: number[][];
  v: number[][];
}

// #region snippet:multihead
/** Multi-head simplificado: cada cabeça projeta X em Q, K e V próprios; as saídas são concatenadas (sem W_O) */
export function multiHeadAttention(x: Matrix, heads: readonly HeadWeights[], causal: boolean): { heads: HeadResult[]; concat: number[][] } {
  const mask = causal ? causalMask(x.length) : undefined;
  const results = heads.map((h) => {
    const q = matmul(x, h.wq);
    const k = matmul(x, h.wk);
    const v = matmul(x, h.wv);
    return { q, k, v, ...scaledDotProductAttention(q, k, v, mask) };
  });
  const concat = x.map((_, i) => results.flatMap((r) => r.output[i]));
  return { heads: results, concat };
}
// #endregion

export const addMatrices = (a: Matrix, b: Matrix): number[][] => a.map((row, i) => row.map((x, j) => x + (b[i]?.[j] ?? 0)));
