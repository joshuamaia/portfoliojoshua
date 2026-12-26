import{c as M,n as G,t as F}from"./chunk-C32wltt9.js";import{$n as qc,A as Fh,An as hD,Ar as yD,B as Go,Br as zp,Cn as fD,Er as ww,Jt as Xp,K as Ih,Lt as Tw,M as Fu,Mn as hu,N as Fw,Sn as ew,T as Ew,Tn as gD,V as Gp,Wn as lh,Xt as Yc,_r as uw,f as CD,g as Ci,hn as bw,hr as uh,i as AD,jr as yI,kn as gu,m as Ce,nn as Zv,nr as qp,q as Iw,ut as Nh,v as Cw,vr as vD,w as Eh,xr as vh,y as D}from"./chunk-Bcj7XRho.js";import{x as C}from"./main-CLCTYVE5.js";import{t as p}from"./chunk-KO1lDloc.js";import{t as c}from"./chunk-eAB7o4Bu.js";import{r as Z}from"./chunk-B7W7zIfV.js";import{t as c$1}from"./chunk-33GsElaV.js";import{r as y}from"./chunk-BAUmhYbs.js";import"./chunk-DV6KxnXQ.js";import"./chunk-Bi9VJ6RD.js";import{t as ue}from"./chunk-Bm1ck_Wb.js";import{n as o}from"./chunk-BjNj0fSj.js";import{n as Ue$1,t as Oe$1}from"./chunk-nZCCMgk0.js";import{_ as se,a as Q$1,c as V,d as ae,f as ee,g as oe,h as ne,i as O,l as X,m as j,o as S,p as f,r as K,s as U,t as B,u as Z$1,v as te,y as z}from"./chunk-DYZ8j2jP.js";var ye={generative:{file:`src/app/ai-playground/labs/rag-lab/rag-lab.component.ts`,code:`/** Resposta gerativa com o LLM local, sobre o mesmo contexto; sem trechos relevantes o modelo n\xE3o \xE9 chamado */
/** Prompt enxuto que vai ao modelo: s\xF3 as frases mais relevantes dos trechos recuperados */
readonly compact = computed(() => {
  const r = this.retrieval();
  if (!r || !r.hits.length) return null;
  const facts = compactContext(this.index(), r.hits, this.question());
  return facts.length ? compactPrompt(facts, this.question(), this.i18n.lang() === 'en' ? 'en' : 'pt') : null;
});

async generate(): Promise<void> {
  const model = this.llm();
  const r = this.retrieval();
  const p = this.compact();
  if (!model || !r || !r.hits.length || !p || this.generating()) return;
  const facts = compactContext(this.index(), r.hits, this.question()).map((f) => f.text);
  this.generating.set(true);
  this.genError.set('');
  try {
    const res = await this.manager.generate(
      model.id,
      [
        { role: 'system', content: p.system },
        { role: 'user', content: p.user },
      ],
      { temperature: 0, topP: 1, maxNewTokens: 64, repetitionPenalty: 1.15 },
    );
    const text = res.text.trim();
    const check = checkGeneration(text, r.hits, this.question(), facts);
    this.generated.set({ text, model: model.name, outputTokens: res.outputTokens, ttftMs: res.ttftMs, totalMs: res.totalMs, tokensPerSecond: res.tokensPerSecond, verified: check.verified, check, sent: \`\${p.system}\\n\\n\${p.user}\` });
  } catch (e) {
    // Falha de infer\xEAncia n\xE3o interrompe o laborat\xF3rio: a resposta extrativa continua valendo
    this.genError.set(this.fmt(this.t().genError, { e: runtimeErrorText(e instanceof Error ? e.message : String(e), (x) => this.i18n.t(x)) }));
  } finally {
    this.generating.set(false);
  }
}

problemsText(ps: readonly GenerationProblem[]): string {
  return ps.map((p) => this.problemText(p)).join('; ');
}

problemText(p: GenerationProblem): string {
  const t = this.t();
  return { empty: t.pEmpty, 'too-short': t.pShort, refused: t.pRefused, repetition: t.pRepetition, garbage: t.pGarbage, unsupported: t.pUnsupported, numbers: t.pNumbers }[p];
}`},index:{file:`src/app/ai-playground/labs/rag-lab/rag.engine.ts`,code:`/** Chunking \u2192 termos \u2192 TF-IDF ajustado aos chunks \u2192 vetores + \xEDndice invertido */
export function buildIndex(documents: readonly RagDocument[], size: number, overlap: number): RagIndex {
  const chunks: IndexedChunk[] = documents.flatMap((doc) =>
    chunkText(doc.text, size, overlap).map((c, index) => ({ ...c, id: \`\${doc.id}#\${index + 1}\`, docId: doc.id, docTitle: doc.title, index, terms: terms(c.text) })),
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
}`},retrieve:{file:`src/app/ai-playground/labs/rag-lab/rag.engine.ts`,code:`/** Busca candidatos no \xEDndice invertido, pontua por cosseno com a pergunta e devolve os K melhores (score > 0) */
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
}`},prompt:{file:`src/app/ai-playground/labs/rag-lab/rag.engine.ts`,code:"/** Contexto que seria enviado a um LLM: instrução, trechos numerados com a fonte e a pergunta */\nexport function buildPrompt(hits: readonly Hit[], question: string, text: PromptText): string {\n  const passages = hits.map((h, i) => `[${i + 1}] (${h.chunk.docTitle}, ${h.chunk.id})\\n${h.chunk.text}`).join('\\n\\n');\n  return `${text.system}\\n\\n${text.context}:\\n${passages}\\n\\n${text.question}: ${question}`;\n}"},answer:{file:`src/app/ai-playground/labs/rag-lab/rag.engine.ts`,code:`/**
 * Resposta extrativa (sem LLM): as frases dos trechos recuperados mais parecidas com a pergunta, com a fonte.
 * S\xF3 entram frases completas (os chunks cortam frases nas bordas) com pelo menos metade da pontua\xE7\xE3o da melhor.
 */
export function extractiveAnswer(index: RagIndex, hits: readonly Hit[], question: string, max = 2): AnswerSentence[] {
  const query = vectorize(index.model, terms(question));
  const seen = new Set<string>();
  const ranked = hits
    .flatMap((h, i) => sentences(h.chunk.text).filter((s) => isComplete(s.text)).map((s) => ({ text: s.text, source: i + 1, score: cosine(query, vectorize(index.model, terms(s.text))) })))
    .filter((s) => s.score > 0 && !seen.has(s.text) && seen.add(s.text))
    .sort((a, b) => b.score - a.score || a.source - b.source);
  return ranked.filter((s) => s.score >= ranked[0].score / 2).slice(0, max);
}`},"semantic-retrieve":{file:`src/app/ai-playground/labs/rag-lab/rag.engine.ts`,code:`/** Recupera\xE7\xE3o sem\xE2ntica: cosseno entre o embedding da pergunta e o de cada chunk (mesmo modelo para os dois) */
export function semanticRetrieve(index: RagIndex, chunkVectors: readonly (readonly number[])[], queryVector: readonly number[], question: string, k: number): Retrieval {
  const queryTerms = [...new Set(terms(question))];
  const hits = index.chunks
    .map((chunk, i) => ({ chunk, score: cosineDense(queryVector, chunkVectors[i]), matched: queryTerms.filter((t) => index.vectors[i].has(t)) }))
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score || a.chunk.id.localeCompare(b.chunk.id))
    .slice(0, Math.max(RAG_LIMITS.minK, Math.min(RAG_LIMITS.maxK, k)));
  return { queryTerms, candidates: index.chunks.length, hits };
}`},verify:{file:`src/app/ai-playground/labs/rag-lab/rag.engine.ts`,code:`/**
 * Verifica\xE7\xE3o de ancoragem por regra (n\xE3o por LLM): cada frase da resposta \xE9 comparada aos trechos recuperados;
 * \xE9 "verificada" quando ao menos minSupport dos seus termos (exclu\xEDdos os da pergunta) aparecem num mesmo trecho.
 * Frases repetidas ou que s\xF3 ecoam a pergunta nunca s\xE3o verificadas.
 */
/** Radical simples (5 primeiras letras): \u201Cviagem\u201D e \u201Cviagens\u201D, \u201Calimenta\xE7\xE3o\u201D e \u201Calimentos\u201D contam como o mesmo termo */
const stem = (t: string): string => (t.length > 5 ? t.slice(0, 5) : t);

export function verifyAnswer(answer: string, hits: readonly Hit[], question = '', minSupport = 0.5): VerifiedSentence[] {
  // Termos da pergunta n\xE3o contam como apoio: repetir a pergunta n\xE3o \xE9 responder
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
}`},"compact-context":{file:`src/app/ai-playground/labs/rag-lab/rag.engine.ts`,code:`/**
 * Contexto enxuto para modelos pequenos: em vez dos chunks inteiros, s\xF3 as frases completas mais
 * parecidas com a pergunta (TF-IDF), no m\xE1ximo \`max\`, cada uma com a sua fonte.
 */
export function compactContext(index: RagIndex, hits: readonly Hit[], question: string, max = 4): CompactFact[] {
  return extractiveAnswer(index, hits, question, max * 2)
    .slice(0, max)
    .map((s) => ({ text: s.text, source: s.source }));
}

/**
 * Prompt curto e objetivo: as frases numeradas primeiro e uma instru\xE7\xE3o de uma linha com a pergunta no fim.
 * Formato escolhido por compara\xE7\xE3o com o modelo real (Qwen2.5 0.5B, temperatura 0): instru\xE7\xF5es longas no
 * sistema (citar fonte, sa\xEDda fixa "n\xE3o sei") foram ignoradas e geraram mais respostas inventadas.
 */
export function compactPrompt(facts: readonly CompactFact[], question: string, lang: 'pt' | 'en'): { system: string; user: string } {
  const list = facts.map((f) => \`[\${f.source}] \${f.text}\`).join('\\n');
  return lang === 'pt'
    ? { system: 'Responda em portugu\xEAs.', user: \`\${list}\\n\\nUsando s\xF3 as frases acima, responda em uma frase: \${question}\` }
    : { system: 'Answer in English.', user: \`\${list}\\n\\nUsing only the sentences above, answer in one sentence: \${question}\` };
}`},"check-generation":{file:`src/app/ai-playground/labs/rag-lab/rag.engine.ts`,code:`/**
 * Crit\xE9rios determin\xEDsticos para aceitar a resposta gerativa (n\xE3o provam que ela \xE9 verdadeira):
 * n\xE3o vazia, sem recusa, sem repeti\xE7\xE3o em la\xE7o, sem excesso de s\xEDmbolos e com pelo menos metade
 * das frases apoiada nos trechos recuperados. Se algum falhar, a tela usa a resposta extrativa.
 */
export function checkGeneration(answer: string, hits: readonly Hit[], question: string, facts?: readonly string[]): GenerationCheck {
  const text = answer.trim();
  const problems: GenerationProblem[] = [];
  if (!text) return { ok: false, problems: ['empty'], verified: [], supported: 0 };
  if (/\\b(n[a\xE3]o sei|i don[\u2019']?t know)\\b/i.test(text)) problems.push('refused');
  const wordsList = text.toLowerCase().match(/[\\p{L}\\p{N}]+/gu) ?? [];
  if (wordsList.length < 2 && !problems.includes('refused')) problems.push('too-short');
  const grams = new Map<string, number>();
  for (let i = 0; i + 4 <= wordsList.length; i++) {
    const g = wordsList.slice(i, i + 4).join(' ');
    grams.set(g, (grams.get(g) ?? 0) + 1);
  }
  const verified = verifyAnswer(text, hits, question);
  if ([...grams.values()].some((n) => n >= 3) || verified.some((v) => v.repeated)) problems.push('repetition');
  const odd = (text.match(/[^\\p{L}\\p{N}\\s.,;:!?()[\\]'"\u201C\u201D\u2018\u2019%\\-\u2013\u2014/\u2026\xBA\xAA\xB0$\u20AC]/gu) ?? []).length;
  if (odd / text.length > 0.05) problems.push('garbage');
  const supported = verified.length ? verified.filter((v) => v.source !== null).length / verified.length : 0;
  if (!problems.includes('refused') && supported < 0.5) problems.push('unsupported');
  // Todo n\xFAmero da resposta precisa estar nos fatos que o modelo recebeu (ou nos trechos, sem fatos)
  const known = numbersIn([...(facts ?? hits.map((h) => h.chunk.text)), question].join(' '));
  if ([...numbersIn(text.replace(/\\[\\d+\\]/g, ''))].some((n) => !known.has(n))) problems.push('numbers');
  return { ok: problems.length === 0, problems, verified, supported };
}`},chunking:{file:`src/app/ai-playground/core/chunking.ts`,code:`/**
 * Janela de \`size\` caracteres que termina no \xFAltimo espa\xE7o da janela (n\xE3o corta palavras quando poss\xEDvel);
 * o pr\xF3ximo chunk come\xE7a \`overlap\` caracteres antes do fim do anterior, ajustado para o in\xEDcio de uma palavra.
 */
export function chunkText(text: string, size: number, overlap: number): TextChunk[] {
  const s = Math.round(Math.min(CHUNK_LIMITS.maxSize, Math.max(CHUNK_LIMITS.minSize, size)));
  const o = Math.round(Math.min(s * CHUNK_LIMITS.maxOverlapRatio, Math.max(0, overlap)));
  const chunks: TextChunk[] = [];
  let start = skipSpace(text, 0);
  let prevEnd = 0;
  while (start < text.length) {
    let end = Math.min(text.length, start + s);
    if (end < text.length) {
      const cut = text.lastIndexOf(' ', end);
      if (cut > start + s * 0.6) end = cut;
    }
    const piece = text.slice(start, end).trimEnd();
    chunks.push({ text: piece, start, end: start + piece.length, overlap: Math.max(0, prevEnd - start) });
    if (end >= text.length) break;
    prevEnd = start + piece.length;
    let next = end - o;
    if (o > 0) {
      const wordStart = text.indexOf(' ', next);
      next = wordStart === -1 || wordStart >= end ? next : wordStart + 1;
    }
    start = skipSpace(text, Math.max(next, start + 1));
  }
  return chunks;
}`},tfidf:{file:`src/app/ai-playground/core/vector.ts`,code:`/**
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

/** Vetor de um texto: tf(t) \xD7 idf(t); termos fora do vocabul\xE1rio s\xE3o ignorados */
export function vectorize(model: TfIdfModel, termList: readonly string[], useIdf = true): Map<string, number> {
  const v = new Map<string, number>();
  for (const t of termList) {
    const idf = model.idf.get(t);
    if (idf === undefined) continue;
    v.set(t, (v.get(t) ?? 0) + (useIdf ? idf : 1));
  }
  return v;
}`}};var Ie=(n,d,e)=>({ms:n,c:d,s:e});var Me=n=>({m:n});var Le=(n,d,e,o)=>({t:n,f:d,s:e,r:o});var we=(n,d)=>({a:n,b:d});var Pe=n=>({r:n});var Ne=(n,d)=>({n,p:d});var Re=n=>({p:n});var H=(n,d)=>d.id;var Q=(n,d)=>d.chunk.id;function qe(n,d){if(n&1&&(Ci(0,`li`)(1,`span`,40),uw(2),qc(),Ci(3,`strong`),uw(4),qc(),Ci(5,`span`,41),uw(6),Ci(7,`span`,42),uw(8),qc()()()),n&2){let e=d.$implicit,o=d.$index,i=AD(),u=i.counts()[o];ew(`rg-stage rg-`+i.status(o)),qp(`aria-current`,i.status(o)===`active`?`step`:null),Zv(2),vh(o+1),Zv(2),vh(i.i18n.t(e.name)),Zv(2),Yc(``,u===null?`—`:u,` `),Zv(2),vh(i.i18n.t(e.text))}}function Oe(n,d){if(n&1){let e=CD();Ci(0,`button`,43),Xp(`click`,function(){let i=hu(e).$implicit,u=AD();return gu(u.ask(u.i18n.t(i)))}),uw(1),qc()}if(n&2){let e=d.$implicit,o=AD();Zv(),vh(o.i18n.t(e))}}function De(n,d){if(n&1&&(Ci(0,`p`,16),uw(1),qc()),n&2){AD();let e=Iw(0);Zv(),vh(e.semanticNeeds)}}function Fe(n,d){if(n&1&&(Ci(0,`p`,20),uw(1),qc()),n&2){AD();let e=Iw(0);Zv(),vh(e.embedding)}}function $e(n,d){if(n&1&&(Ci(0,`mark`,52),uw(1),qc()),n&2){let e=AD().$implicit;Zv(),vh(e.text)}}function ze(n,d){if(n&1&&uw(0),n&2){let e=AD().$implicit;vh(e.text)}}function Ve(n,d){if(n&1&&fD(0,$e,2,1,`mark`,52)(1,ze,1,1),n&2){let e=d.$implicit;hD(e.hit?0:1)}}function Ae(n,d){if(n&1&&(Ci(0,`li`,46)(1,`div`,47)(2,`span`,48),uw(3),qc(),Ci(4,`strong`),uw(5),qc(),Ci(6,`span`,44),uw(7),qc(),Ci(8,`span`,49),uw(9),qc()(),Ci(10,`div`,50),zp(11,`span`),qc(),Ci(12,`p`,51),yD(13,Ve,2,1,null,null,gD),qc()()),n&2){let e=d.$implicit;AD(3);let o=Iw(0);Zv(3),Yc(`[`,e.rank,`]`),Zv(2),vh(e.chunk.docTitle),Zv(2),vh(e.chunk.id),Zv(2),Eh(``,(e.score*100).toFixed(1),`% `,o.score),Zv(2),lh(`width`,e.score*100,`%`),Zv(2),vD(e.segments)}}function Ke(n,d){if(n&1&&(Ci(0,`ol`,45),yD(1,Ae,15,7,`li`,46,Q),qc()),n&2){let e=AD(2);Zv(),vD(e.hits())}}function Ge(n,d){if(n&1&&(Ci(0,`p`,53),uw(1),qc(),Ci(2,`p`,16),uw(3),qc()),n&2){AD(2);let e=Iw(0);Zv(),vh(e.noHits),Zv(2),vh(e.insufficient)}}function je(n,d){if(n&1&&(Ci(0,`p`,16),uw(1),qc(),Ci(2,`p`,16),uw(3),Ci(4,`span`,44),uw(5),qc(),uw(6),qc(),fD(7,Ke,3,0,`ol`,45)(8,Ge,4,2)),n&2){let e=d,o=AD(),i=Iw(0);Zv(),vh(o.fmt(i.retrievalMetrics,Cw(6,Ie,(o.timed()?.ms??0).toFixed(2),e.candidates,((o.timed()?.best??0)*100).toFixed(1)+`%`))),Zv(2),Yc(``,i.queryTerms,`: `),Zv(2),vh(e.queryTerms.join(`, `)||`—`),Zv(),Eh(` · `,e.candidates,` `,i.candidates),Zv(),hD(o.hits().length?7:8)}}function Be(n,d){if(n&1&&(Ci(0,`p`,16),uw(1),qc()),n&2){AD();let e=Iw(0);Zv(),vh(e.askFirst)}}function Ue(n,d){if(n&1&&(Ci(0,`p`),uw(1),Ci(2,`span`,48),uw(3),qc()()),n&2){let e=d.$implicit;Zv(),Yc(``,e.text,` `),Zv(2),Yc(`[`,e.source,`]`)}}function He(n,d){if(n&1&&(Ci(0,`li`),uw(1),qc()),n&2){let e=d.$implicit;Zv(),Ih(`[`,e.rank,`] `,e.chunk.docTitle,` — `,e.chunk.id)}}function Qe(n,d){if(n&1&&(Ci(0,`blockquote`,54),yD(1,Ue,4,2,`p`,null,gD),qc(),Ci(3,`p`,32),uw(4),qc(),Ci(5,`ul`,55),yD(6,He,2,3,`li`,null,Q),qc()),n&2){let e=AD(2),o=Iw(0);Zv(),vD(e.answer()),Zv(3),vh(o.sources),Zv(2),vD(e.hits())}}function Je(n,d){if(n&1&&(Ci(0,`p`,54),uw(1),qc()),n&2){AD(2);let e=Iw(0);Zv(),vh(e.noAnswer)}}function Xe(n,d){if(n&1&&fD(0,Qe,8,1)(1,Je,2,1,`p`,54),n&2){let e=AD();hD(e.answer().length?0:1)}}function Ye(n,d){if(n&1&&(Ci(0,`p`,16),uw(1),qc()),n&2){AD();let e=Iw(0);Zv(),vh(e.askFirst)}}function We(n,d){if(n&1&&(Ci(0,`p`,53),uw(1),qc()),n&2){AD(2);let e=Iw(0);Zv(),vh(e.insufficient)}}function Ze(n,d){if(n&1){let e=CD();Ci(0,`div`,56)(1,`button`,57),Xp(`click`,function(){hu(e);let i=AD(3);return gu(i.generate())}),uw(2),qc(),Ci(3,`button`,58),Xp(`click`,function(){hu(e);let i=AD(3);return gu(i.stop())}),uw(4),qc()()}if(n&2){let e=AD(3),o=Iw(0);Zv(),Gp(`disabled`,e.generating()),Zv(),vh(o.generate),Zv(),Gp(`disabled`,!e.generating()),Zv(),vh(o.stop)}}function et(n,d){if(n&1&&(Ci(0,`p`,20),uw(1),qc(),Ci(2,`p`,59),uw(3),qc()),n&2){let e=AD(3),o=Iw(0);Zv(),vh(o.generating),Zv(2),vh(e.manager.streaming())}}function tt(n,d){if(n&1&&(Ci(0,`p`,35),uw(1),qc(),Ci(2,`p`,60),uw(3),qc()),n&2){let e=AD(3),o=Iw(0);Zv(),vh(e.genError()),Zv(2),vh(o.fallbackError)}}function nt(n,d){if(n&1&&(Ci(0,`p`,20),uw(1),qc(),Ci(2,`p`),uw(3),qc()),n&2){let e=AD();AD(3);let o=Iw(0);Zv(),Yc(`✓ `,o.acceptedGen),Zv(2),vh(e.text)}}function it(n,d){if(n&1&&(Ci(0,`p`),uw(1),Ci(2,`span`,48),uw(3),qc()()),n&2){let e=d.$implicit;Zv(),Yc(``,e.text,` `),Zv(2),Yc(`[`,e.source,`]`)}}function at(n,d){if(n&1&&(Ci(0,`p`),uw(1),qc()),n&2){AD(5);let e=Iw(0);Zv(),vh(e.noAnswer)}}function ot(n,d){if(n&1&&(Ci(0,`p`,60),uw(1),qc(),yD(2,it,4,2,`p`,null,gD,!1,at,2,1,`p`)),n&2){let e=AD(),o=AD(3),i=Iw(0);Zv(),Yc(`⚠ `,o.fmt(i.fallbackUsed,ww(2,Pe,o.problemsText(e.check.problems)))),Zv(),vD(o.answer())}}function rt(n,d){if(n&1&&(Ci(0,`p`),uw(1),Ci(2,`span`,48),uw(3),qc()()),n&2){let e=d.$implicit;Zv(),Yc(``,e.text,` `),Zv(2),Yc(`[`,e.source,`]`)}}function st(n,d){if(n&1&&yD(0,rt,4,2,`p`,null,gD),n&2){let e=AD(4);vD(e.answer())}}function lt(n,d){if(n&1&&(Ci(0,`p`),uw(1),qc()),n&2){AD(4);let e=Iw(0);Zv(),vh(e.noAnswer)}}function dt(n,d){if(n&1&&(Ci(0,`li`),uw(1),qc()),n&2){let e=d.$implicit;Zv(),Ih(`[`,e.rank,`] `,e.chunk.docTitle,` — `,e.chunk.id)}}function ct(n,d){if(n&1&&(Ci(0,`li`)(1,`span`),uw(2),qc(),Ci(3,`small`),uw(4),qc()()),n&2){let e=d.$implicit,o=AD(4),i=Iw(0);uh(`rg-ok`,e.source!==null),Zv(2),vh(e.text),Zv(2),vh(e.source!==null?`✓ `+o.fmt(i.supported,Tw(4,Ne,e.source,(e.support*100).toFixed(0))):e.repeated?`✗ `+i.repeated:e.echo?`✗ `+i.echo:`✗ `+o.fmt(i.unsupported,ww(7,Re,(e.support*100).toFixed(0))))}}function mt(n,d){if(n&1&&(Ci(0,`h3`,32),uw(1),qc(),fD(2,nt,4,2)(3,ot,5,4),Ci(4,`details`,61)(5,`summary`),uw(6),qc(),Ci(7,`p`,16),uw(8),qc()(),Ci(9,`h3`,32),uw(10),qc(),Ci(11,`div`,62)(12,`div`)(13,`h4`),uw(14),qc(),fD(15,st,2,0)(16,lt,2,1,`p`),qc(),Ci(17,`div`)(18,`h4`),uw(19),qc(),Ci(20,`p`,59),uw(21),qc(),Ci(22,`p`,16),uw(23),qc(),Ci(24,`p`,16),uw(25),qc()()(),Ci(26,`h3`,32),uw(27),qc(),Ci(28,`ul`,55),yD(29,dt,2,3,`li`,null,Q),qc(),Ci(31,`h3`,32),uw(32),qc(),Ci(33,`ul`,63),yD(34,ct,5,9,`li`,64,gD),qc(),Ci(36,`p`,16),uw(37),qc(),Ci(38,`details`,61)(39,`summary`),uw(40),qc(),Ci(41,`p`,16),uw(42),qc(),Ci(43,`pre`,65),uw(44),qc()()),n&2){let e=d,o=AD(3),i=Iw(0);Zv(),vh(i.finalAnswer),Zv(),hD(e.check.ok?2:3),Zv(4),vh(i.criteriaTitle),Zv(2),vh(i.criteriaText),Zv(2),vh(i.compare),Zv(4),vh(i.extractive),Zv(),hD(o.answer().length?15:16),Zv(4),vh(o.fmt(i.generative,ww(18,Me,e.model))),Zv(2),vh(e.text),Zv(2),vh(i.modelNote),Zv(2),vh(o.fmt(i.genMetrics,bw(20,Le,e.outputTokens,e.ttftMs,e.totalMs,e.tokensPerSecond))),Zv(2),vh(i.retrievedSources),Zv(2),vD(o.hits()),Zv(3),Eh(``,i.verified,` · `,o.fmt(i.groundingRate,Tw(25,we,o.verifiedCount(e.verified),e.verified.length))),Zv(2),vD(e.verified),Zv(3),vh(i.verifiedNote),Zv(3),vh(i.sentPrompt),Zv(2),vh(i.sentPromptNote),Zv(2),vh(e.sent)}}function pt(n,d){if(n&1&&(fD(0,Ze,5,4,`div`,56),fD(1,et,4,2),fD(2,tt,4,2),fD(3,mt,45,28)),n&2){let e,o=AD(2);hD(o.llm()?0:-1),Zv(),hD(o.generating()?1:-1),Zv(),hD(o.genError()?2:-1),Zv(),hD((e=o.generated())?3:-1,e)}}function ut(n,d){n&1&&fD(0,We,2,1,`p`,53)(1,pt,4,4),n&2&&hD(d.hits.length?1:0)}function gt(n,d){if(n&1&&(Ci(0,`p`,16),uw(1),qc()),n&2){AD();let e=Iw(0);Zv(),vh(e.askFirst)}}function xt(n,d){if(n&1&&(Ci(0,`section`,27)(1,`h2`,2),uw(2),qc(),Ci(3,`p`,16),uw(4),Ci(5,`strong`,44),uw(6),qc()(),Ci(7,`pre`,65),uw(8),qc()()),n&2){let e=AD(),o=Iw(0);qp(`aria-label`,o.context),Zv(2),vh(o.context),Zv(2),Yc(``,o.contextNote,` `),Zv(2),Eh(``,e.promptTokens.value()??`…`,` `,o.tokens),Zv(2),vh(e.prompt())}}function ht(n,d){if(n&1){let e=CD();Ci(0,`li`)(1,`button`,66),Xp(`click`,function(){let i=hu(e).$implicit,u=AD();return gu(u.selectedDoc.set(i.id))}),uw(2),qc(),Ci(3,`button`,30),Xp(`click`,function(){let i=hu(e).$implicit,u=AD();return gu(u.removeDoc(i.id))}),uw(4,`×`),qc()()}if(n&2){let e=d.$implicit,o=AD(),i=Iw(0);Zv(),uh(`lab-on`,e.id===o.selectedDoc()),qp(`aria-pressed`,e.id===o.selectedDoc()),Zv(),vh(e.title),Zv(),qp(`aria-label`,i.remove+`: `+e.title)}}function _t(n,d){if(n&1&&(Ci(0,`p`,35),uw(1),qc()),n&2){AD();let e=Iw(0);Zv(),vh(e.addError)}}function ft(n,d){if(n&1&&(Ci(0,`li`)(1,`span`,48),uw(2),qc(),Ci(3,`span`,67),uw(4),qc(),uw(5),qc()),n&2){let e=d.$implicit;Zv(2),vh(e.id),Zv(2),vh(e.head),Zv(),vh(e.tail)}}var vt=420;var $t=(()=>{class n{constructor(){this.i18n=D(C),this.tokenizer=D(p),this.manager=D(Z),this.t=y(Q$1),this.education=U,this.code=B,this.snippets=ye,this.stages=j,this.questions=V,this.limits=f,this.chunkLimits=S,this.docs=Go(this.samples()),this.chunkSize=Go(320),this.overlap=Go(60),this.selectedDoc=Go(O[0].id),this.draft=Go(this.i18n.t(V[0])),this.question=Go(``),this.topK=Go(3),this.stage=Go(j.length),this.newTitle=Go(``),this.newText=Go(``),this.addError=Go(!1),this.mode=Go(`lexical`),this.minLexical=Go(.05),this.minSemantic=Go(.45),this.minScore=Fw(()=>this.mode()===`semantic`?this.minSemantic():this.minLexical()),this.generating=Go(!1),this.generated=Go(null),this.genError=Go(``),this.nextDoc=1,this.index=Fw(()=>X(this.docs(),this.chunkSize(),this.overlap())),this.docChunks=Fw(()=>this.index().chunks.filter(e=>e.docId===this.selectedDoc()).map(e=>G(F({},e),{head:e.text.slice(0,e.overlap),tail:e.text.slice(e.overlap)}))),this.embedder=this.manager.activeEmbedder,this.llm=this.manager.activeLlm,this.chunkEmbeddings=c$1({params:()=>{let e=this.embedder();return e&&this.mode()===`semantic`?{id:e.id,texts:this.index().chunks.map(o=>o.text)}:void 0},loader:e=>e.texts.length?this.manager.embed(e.id,e.texts):Promise.resolve([])}),this.questionEmbedding=c$1({params:()=>{let e=this.embedder();return e&&this.mode()===`semantic`&&this.question()?{id:e.id,q:this.question()}:void 0},loader:e=>M(this,null,function*(){return(yield this.manager.embed(e.id,[e.q]))[0]})}),this.timed=Fw(()=>{let e=this.question();if(!e)return null;let o=performance.now(),i;if(this.mode()===`semantic`){let u=this.chunkEmbeddings.value(),p=this.questionEmbedding.value();if(!this.embedder()||!u||!p||u.length!==this.index().chunks.length)return null;i=te(this.index(),u,p,e,this.topK())}else i=Z$1(this.index(),e,this.topK());return{retrieval:ae(i,this.minScore()),best:i.hits[0]?.score??0,ms:performance.now()-o}}),this.retrieval=Fw(()=>this.timed()?.retrieval??null),this.hits=Fw(()=>(this.retrieval()?.hits??[]).map((e,o)=>G(F({},e),{rank:o+1,segments:c(e.chunk.text,new Set(e.matched))}))),this.prompt=Fw(()=>{let e=this.retrieval();if(!e)return``;let o=this.i18n.lang()===`en`?`en`:`pt`;return ee(e.hits,this.question(),{system:K.system[o],context:K.context[o],question:K.question[o]})}),this.promptTokens=c$1({params:()=>this.prompt()||void 0,loader:e=>this.tokenizer.count([e]).then(o=>o[0])}),this.answer=Fw(()=>{let e=this.retrieval();return e?z(this.index(),e.hits,this.question()):[]}),this.counts=Fw(()=>{let e=this.index(),o=!!this.question();return[this.docs().length,e.chunks.length,e.model.vocabulary.length,[...e.inverted.values()].reduce((i,u)=>i+u.length,0),o?this.hits().length:null,o?this.promptTokens.value()??null:null,o?this.answer().length:null]}),this.compact=Fw(()=>{let e=this.retrieval();if(!e||!e.hits.length)return null;let o=oe(this.index(),e.hits,this.question());return o.length?se(o,this.question(),this.i18n.lang()===`en`?`en`:`pt`):null}),Fu(()=>{this.prompt(),Fh(()=>{this.generated.set(null),this.genError.set(``)})}),D(Ce).onDestroy(()=>{clearTimeout(this.timer),this.generating()&&this.manager.interrupt()})}fmt(e,o){return Object.entries(o).reduce((i,[u,p])=>i.replace(`{${u}}`,String(p)),e)}generate(){return M(this,null,function*(){let e=this.llm(),o=this.retrieval(),i=this.compact();if(!e||!o||!o.hits.length||!i||this.generating())return;let u=oe(this.index(),o.hits,this.question()).map(p=>p.text);this.generating.set(!0),this.genError.set(``);try{let p=yield this.manager.generate(e.id,[{role:`system`,content:i.system},{role:`user`,content:i.user}],{temperature:0,topP:1,maxNewTokens:64,repetitionPenalty:1.15}),c=p.text.trim(),J=ne(c,o.hits,this.question(),u);this.generated.set({text:c,model:e.name,outputTokens:p.outputTokens,ttftMs:p.ttftMs,totalMs:p.totalMs,tokensPerSecond:p.tokensPerSecond,verified:J.verified,check:J,sent:`${i.system}

${i.user}`})}catch(p){this.genError.set(this.fmt(this.t().genError,{e:Oe$1(p instanceof Error?p.message:String(p),c=>this.i18n.t(c))}))}finally{this.generating.set(!1)}})}problemsText(e){return e.map(o=>this.problemText(o)).join(`; `)}problemText(e){let o=this.t();return{empty:o.pEmpty,"too-short":o.pShort,refused:o.pRefused,repetition:o.pRepetition,garbage:o.pGarbage,unsupported:o.pUnsupported,numbers:o.pNumbers}[e]}setMinScore(e){(this.mode()===`semantic`?this.minSemantic:this.minLexical).set(e)}stop(){this.manager.interrupt()}verifiedCount(e){return e.filter(o=>o.source!==null).length}samples(){return O.map(e=>({id:e.id,title:this.i18n.t(e.title),text:this.i18n.t(e.text)}))}restore(){this.docs.set(this.samples()),this.selectedDoc.set(O[0].id)}removeDoc(e){this.docs.update(o=>o.filter(i=>i.id!==e)),this.selectedDoc()===e&&this.selectedDoc.set(this.docs()[0]?.id??``)}addDoc(){let e=this.newTitle().trim().slice(0,f.title),o=this.newText().trim();if(!e||!o||o.length>f.chars||this.docs().length>=f.documents){this.addError.set(!0);return}let i=`doc-${this.nextDoc++}`;this.docs.update(u=>[...u,{id:i,title:e,text:o}]),this.selectedDoc.set(i),this.newTitle.set(``),this.newText.set(``),this.addError.set(!1)}setSize(e){this.chunkSize.set(e),this.overlap.update(o=>Math.min(o,Math.floor(e*S.maxOverlapRatio)))}ask(e=this.draft()){let o$1=e.trim().slice(0,f.question);if(!o$1)return;if(this.draft.set(o$1),this.question.set(o$1),clearTimeout(this.timer),o()){this.stage.set(j.length);return}this.stage.set(0);let i=()=>{this.stage()>=j.length||(this.timer=setTimeout(()=>{this.stage.update(u=>u+1),i()},vt))};i()}status(e){let o=this.stage();return e<o||o>=j.length&&(e<4||this.question())?`done`:e===o?`active`:`idle`}static{this.ɵfac=function(o){return new(o||n)}}static{this.ɵcmp=yI({type:n,selectors:[[`app-rag-lab`]],decls:110,vars:68,consts:[[`lab`,`rag`,3,`education`,`code`,`snippets`],[1,`lab-panel`,`rg-pipe`],[1,`lab-h`],[1,`rg-stages`],[3,`class`],[1,`lab-layout`,`rg-gap`],[1,`lab-panel`],[1,`lab-row`,`rg-ask`,3,`submit`],[1,`lab-field`,`rg-grow`],[`type`,`text`,3,`input`,`maxLength`,`value`],[`type`,`submit`,1,`btn-x`,`btn-primary-x`],[`role`,`group`,1,`lab-row`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,`rg-sug`],[1,`ai-range`],[`type`,`range`,3,`input`,`min`,`max`,`value`],[`type`,`range`,`min`,`0`,`max`,`0.9`,`step`,`0.05`,3,`input`,`value`],[1,`lab-note`],[1,`rg-mode`],[`type`,`radio`,`name`,`rg-mode`,3,`change`,`checked`],[`type`,`radio`,`name`,`rg-mode`,3,`change`,`checked`,`disabled`],[`role`,`status`,1,`lab-note`],[1,`ai-sim-note`],[`aria-labelledby`,`rg-gen`,1,`lab-panel`,`rg-gap`],[`id`,`rg-gen`,1,`lab-h`],[1,`rg-models`],[`task`,`feature-extraction`],[`task`,`text-generation`,`purpose`,`rag`],[1,`lab-panel`,`rg-gap`],[1,`lab-two`,`rg-gap`],[1,`rg-docs`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[1,`rg-add`,3,`submit`],[1,`lab-sub`],[1,`lab-field`],[`rows`,`4`,3,`input`,`maxLength`,`value`],[`role`,`alert`,1,`lab-error`],[`type`,`submit`,1,`btn-x`,`btn-ghost-x`,3,`disabled`],[`type`,`range`,`max`,`800`,`step`,`20`,3,`input`,`min`,`value`],[`type`,`range`,`min`,`0`,`step`,`10`,3,`input`,`max`,`value`],[`tabindex`,`0`,1,`rg-chunks`,`lab-focus`],[1,`rg-num`],[1,`rg-count`],[1,`rg-unit`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,`rg-sug`,3,`click`],[1,`lab-mono`],[`aria-live`,`polite`,1,`rg-hits`],[1,`rg-hit`],[1,`rg-hit-head`],[1,`ai-badge`],[1,`rg-score`,`lab-mono`],[`aria-hidden`,`true`,1,`ai-bar`],[1,`rg-text`],[1,`ai-hit`],[`role`,`status`,1,`lab-error`],[1,`rg-answer`],[1,`lab-list`],[1,`lab-actions`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`,`disabled`],[`type`,`button`,1,`btn-x`,3,`click`,`disabled`],[1,`rg-stream`],[`role`,`status`,1,`lab-note`,`rg-fallback`],[1,`rg-criteria`],[1,`rg-cmp`],[1,`rg-verified`],[3,`rg-ok`],[`tabindex`,`0`,1,`lab-code`,`rg-prompt`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,`rg-doc`,3,`click`],[1,`rg-over`]],template:function(o,i){if(o&1){let u=CD();Nh(0),Ci(1,`app-ai-lab-page`,0)(2,`section`,1)(3,`h2`,2),uw(4),qc(),Ci(5,`ol`,3),yD(6,qe,9,7,`li`,4,H),qc()(),Ci(8,`div`,5)(9,`section`,6)(10,`form`,7),Xp(`submit`,function(c){return hu(u),c.preventDefault(),gu(i.ask())}),Ci(11,`label`,8)(12,`span`,2),uw(13),qc(),Ci(14,`input`,9),Xp(`input`,function(c){return i.draft.set(c.target.value)}),qc()(),Ci(15,`button`,10),uw(16),qc()(),Ci(17,`div`,11),yD(18,Oe,2,1,`button`,12,gD),qc(),Ci(20,`label`,13)(21,`span`),uw(22),Ci(23,`output`),uw(24),qc()(),Ci(25,`input`,14),Xp(`input`,function(c){return i.topK.set(+c.target.value)}),qc()(),Ci(26,`label`,13)(27,`span`),uw(28),Ci(29,`output`),uw(30),qc()(),Ci(31,`input`,15),Xp(`input`,function(c){return i.setMinScore(+c.target.value)}),qc(),Ci(32,`small`,16),uw(33),qc()(),Ci(34,`fieldset`,17)(35,`legend`),uw(36),qc(),Ci(37,`label`)(38,`input`,18),Xp(`change`,function(){return i.mode.set(`lexical`)}),qc(),uw(39),qc(),Ci(40,`label`)(41,`input`,19),Xp(`change`,function(){return i.mode.set(`semantic`)}),qc(),uw(42),qc()(),fD(43,De,2,1,`p`,16),Ci(44,`h2`,2),uw(45),qc(),fD(46,Fe,2,1,`p`,20),fD(47,je,9,10)(48,Be,2,1,`p`,16),qc(),Ci(49,`aside`,6)(50,`h2`,2),uw(51),qc(),Ci(52,`p`,21),uw(53),qc(),fD(54,Xe,2,1)(55,Ye,2,1,`p`,16),qc()(),Ci(56,`section`,22)(57,`h2`,23),uw(58),qc(),Ci(59,`p`,16),uw(60),qc(),Ci(61,`div`,24),zp(62,`app-model-panel`,25)(63,`app-model-panel`,26),qc(),fD(64,ut,2,1)(65,gt,2,1,`p`,16),qc(),fD(66,xt,9,6,`section`,27),Ci(67,`div`,28)(68,`section`,6)(69,`h2`,2),uw(70),qc(),Ci(71,`p`,16),uw(72),qc(),Ci(73,`ul`,29),yD(74,ht,5,5,`li`,null,H),qc(),Ci(76,`button`,30),Xp(`click`,function(){return i.restore()}),uw(77),qc(),Ci(78,`form`,31),Xp(`submit`,function(c){return hu(u),c.preventDefault(),gu(i.addDoc())}),Ci(79,`p`,32),uw(80),qc(),Ci(81,`label`,33),uw(82),Ci(83,`input`,9),Xp(`input`,function(c){return i.newTitle.set(c.target.value)}),qc()(),Ci(84,`label`,33),uw(85),Ci(86,`textarea`,34),Xp(`input`,function(c){return i.newText.set(c.target.value)}),qc()(),fD(87,_t,2,1,`p`,35),Ci(88,`button`,36),uw(89),qc()()(),Ci(90,`section`,6)(91,`h2`,2),uw(92),qc(),Ci(93,`label`,13)(94,`span`),uw(95),Ci(96,`output`),uw(97),qc()(),Ci(98,`input`,37),Xp(`input`,function(c){return i.setSize(+c.target.value)}),qc()(),Ci(99,`label`,13)(100,`span`),uw(101),Ci(102,`output`),uw(103),qc()(),Ci(104,`input`,38),Xp(`input`,function(c){return i.overlap.set(+c.target.value)}),qc()(),Ci(105,`p`,16),uw(106),qc(),Ci(107,`ol`,39),yD(108,ft,6,3,`li`,null,H),qc()()()()}if(o&2){let u,p,c=Ew(i.t());Zv(),Gp(`education`,i.education)(`code`,i.code)(`snippets`,i.snippets),Zv(),qp(`aria-label`,c.pipeline),Zv(2),vh(c.pipeline),Zv(2),vD(i.stages),Zv(3),qp(`aria-label`,c.question),Zv(4),vh(c.question),Zv(),Gp(`maxLength`,i.limits.question)(`value`,i.draft()),Zv(2),vh(c.ask),Zv(),qp(`aria-label`,c.suggestions),Zv(),vD(i.questions),Zv(4),Yc(``,c.topK,`: `),Zv(2),vh(i.topK()),Zv(),Gp(`min`,i.limits.minK)(`max`,i.limits.maxK)(`value`,i.topK()),Zv(3),Yc(``,c.minScore,`: `),Zv(2),Yc(``,(i.minScore()*100).toFixed(0),`%`),Zv(),Gp(`value`,i.minScore()),Zv(2),vh(i.mode()===`semantic`?c.minSemanticNote:c.minLexicalNote),Zv(3),vh(c.retrievalMode),Zv(2),Gp(`checked`,i.mode()===`lexical`),Zv(),Yc(` `,c.modeLexical),Zv(2),Gp(`checked`,i.mode()===`semantic`)(`disabled`,!i.embedder()),Zv(),Yc(` `,c.modeSemantic),Zv(),hD(i.embedder()?-1:43),Zv(2),vh(c.results),Zv(),hD(i.mode()===`semantic`&&i.question()&&!i.retrieval()?46:-1),Zv(),hD((u=i.retrieval())?47:48,u),Zv(4),vh(c.answer),Zv(2),vh(c.answerNote),Zv(),hD(i.retrieval()?54:55),Zv(4),vh(c.genTitle),Zv(2),vh(c.genText),Zv(4),hD((p=i.retrieval())?64:65,p),Zv(2),hD(i.prompt()?66:-1),Zv(2),qp(`aria-label`,c.documents),Zv(2),Ih(``,c.documents,` (`,i.docs().length,`/`,i.limits.documents,`)`),Zv(2),vh(c.fictional),Zv(2),vD(i.docs()),Zv(3),vh(c.restore),Zv(3),vh(c.addTitle),Zv(2),vh(c.docTitle),Zv(),Gp(`maxLength`,i.limits.title)(`value`,i.newTitle()),Zv(2),vh(c.docText),Zv(),Gp(`maxLength`,i.limits.chars)(`value`,i.newText()),Zv(),hD(i.addError()?87:-1),Zv(),Gp(`disabled`,i.docs().length>=i.limits.documents),Zv(),vh(c.add),Zv(),qp(`aria-label`,c.chunking),Zv(2),vh(c.chunking),Zv(3),Yc(``,c.chunkSize,`: `),Zv(2),vh(i.chunkSize()),Zv(),Gp(`min`,i.chunkLimits.minSize)(`value`,i.chunkSize()),Zv(3),Yc(``,c.overlap,`: `),Zv(2),vh(i.overlap()),Zv(),Gp(`max`,i.chunkSize()*i.chunkLimits.maxOverlapRatio)(`value`,i.overlap()),Zv(2),Ih(``,c.chunksOf,`: `,i.docChunks().length,` · `,c.overlapLegend),Zv(),qp(`aria-label`,c.chunksOf),Zv(),vD(i.docChunks())}},dependencies:[ue,Ue$1],styles:[`.rg-stages[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin:0;padding:0;list-style:none;counter-reset:s}.rg-stage[_ngcontent-%COMP%]{position:relative;display:grid;gap:2px;padding:10px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius-sm);background:var(--%NS%surface-2);font-size:.84rem;transition:border-color .25s,background-color .25s,transform .25s}.rg-num[_ngcontent-%COMP%]{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--%NS%border-strong);color:var(--%NS%heading);font:700 .75rem var(--%NS%font-mono)}.rg-count[_ngcontent-%COMP%]{font:700 1rem var(--%NS%font-mono);color:var(--%NS%heading)}.rg-unit[_ngcontent-%COMP%]{font:400 .72rem var(--%NS%font-sans,inherit);color:var(--%NS%text-soft)}.rg-done[_ngcontent-%COMP%]{border-color:var(--%NS%success)}.rg-done[_ngcontent-%COMP%]   .rg-num[_ngcontent-%COMP%]{background:var(--%NS%success);color:var(--%NS%surface)}.rg-active[_ngcontent-%COMP%]{border-color:var(--%NS%accent);background:var(--%NS%accent-soft);transform:translateY(-3px)}.rg-active[_ngcontent-%COMP%]   .rg-num[_ngcontent-%COMP%]{background:var(--%NS%accent);color:var(--%NS%on-accent)}.rg-idle[_ngcontent-%COMP%]{opacity:.75}.rg-gap[_ngcontent-%COMP%]{margin-top:20px}.rg-ask[_ngcontent-%COMP%]{align-items:flex-end}.rg-grow[_ngcontent-%COMP%]{flex:1 1 220px}.rg-sug[_ngcontent-%COMP%]{font-size:.8rem}.rg-hits[_ngcontent-%COMP%]{display:grid;gap:10px;margin:0;padding:0;list-style:none}.rg-hit[_ngcontent-%COMP%]{display:grid;gap:6px;padding:10px 12px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius-sm)}.rg-hit-head[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;font-size:.85rem}.rg-score[_ngcontent-%COMP%]{margin-left:auto;color:var(--%NS%heading)}.rg-text[_ngcontent-%COMP%]{margin:0;font-size:.88rem;line-height:1.55}.rg-answer[_ngcontent-%COMP%]{margin:0;padding:10px 14px;border-left:4px solid var(--%NS%accent);background:var(--%NS%surface-2);border-radius:0 var(--%NS%radius-sm) var(--%NS%radius-sm) 0;color:var(--%NS%heading)}.rg-answer[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:0 0 6px}.rg-prompt[_ngcontent-%COMP%]{max-height:320px;white-space:pre-wrap}.rg-docs[_ngcontent-%COMP%]{display:grid;gap:6px;margin:0;padding:0;list-style:none}.rg-docs[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{display:flex;gap:6px}.rg-doc[_ngcontent-%COMP%]{flex:1;justify-content:flex-start;text-align:left}.rg-docs[_ngcontent-%COMP%]   .btn-x[_ngcontent-%COMP%]{min-height:38px;padding:6px 12px}.rg-add[_ngcontent-%COMP%]{display:grid;gap:8px;padding-top:10px;border-top:1px solid var(--%NS%border)}.rg-chunks[_ngcontent-%COMP%]{display:grid;gap:8px;max-height:420px;overflow:auto;margin:0;padding:0;list-style:none;font-size:.85rem;line-height:1.5}.rg-chunks[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{padding:8px 10px;border:1px dashed var(--%NS%border-strong);border-radius:var(--%NS%radius-sm)}.rg-over[_ngcontent-%COMP%]{background:var(--%NS%warning-soft);text-decoration:underline wavy var(--%NS%warning);text-underline-offset:3px}@media(prefers-reduced-motion:reduce){.rg-stage[_ngcontent-%COMP%]{transition:none}.rg-active[_ngcontent-%COMP%]{transform:none}}.rg-mode[_ngcontent-%COMP%]{display:grid;gap:4px;margin:8px 0;padding:0;border:0;font-size:.86rem}.rg-mode[_ngcontent-%COMP%]   legend[_ngcontent-%COMP%]{font-size:.8rem;color:var(--%NS%text-soft)}.rg-models[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:12px;margin:10px 0}.rg-stream[_ngcontent-%COMP%]{white-space:pre-wrap;overflow-wrap:anywhere}.rg-cmp[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:14px}.rg-cmp[_ngcontent-%COMP%]   h4[_ngcontent-%COMP%]{margin:0 0 6px;font-size:.9rem}.rg-verified[_ngcontent-%COMP%]{display:grid;gap:6px;margin:0;padding:0;list-style:none;font-size:.86rem}.rg-verified[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{display:grid;gap:2px;padding:6px 10px;border:1px solid var(--%NS%border);border-left:4px solid var(--%NS%warning);border-radius:var(--%NS%radius-sm)}.rg-verified[_ngcontent-%COMP%]   li.rg-ok[_ngcontent-%COMP%]{border-left-color:var(--%NS%success)}.rg-fallback[_ngcontent-%COMP%]{padding:8px 10px;border-left:4px solid var(--%NS%warning);background:var(--%NS%warning-soft);border-radius:var(--%NS%radius-sm);color:var(--%NS%text)}.rg-criteria[_ngcontent-%COMP%]{margin:8px 0;font-size:.86rem}.rg-criteria[_ngcontent-%COMP%]   summary[_ngcontent-%COMP%]{cursor:pointer;min-height:32px}`]})}}return n})();export{$t as RagLabComponent};