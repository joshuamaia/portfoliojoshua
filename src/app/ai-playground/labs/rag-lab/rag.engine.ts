import { TextChunk, chunkText } from '../../core/chunking';
import { sentences, terms } from '../../core/text';
import { TfIdfModel, cosine, fitTfIdf, vectorize } from '../../core/vector';

export const RAG_LIMITS = { documents: 12, chars: 20000, title: 80, question: 300, minK: 1, maxK: 8 } as const;

export interface RagDocument {
  id: string;
  title: string;
  text: string;
}

export interface IndexedChunk extends TextChunk {
  id: string;
  docId: string;
  docTitle: string;
  index: number;
  terms: string[];
}

export interface RagIndex {
  chunks: IndexedChunk[];
  model: TfIdfModel;
  vectors: Map<string, number>[];
  /** Índice invertido: termo → posições dos chunks que o contêm */
  inverted: Map<string, number[]>;
}

// #region snippet:index
/** Chunking → termos → TF-IDF ajustado aos chunks → vetores + índice invertido */
export function buildIndex(documents: readonly RagDocument[], size: number, overlap: number): RagIndex {
  const chunks: IndexedChunk[] = documents.flatMap((doc) =>
    chunkText(doc.text, size, overlap).map((c, index) => ({ ...c, id: `${doc.id}#${index + 1}`, docId: doc.id, docTitle: doc.title, index, terms: terms(c.text) })),
  );
  const model = fitTfIdf(chunks.map((c) => c.terms));
  const vectors = chunks.map((c) => vectorize(model, c.terms));
  const inverted = new Map<string, number[]>();
  chunks.forEach((c, i) => {
    for (const t of new Set(c.terms)) {
      const list = inverted.get(t) ?? [];
      list.push(i);
      inverted.set(t, list);
    }
  });
  return { chunks, model, vectors, inverted };
}
// #endregion

export interface Hit {
  chunk: IndexedChunk;
  score: number;
  /** Termos da pergunta presentes no chunk */
  matched: string[];
}

export interface Retrieval {
  queryTerms: string[];
  /** Chunks que compartilham ao menos um termo (vindos do índice invertido) */
  candidates: number;
  hits: Hit[];
}

// #region snippet:retrieve
/** Busca candidatos no índice invertido, pontua por cosseno com a pergunta e devolve os K melhores (score > 0) */
export function retrieve(index: RagIndex, question: string, k: number): Retrieval {
  const queryTerms = [...new Set(terms(question))];
  const query = vectorize(index.model, queryTerms);
  const candidates = new Set(queryTerms.flatMap((t) => index.inverted.get(t) ?? []));
  const hits = [...candidates]
    .map((i) => ({ chunk: index.chunks[i], score: cosine(query, index.vectors[i]), matched: queryTerms.filter((t) => index.vectors[i].has(t)) }))
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score || a.chunk.id.localeCompare(b.chunk.id))
    .slice(0, Math.max(RAG_LIMITS.minK, Math.min(RAG_LIMITS.maxK, k)));
  return { queryTerms, candidates: candidates.size, hits };
}
// #endregion

export interface PromptText {
  system: string;
  context: string;
  question: string;
}

// #region snippet:prompt
/** Contexto que seria enviado a um LLM: instrução, trechos numerados com a fonte e a pergunta */
export function buildPrompt(hits: readonly Hit[], question: string, text: PromptText): string {
  const passages = hits.map((h, i) => `[${i + 1}] (${h.chunk.docTitle}, ${h.chunk.id})\n${h.chunk.text}`).join('\n\n');
  return `${text.system}\n\n${text.context}:\n${passages}\n\n${text.question}: ${question}`;
}
// #endregion

/** Frase inteira: começa com maiúscula ou dígito e termina com pontuação final */
export const isComplete = (text: string): boolean => /^[\p{Lu}\d]/u.test(text) && /[.!?]$/.test(text);

export interface AnswerSentence {
  text: string;
  /** Número da fonte no contexto ([1], [2]…) */
  source: number;
  score: number;
}

// #region snippet:answer
/**
 * Resposta extrativa (sem LLM): as frases dos trechos recuperados mais parecidas com a pergunta, com a fonte.
 * Só entram frases completas (os chunks cortam frases nas bordas) com pelo menos metade da pontuação da melhor.
 */
export function extractiveAnswer(index: RagIndex, hits: readonly Hit[], question: string, max = 2): AnswerSentence[] {
  const query = vectorize(index.model, terms(question));
  const seen = new Set<string>();
  const ranked = hits
    .flatMap((h, i) => sentences(h.chunk.text).filter((s) => isComplete(s.text)).map((s) => ({ text: s.text, source: i + 1, score: cosine(query, vectorize(index.model, terms(s.text))) })))
    .filter((s) => s.score > 0 && !seen.has(s.text) && seen.add(s.text))
    .sort((a, b) => b.score - a.score || a.source - b.source);
  return ranked.filter((s) => s.score >= ranked[0].score / 2).slice(0, max);
}
// #endregion
