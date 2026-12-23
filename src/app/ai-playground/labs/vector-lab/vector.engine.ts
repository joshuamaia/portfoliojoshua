import { Metric, Vec, similarity } from '../../core/linalg';
import { Hit, SearchRun, bm25Search, buildBm25, buildLsh, exactSearch, lshSearch, reciprocalRankFusion, recallAtK, syntheticVectors, weightedFusion } from '../../core/search';
import { terms } from '../../core/text';
import { fitTfIdf, vectorize } from '../../core/vector';

export interface VDoc {
  id: string;
  title: string;
  text: string;
  category: string;
  year: number;
}

export const VECTOR_LIMITS = { docs: 300, title: 120, text: 2000, category: 40, fileBytes: 200_000, k: 20, yearMin: 1900, yearMax: 2100 } as const;

const clean = (s: string, max: number) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max);

/** Normaliza e valida um documento vindo de formulário, importação ou localStorage */
export function sanitizeDoc(raw: unknown, id: string): VDoc | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const text = typeof r['text'] === 'string' ? clean(r['text'], VECTOR_LIMITS.text) : '';
  if (!text) return null;
  const title = typeof r['title'] === 'string' && r['title'].trim() ? clean(r['title'], VECTOR_LIMITS.title) : text.slice(0, 48);
  const category = typeof r['category'] === 'string' && r['category'].trim() ? clean(r['category'], VECTOR_LIMITS.category).toLowerCase() : 'geral';
  const y = Number(r['year']);
  const year = Number.isInteger(y) && y >= VECTOR_LIMITS.yearMin && y <= VECTOR_LIMITS.yearMax ? y : new Date().getFullYear();
  return { id, title, text, category, year };
}

export function isDocList(v: unknown): v is VDoc[] {
  return Array.isArray(v) && v.length <= VECTOR_LIMITS.docs && v.every((d, i) => { const s = sanitizeDoc(d, `x${i}`); return !!s && typeof (d as VDoc).id === 'string' && s.text === (d as VDoc).text; });
}

export type ImportError = 'too-large' | 'empty' | 'invalid-json' | 'invalid-format' | 'unsupported';

// #region snippet:import-docs
/** Importação local (o arquivo não sai do navegador): JSON (lista de objetos), CSV (com cabeçalho) ou TXT (um documento por parágrafo) */
export function parseDocuments(name: string, content: string, startId: number): { docs: VDoc[]; skipped: number } | { error: ImportError } {
  if (content.length > VECTOR_LIMITS.fileBytes) return { error: 'too-large' };
  const ext = name.toLowerCase().split('.').pop();
  let rows: unknown[];
  if (ext === 'json') {
    let data: unknown;
    try {
      data = JSON.parse(content);
    } catch {
      return { error: 'invalid-json' };
    }
    if (!Array.isArray(data)) return { error: 'invalid-format' };
    rows = data;
  } else if (ext === 'csv') {
    const lines = parseCsv(content);
    if (lines.length < 2) return { error: 'empty' };
    const header = lines[0].map((h) => h.trim().toLowerCase());
    if (!header.includes('text')) return { error: 'invalid-format' };
    rows = lines.slice(1).map((cells) => Object.fromEntries(header.map((h, i) => [h, cells[i] ?? ''])));
  } else if (ext === 'txt') {
    rows = content.split(/\n\s*\n/).map((p) => ({ text: p.replace(/\s+/g, ' ') }));
  } else return { error: 'unsupported' };
  const docs: VDoc[] = [];
  let skipped = 0;
  for (const row of rows.slice(0, VECTOR_LIMITS.docs)) {
    const d = sanitizeDoc(row, `d${startId + docs.length}`);
    if (d) docs.push(d);
    else skipped++;
  }
  skipped += Math.max(0, rows.length - VECTOR_LIMITS.docs);
  return docs.length ? { docs, skipped } : { error: 'empty' };
}
// #endregion

/** CSV com aspas duplas (RFC 4180 simplificado), sem eval */
export function parseCsv(content: string): string[][] {
  const out: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < content.length; i++) {
    const c = content[i];
    if (quoted) {
      if (c === '"' && content[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',' || c === ';') {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && content[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some((x) => x.trim())) out.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim())) out.push(row);
  return out;
}

export interface LexicalSpace {
  vocabulary: string[];
  vectors: number[][];
  termLists: string[][];
  embed: (text: string) => number[];
}

// #region snippet:lexical-space
/** Espaço lexical denso: TF-IDF sobre o vocabulário da base (uma dimensão por termo) */
export function lexicalSpace(docs: readonly VDoc[]): LexicalSpace {
  const termLists = docs.map((d) => terms(`${d.title} ${d.text}`));
  const model = fitTfIdf(termLists);
  const vocabulary = [...new Set(termLists.flat())].sort();
  const position = new Map(vocabulary.map((t, i) => [t, i]));
  const dense = (sparse: Map<string, number>) => {
    const v = new Array<number>(vocabulary.length).fill(0);
    for (const [t, w] of sparse) {
      const i = position.get(t);
      if (i !== undefined) v[i] = w;
    }
    return v;
  };
  return { vocabulary, termLists, vectors: termLists.map((t) => dense(vectorize(model, t))), embed: (text) => dense(vectorize(model, terms(text))) };
}
// #endregion

export interface Filters {
  category: string;
  yearFrom: number;
  yearTo: number;
}

export interface SearchSettings {
  metric: Metric;
  k: number;
  fusion: 'rrf' | 'weighted';
  alpha: number;
  lshTables: number;
  lshBits: number;
  probe: boolean;
}

export interface SearchComparison {
  text: SearchRun;
  exact: SearchRun;
  hybrid: { hits: Hit[]; ms: number; comparisons: number };
  ann: SearchRun & { recall: number };
  allowedCount: number;
}

const now = () => performance.now();

export function allowedBy(docs: readonly VDoc[], f: Filters): (i: number) => boolean {
  return (i) => (f.category === '' || docs[i].category === f.category) && docs[i].year >= f.yearFrom && docs[i].year <= f.yearTo;
}

/** Executa os quatro tipos de busca sobre a mesma base e os mesmos filtros */
export function compareSearches(docs: readonly VDoc[], vectors: readonly Vec[], termLists: readonly string[][], query: Vec, queryTerms: string[], filters: Filters, s: SearchSettings, seed = 42): SearchComparison {
  const allowed = allowedBy(docs, filters);
  const text = bm25Search(buildBm25(termLists), queryTerms, s.k, allowed);
  const exact = exactSearch(vectors, query, s.metric, s.k, allowed);
  const t0 = now();
  // A fusão usa listas mais longas que K para não perder quem aparece só em uma delas
  const deepText = bm25Search(buildBm25(termLists), queryTerms, s.k * 3, allowed).hits;
  const deepVector = exactSearch(vectors, query, s.metric, s.k * 3, allowed).hits;
  const hits = s.fusion === 'rrf' ? reciprocalRankFusion([deepVector, deepText], s.k) : weightedFusion(deepVector, deepText, s.alpha, s.k);
  const hybrid = { hits, ms: now() - t0 + text.ms + exact.ms, comparisons: text.comparisons + exact.comparisons };
  const lsh = buildLsh(vectors, s.lshTables, s.lshBits, seed);
  const annRun = lshSearch(lsh, vectors, query, s.metric, s.k, s.probe, allowed);
  return { text, exact, hybrid, ann: { ...annRun, recall: recallAtK(exact.hits, annRun.hits) }, allowedCount: docs.filter((_, i) => allowed(i)).length };
}

/** As quatro métricas entre a consulta e um vetor (para a tabela de distâncias) */
export function allMetrics(a: Vec, b: Vec): Record<Metric, number> {
  return {
    cosine: similarity('cosine', a, b),
    dot: similarity('dot', a, b),
    euclidean: -similarity('euclidean', a, b),
    manhattan: -similarity('manhattan', a, b),
  };
}

export interface BenchRow {
  n: number;
  tables: number;
  bits: number;
  buildMs: number;
  exactMs: number;
  annMs: number;
  exactComparisons: number;
  annComparisons: number;
  recall: number;
}

// #region snippet:benchmark
/**
 * Simulação de crescimento da base: vetores sintéticos (sem significado), consultas iguais para os dois métodos.
 * Tempos são medidos neste navegador; comparações e Recall@K são exatos.
 */
export function benchmark(n: number, dims: number, k: number, queries: number, tables: number, bits: number, seed: number, metric: Metric = 'cosine'): BenchRow {
  const { vectors } = syntheticVectors(n, dims, 24, seed);
  const qs = syntheticVectors(queries, dims, 24, seed).vectors.map((v) => v.map((x, i) => x + (i % 3 === 0 ? 0.1 : -0.05)));
  const t0 = now();
  const index = buildLsh(vectors, tables, bits, seed + 1);
  const buildMs = now() - t0;
  let exactMs = 0;
  let annMs = 0;
  let exactComparisons = 0;
  let annComparisons = 0;
  let recall = 0;
  for (const q of qs) {
    const e = exactSearch(vectors, q, metric, k);
    const a = lshSearch(index, vectors, q, metric, k, true);
    exactMs += e.ms;
    annMs += a.ms;
    exactComparisons += e.comparisons;
    annComparisons += a.comparisons;
    recall += recallAtK(e.hits, a.hits);
  }
  return { n, tables, bits, buildMs, exactMs: exactMs / queries, annMs: annMs / queries, exactComparisons: exactComparisons / queries, annComparisons: annComparisons / queries, recall: recall / queries };
}
// #endregion
