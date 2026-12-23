import { terms } from '../../core/text';
import { Projection, TfIdfModel, fitTfIdf, pca2d, similarityMatrix, vectorize } from '../../core/vector';

export const LIMITS = { min: 2, max: 8, chars: 300 } as const;

export interface SpaceOptions {
  stopwords: boolean;
  /** false = só frequência (TF), sem o peso IDF */
  idf: boolean;
}

export interface Pair {
  a: number;
  b: number;
  score: number;
}

export interface EmbeddingSpace {
  terms: string[][];
  model: TfIdfModel;
  vectors: Map<string, number>[];
  matrix: number[][];
  projection: Projection;
  /** Pares distintos do mais ao menos semelhante */
  pairs: Pair[];
}

// #region snippet:space
/** Corpus → termos → TF-IDF ajustado às próprias frases → vetores, matriz de cossenos e PCA 2D */
export function buildSpace(sentences: readonly string[], options: SpaceOptions): EmbeddingSpace {
  const termLists = sentences.map((s) => terms(s, { stopwords: options.stopwords }));
  const model = fitTfIdf(termLists);
  const vectors = termLists.map((t) => vectorize(model, t, options.idf));
  const matrix = similarityMatrix(vectors);
  const pairs: Pair[] = [];
  for (let a = 0; a < sentences.length; a++) for (let b = a + 1; b < sentences.length; b++) pairs.push({ a, b, score: matrix[a][b] });
  pairs.sort((x, y) => y.score - x.score || x.a - y.a || x.b - y.b);
  return { terms: termLists, model, vectors, matrix, projection: pca2d(vectors), pairs };
}
// #endregion

/** Pontos da projeção escalados para um quadro width × height com margem */
export function fitPoints(points: readonly { x: number; y: number }[], width: number, height: number, margin: number): { x: number; y: number }[] {
  if (!points.length) return [];
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const sx = x1 - x0 || 1;
  const sy = y1 - y0 || 1;
  return points.map((p) => ({
    x: x1 === x0 ? width / 2 : margin + ((p.x - x0) / sx) * (width - 2 * margin),
    y: y1 === y0 ? height / 2 : height - margin - ((p.y - y0) / sy) * (height - 2 * margin),
  }));
}
