// Arquivo gerado por scripts/generate-snippets.mjs a partir dos marcadores
// "#region snippet:<id>" do código-fonte. Não editar manualmente.

export const SNIPPETS: Record<string, { file: string; code: string }> = {
  "semantic-space": {
    "file": "src/app/ai-playground/labs/embedding-lab/embedding-lab.component.ts",
    "code": "/** Espaço semântico opcional: vetores do modelo local, com matriz e projeção próprias (nunca misturados com o TF-IDF) */\nreadonly embedder = this.manager.activeEmbedder;\nreadonly semantic = asyncValue({\n  params: () => {\n    const m = this.embedder();\n    const texts = this.sentences().map((s) => s.trim());\n    return m && texts.every(Boolean) ? { id: m.id, name: m.name, texts } : undefined;\n  },\n  loader: async (p: { id: string; name: string; texts: string[] }) => {\n    const vectors = await this.manager.embed(p.id, p.texts);\n    const matrix = vectors.map((a) => vectors.map((b) => cosineDense(a, b)));\n    return { model: p.name, dims: vectors[0]?.length ?? 0, matrix, projection: pca2dDense(vectors) };\n  },\n});"
  },
  "space": {
    "file": "src/app/ai-playground/labs/embedding-lab/embedding.engine.ts",
    "code": "/** Corpus → termos → TF-IDF ajustado às próprias frases → vetores, matriz de cossenos e PCA 2D */\nexport function buildSpace(sentences: readonly string[], options: SpaceOptions): EmbeddingSpace {\n  const termLists = sentences.map((s) => terms(s, { stopwords: options.stopwords }));\n  const model = fitTfIdf(termLists);\n  const vectors = termLists.map((t) => vectorize(model, t, options.idf));\n  const matrix = similarityMatrix(vectors);\n  const pairs: Pair[] = [];\n  for (let a = 0; a < sentences.length; a++) for (let b = a + 1; b < sentences.length; b++) pairs.push({ a, b, score: matrix[a][b] });\n  pairs.sort((x, y) => y.score - x.score || x.a - y.a || x.b - y.b);\n  return { terms: termLists, model, vectors, matrix, projection: pca2d(vectors), pairs };\n}"
  },
  "terms": {
    "file": "src/app/ai-playground/core/text.ts",
    "code": "/** Termos normalizados: minúsculas, sem acentos, sem stopwords e sem letras isoladas */\nexport function terms(text: string, options: TermOptions = {}): string[] {\n  const removeStop = options.stopwords ?? true;\n  return words(text)\n    .map((w) => stripAccents(w.toLowerCase()))\n    .filter((w) => (w.length > 1 || /\\d/.test(w)) && !(removeStop && STOPWORDS.has(w)));\n}"
  },
  "tfidf": {
    "file": "src/app/ai-playground/core/vector.ts",
    "code": "/**\n * Ajusta o IDF ao corpus: idf(t) = ln((1 + N) / (1 + df(t))) + 1 (suavizado, como no scikit-learn).\n * Termos presentes em todos os documentos ainda pesam 1; termos raros pesam mais.\n */\nexport function fitTfIdf(documents: readonly (readonly string[])[]): TfIdfModel {\n  const df = new Map<string, number>();\n  for (const doc of documents) for (const t of new Set(doc)) df.set(t, (df.get(t) ?? 0) + 1);\n  const n = documents.length;\n  const idf = new Map<string, number>();\n  for (const [t, f] of df) idf.set(t, Math.log((1 + n) / (1 + f)) + 1);\n  return { vocabulary: [...df.keys()].sort(), idf, df, documents: n };\n}\n\n/** Vetor de um texto: tf(t) × idf(t); termos fora do vocabulário são ignorados */\nexport function vectorize(model: TfIdfModel, termList: readonly string[], useIdf = true): Map<string, number> {\n  const v = new Map<string, number>();\n  for (const t of termList) {\n    const idf = model.idf.get(t);\n    if (idf === undefined) continue;\n    v.set(t, (v.get(t) ?? 0) + (useIdf ? idf : 1));\n  }\n  return v;\n}"
  },
  "cosine": {
    "file": "src/app/ai-playground/core/vector.ts",
    "code": "/** cos(θ) = (A · B) / (‖A‖ ‖B‖); 0 quando algum vetor é nulo */\nexport function cosine(a: SparseVector, b: SparseVector): number {\n  const d = norm(a) * norm(b);\n  return d === 0 ? 0 : dot(a, b) / d;\n}"
  },
  "pca": {
    "file": "src/app/ai-playground/core/vector.ts",
    "code": "/**\n * PCA em 2 dimensões pela matriz de Gram dos vetores centrados (n × n, com n pequeno):\n * autovetores por Jacobi; coordenada do ponto i no eixo k = √λk · uk[i].\n */\nexport function pca2d(vectors: readonly SparseVector[]): Projection {\n  const terms = [...new Set(vectors.flatMap((v) => [...v.keys()]))];\n  return pca2dDense(vectors.map((v) => terms.map((t) => v.get(t) ?? 0)));\n}\n\n/** A mesma PCA para vetores densos (embeddings semânticos, vetores sintéticos) */\nexport function pca2dDense(vectors: readonly (readonly number[])[]): Projection {\n  const n = vectors.length;\n  if (n === 0) return { points: [], explained: [0, 0] };\n  const dims = vectors[0].length;\n  const mean = Array.from({ length: dims }, (_, k) => vectors.reduce((s, v) => s + v[k], 0) / n);\n  const centered = vectors.map((v) => v.map((x, k) => x - mean[k]));\n  const gram = centered.map((a) => centered.map((b) => a.reduce((s, x, k) => s + x * b[k], 0)));\n  const { values, vectors: eig } = jacobi(gram);\n  const order = values.map((_, i) => i).sort((i, j) => values[j] - values[i]);\n  const total = values.reduce((s, v) => s + Math.max(0, v), 0);\n  const axis = (k: number) => {\n    const idx = order[k];\n    if (idx === undefined || values[idx] <= 1e-12) return { coords: new Array<number>(n).fill(0), share: 0 };\n    let col = eig.map((row) => row[idx]);\n    // Sinal determinístico: o maior componente em módulo fica positivo\n    const big = col.reduce((m, x) => (Math.abs(x) > Math.abs(m) ? x : m), 0);\n    if (big < 0) col = col.map((x) => -x);\n    const s = Math.sqrt(values[idx]);\n    return { coords: col.map((x) => x * s), share: total ? values[idx] / total : 0 };\n  };\n  const a = axis(0);\n  const b = axis(1);\n  return { points: a.coords.map((x, i) => ({ x, y: b.coords[i] })), explained: [a.share, b.share] };\n}"
  }
};
