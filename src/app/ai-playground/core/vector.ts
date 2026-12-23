/** Vetores esparsos TF-IDF, similaridade de cosseno e projeção 2D (PCA) — compartilhados pelos laboratórios */

export type SparseVector = ReadonlyMap<string, number>;

export interface TfIdfModel {
  /** Termos em ordem alfabética */
  vocabulary: string[];
  /** IDF suavizado por termo */
  idf: ReadonlyMap<string, number>;
  /** Em quantos documentos cada termo aparece */
  df: ReadonlyMap<string, number>;
  documents: number;
}

// #region snippet:tfidf
/**
 * Ajusta o IDF ao corpus: idf(t) = ln((1 + N) / (1 + df(t))) + 1 (suavizado, como no scikit-learn).
 * Termos presentes em todos os documentos ainda pesam 1; termos raros pesam mais.
 */
export function fitTfIdf(documents: readonly (readonly string[])[]): TfIdfModel {
  const df = new Map<string, number>();
  for (const doc of documents) for (const t of new Set(doc)) df.set(t, (df.get(t) ?? 0) + 1);
  const n = documents.length;
  const idf = new Map<string, number>();
  for (const [t, f] of df) idf.set(t, Math.log((1 + n) / (1 + f)) + 1);
  return { vocabulary: [...df.keys()].sort(), idf, df, documents: n };
}

/** Vetor de um texto: tf(t) × idf(t); termos fora do vocabulário são ignorados */
export function vectorize(model: TfIdfModel, termList: readonly string[], useIdf = true): Map<string, number> {
  const v = new Map<string, number>();
  for (const t of termList) {
    const idf = model.idf.get(t);
    if (idf === undefined) continue;
    v.set(t, (v.get(t) ?? 0) + (useIdf ? idf : 1));
  }
  return v;
}
// #endregion

export function dot(a: SparseVector, b: SparseVector): number {
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  let s = 0;
  for (const [t, x] of small) s += x * (large.get(t) ?? 0);
  return s;
}

export function norm(a: SparseVector): number {
  let s = 0;
  for (const x of a.values()) s += x * x;
  return Math.sqrt(s);
}

// #region snippet:cosine
/** cos(θ) = (A · B) / (‖A‖ ‖B‖); 0 quando algum vetor é nulo */
export function cosine(a: SparseVector, b: SparseVector): number {
  const d = norm(a) * norm(b);
  return d === 0 ? 0 : dot(a, b) / d;
}
// #endregion

export interface CosineDetail {
  dot: number;
  normA: number;
  normB: number;
  cosine: number;
  /** Termos com peso nos dois vetores (os únicos que contribuem para o produto escalar) */
  shared: string[];
}

export function cosineDetail(a: SparseVector, b: SparseVector): CosineDetail {
  const shared = [...a.keys()].filter((t) => b.has(t)).sort();
  return { dot: dot(a, b), normA: norm(a), normB: norm(b), cosine: cosine(a, b), shared };
}

/** Matriz de similaridade n × n (simétrica, diagonal 1 para vetores não nulos) */
export function similarityMatrix(vectors: readonly SparseVector[]): number[][] {
  return vectors.map((a, i) => vectors.map((b, j) => (i === j ? (norm(a) ? 1 : 0) : cosine(a, b))));
}

export interface Projection {
  points: { x: number; y: number }[];
  /** Fração da variância explicada por cada eixo */
  explained: [number, number];
}

// #region snippet:pca
/**
 * PCA em 2 dimensões pela matriz de Gram dos vetores centrados (n × n, com n pequeno):
 * autovetores por Jacobi; coordenada do ponto i no eixo k = √λk · uk[i].
 */
export function pca2d(vectors: readonly SparseVector[]): Projection {
  const terms = [...new Set(vectors.flatMap((v) => [...v.keys()]))];
  return pca2dDense(vectors.map((v) => terms.map((t) => v.get(t) ?? 0)));
}

/** A mesma PCA para vetores densos (embeddings semânticos, vetores sintéticos) */
export function pca2dDense(vectors: readonly (readonly number[])[]): Projection {
  const n = vectors.length;
  if (n === 0) return { points: [], explained: [0, 0] };
  const dims = vectors[0].length;
  const mean = Array.from({ length: dims }, (_, k) => vectors.reduce((s, v) => s + v[k], 0) / n);
  const centered = vectors.map((v) => v.map((x, k) => x - mean[k]));
  const gram = centered.map((a) => centered.map((b) => a.reduce((s, x, k) => s + x * b[k], 0)));
  const { values, vectors: eig } = jacobi(gram);
  const order = values.map((_, i) => i).sort((i, j) => values[j] - values[i]);
  const total = values.reduce((s, v) => s + Math.max(0, v), 0);
  const axis = (k: number) => {
    const idx = order[k];
    if (idx === undefined || values[idx] <= 1e-12) return { coords: new Array<number>(n).fill(0), share: 0 };
    let col = eig.map((row) => row[idx]);
    // Sinal determinístico: o maior componente em módulo fica positivo
    const big = col.reduce((m, x) => (Math.abs(x) > Math.abs(m) ? x : m), 0);
    if (big < 0) col = col.map((x) => -x);
    const s = Math.sqrt(values[idx]);
    return { coords: col.map((x) => x * s), share: total ? values[idx] / total : 0 };
  };
  const a = axis(0);
  const b = axis(1);
  return { points: a.coords.map((x, i) => ({ x, y: b.coords[i] })), explained: [a.share, b.share] };
}
// #endregion

/** Autovalores/autovetores de matriz simétrica (método de Jacobi cíclico) */
export function jacobi(matrix: readonly (readonly number[])[]): { values: number[]; vectors: number[][] } {
  const n = matrix.length;
  const a = matrix.map((r) => [...r]);
  const v: number[][] = a.map((_, i) => a.map((__, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] * a[p][q];
    if (off < 1e-20) break;
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) < 1e-15) continue;
        const theta = (a[q][q] - a[p][p]) / (2 * a[p][q]);
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
        const c = 1 / Math.sqrt(t * t + 1);
        const s = t * c;
        for (let k = 0; k < n; k++) {
          const akp = a[k][p];
          const akq = a[k][q];
          a[k][p] = c * akp - s * akq;
          a[k][q] = s * akp + c * akq;
        }
        for (let k = 0; k < n; k++) {
          const apk = a[p][k];
          const aqk = a[q][k];
          a[p][k] = c * apk - s * aqk;
          a[q][k] = s * apk + c * aqk;
        }
        for (let k = 0; k < n; k++) {
          const vkp = v[k][p];
          const vkq = v[k][q];
          v[k][p] = c * vkp - s * vkq;
          v[k][q] = s * vkp + c * vkq;
        }
      }
    }
  }
  return { values: a.map((r, i) => r[i]), vectors: v };
}
