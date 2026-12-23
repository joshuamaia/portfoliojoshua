import { TextChunk, chunkText } from '../../core/chunking';
import { sentences, terms } from '../../core/text';
import { cosineDense } from '../../core/linalg';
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

// #region snippet:semantic-retrieve
/** Recuperação semântica: cosseno entre o embedding da pergunta e o de cada chunk (mesmo modelo para os dois) */
export function semanticRetrieve(index: RagIndex, chunkVectors: readonly (readonly number[])[], queryVector: readonly number[], question: string, k: number): Retrieval {
  const queryTerms = [...new Set(terms(question))];
  const hits = index.chunks
    .map((chunk, i) => ({ chunk, score: cosineDense(queryVector, chunkVectors[i]), matched: queryTerms.filter((t) => index.vectors[i].has(t)) }))
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score || a.chunk.id.localeCompare(b.chunk.id))
    .slice(0, Math.max(RAG_LIMITS.minK, Math.min(RAG_LIMITS.maxK, k)));
  return { queryTerms, candidates: index.chunks.length, hits };
}
// #endregion

/** Limiar de relevância: abaixo dele o trecho não entra no contexto (contexto insuficiente = nenhum trecho) */
export const applyThreshold = (r: Retrieval, min: number): Retrieval => ({ ...r, hits: r.hits.filter((h) => h.score >= min) });

export interface VerifiedSentence {
  text: string;
  /** Fonte ([n]) com maior sobreposição de termos, ou null se nenhuma passa do mínimo */
  source: number | null;
  /** Fração dos termos da frase (fora os da pergunta) presentes no melhor trecho */
  support: number;
  /** Frase idêntica a uma anterior */
  repeated?: boolean;
  /** Frase só com termos da pergunta */
  echo?: boolean;
}

// #region snippet:verify
/**
 * Verificação de ancoragem por regra (não por LLM): cada frase da resposta é comparada aos trechos recuperados;
 * é "verificada" quando ao menos minSupport dos seus termos (excluídos os da pergunta) aparecem num mesmo trecho.
 * Frases repetidas ou que só ecoam a pergunta nunca são verificadas.
 */
/** Radical simples (5 primeiras letras): “viagem” e “viagens”, “alimentação” e “alimentos” contam como o mesmo termo */
const stem = (t: string): string => (t.length > 5 ? t.slice(0, 5) : t);

export function verifyAnswer(answer: string, hits: readonly Hit[], question = '', minSupport = 0.5): VerifiedSentence[] {
  // Termos da pergunta não contam como apoio: repetir a pergunta não é responder
  const asked = new Set(terms(question).map(stem));
  const seen = new Set<string>();
  const parts = sentences(answer).map((s) => s.text.trim()).filter(Boolean);
  return (parts.length ? parts : [answer.trim()]).filter(Boolean).map((text) => {
    const key = text.toLowerCase();
    const repeated = seen.has(key);
    seen.add(key);
    const all = [...new Set(terms(text).map(stem))];
    const st = all.filter((t) => !asked.has(t));
    if (!st.length || repeated) return { text, source: null, support: 0, repeated, echo: all.length > 0 && !st.length };
    let best = 0;
    let source: number | null = null;
    hits.forEach((h, i) => {
      const chunkTerms = new Set(h.chunk.terms.map(stem));
      const support = st.filter((t) => chunkTerms.has(t)).length / st.length;
      if (support > best) {
        best = support;
        source = i + 1;
      }
    });
    return { text, source: best >= minSupport ? source : null, support: best };
  });
}
// #endregion

export interface CompactFact {
  text: string;
  /** Fonte ([n]) no contexto exibido */
  source: number;
}

// #region snippet:compact-context
/**
 * Contexto enxuto para modelos pequenos: em vez dos chunks inteiros, só as frases completas mais
 * parecidas com a pergunta (TF-IDF), no máximo `max`, cada uma com a sua fonte.
 */
export function compactContext(index: RagIndex, hits: readonly Hit[], question: string, max = 4): CompactFact[] {
  return extractiveAnswer(index, hits, question, max * 2)
    .slice(0, max)
    .map((s) => ({ text: s.text, source: s.source }));
}

/**
 * Prompt curto e objetivo: as frases numeradas primeiro e uma instrução de uma linha com a pergunta no fim.
 * Formato escolhido por comparação com o modelo real (Qwen2.5 0.5B, temperatura 0): instruções longas no
 * sistema (citar fonte, saída fixa "não sei") foram ignoradas e geraram mais respostas inventadas.
 */
export function compactPrompt(facts: readonly CompactFact[], question: string, lang: 'pt' | 'en'): { system: string; user: string } {
  const list = facts.map((f) => `[${f.source}] ${f.text}`).join('\n');
  return lang === 'pt'
    ? { system: 'Responda em português.', user: `${list}\n\nUsando só as frases acima, responda em uma frase: ${question}` }
    : { system: 'Answer in English.', user: `${list}\n\nUsing only the sentences above, answer in one sentence: ${question}` };
}
// #endregion

export type GenerationProblem = 'empty' | 'too-short' | 'refused' | 'repetition' | 'garbage' | 'unsupported' | 'numbers';

const NUMBER_WORDS: Record<string, string> = {
  dois: '2', duas: '2', tres: '3', quatro: '4', cinco: '5', seis: '6', sete: '7', oito: '8', nove: '9', dez: '10',
  two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10',
};

/** Números citados num texto (algarismos sem separadores e números por extenso de 2 a 10) */
export function numbersIn(text: string): Set<string> {
  const out = new Set<string>();
  for (const m of text.matchAll(/\d[\d.,]*/g)) out.add(m[0].replace(/[.,]+$/, '').replace(/[.,]/g, ''));
  const plain = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (const w of plain.match(/\p{L}+/gu) ?? []) if (NUMBER_WORDS[w]) out.add(NUMBER_WORDS[w]);
  return out;
}

export interface GenerationCheck {
  ok: boolean;
  problems: GenerationProblem[];
  verified: VerifiedSentence[];
  /** Fração das frases verificadas (0–1) */
  supported: number;
}

// #region snippet:check-generation
/**
 * Critérios determinísticos para aceitar a resposta gerativa (não provam que ela é verdadeira):
 * não vazia, sem recusa, sem repetição em laço, sem excesso de símbolos e com pelo menos metade
 * das frases apoiada nos trechos recuperados. Se algum falhar, a tela usa a resposta extrativa.
 */
export function checkGeneration(answer: string, hits: readonly Hit[], question: string, facts?: readonly string[]): GenerationCheck {
  const text = answer.trim();
  const problems: GenerationProblem[] = [];
  if (!text) return { ok: false, problems: ['empty'], verified: [], supported: 0 };
  if (/\b(n[aã]o sei|i don[’']?t know)\b/i.test(text)) problems.push('refused');
  const wordsList = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  if (wordsList.length < 2 && !problems.includes('refused')) problems.push('too-short');
  const grams = new Map<string, number>();
  for (let i = 0; i + 4 <= wordsList.length; i++) {
    const g = wordsList.slice(i, i + 4).join(' ');
    grams.set(g, (grams.get(g) ?? 0) + 1);
  }
  const verified = verifyAnswer(text, hits, question);
  if ([...grams.values()].some((n) => n >= 3) || verified.some((v) => v.repeated)) problems.push('repetition');
  const odd = (text.match(/[^\p{L}\p{N}\s.,;:!?()[\]'"“”‘’%\-–—/…ºª°$€]/gu) ?? []).length;
  if (odd / text.length > 0.05) problems.push('garbage');
  const supported = verified.length ? verified.filter((v) => v.source !== null).length / verified.length : 0;
  if (!problems.includes('refused') && supported < 0.5) problems.push('unsupported');
  // Todo número da resposta precisa estar nos fatos que o modelo recebeu (ou nos trechos, sem fatos)
  const known = numbersIn([...(facts ?? hits.map((h) => h.chunk.text)), question].join(' '));
  if ([...numbersIn(text.replace(/\[\d+\]/g, ''))].some((n) => !known.has(n))) problems.push('numbers');
  return { ok: problems.length === 0, problems, verified, supported };
}
// #endregion
