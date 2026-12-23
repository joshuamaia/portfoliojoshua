import { checkGuardrails } from '../guardrails';
/**
 * Registro dos componentes do AI Pipeline Lab. Cada um executa o algoritmo real correspondente dos outros
 * laboratórios (chunking, TF-IDF, BM25, recuperação, tokenizador, máquina de estados do agente, inferência
 * local quando há modelo carregado). Sem modelo, o LLM usa a resposta extrativa ou uma simulação identificada.
 */
import { l } from '../../shared/ai-text';
import { chunkText, CHUNK_LIMITS } from '../chunking';
import { buildBm25, bm25Search } from '../search';
import { cosineDense } from '../linalg';
import { sentences, stripAccents, terms } from '../text';
import { cosine, fitTfIdf, vectorize } from '../vector';
import { SAMPLE_DOCS } from '../../labs/rag-lab/rag.content';
import { buildIndex, retrieve } from '../../labs/rag-lab/rag.engine';
import { createRun, plan, runToEnd } from '../../labs/agent-lab/agent.engine';
import { ComponentDef, PipelineChunk, PipelineState, Retrieved, RunInput, RunOutput } from './pipeline.model';

const tr = (lang: 'pt' | 'en', pt: string, en: string) => (lang === 'pt' ? pt : en);
const str = (v: unknown, max: number) => String(v ?? '').slice(0, max);
const num = (v: unknown, min: number, max: number, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};

const REGISTRY = new Map<string, ComponentDef>();

/** Registra um tipo de componente (novos tipos entram aqui, sem mudar o executor) */
export function registerComponent(def: ComponentDef): void {
  if (REGISTRY.has(def.type)) throw new Error(`componente duplicado: ${def.type}`);
  REGISTRY.set(def.type, def);
}

export const componentDef = (type: string): ComponentDef | undefined => REGISTRY.get(type);
export const componentDefs = (): ComponentDef[] => [...REGISTRY.values()];

const defaultTemplate = {
  pt: 'Use apenas o contexto abaixo. Se a resposta não estiver nele, diga que não sabe.\n\nContexto:\n{{context}}\n\nPergunta: {{query}}',
  en: 'Use only the context below. If the answer is not there, say you do not know.\n\nContext:\n{{context}}\n\nQuestion: {{query}}',
};

export { checkGuardrails } from '../guardrails';

// #region snippet:parser
/** Extrai JSON, pares chave: valor ou listas de um texto, sem eval; limita tamanho e profundidade */
export function parseOutput(text: string, format: string): unknown {
  if (format === 'json') {
    const start = text.search(/[[{]/);
    if (start < 0) throw new Error('no-json');
    const open = text[start];
    const close = open === '{' ? '}' : ']';
    const end = text.lastIndexOf(close);
    if (end <= start) throw new Error('no-json');
    const raw = text.slice(start, end + 1);
    if (raw.length > 20000) throw new Error('too-long');
    const value: unknown = JSON.parse(raw);
    const depth = (v: unknown, d: number): number => (d > 20 ? d : v && typeof v === 'object' ? Math.max(d, ...Object.values(v as object).map((x) => depth(x, d + 1))) : d);
    if (depth(value, 0) > 10) throw new Error('too-deep');
    return value;
  }
  const lines = text.split('\n').map((s) => s.trim()).filter(Boolean);
  if (format === 'key-value') {
    const out: Record<string, string> = {};
    for (const line of lines) {
      const m = /^([^:]{1,40}):\s*(.+)$/.exec(line);
      if (m) out[m[1].trim()] = m[2].trim();
    }
    if (!Object.keys(out).length) throw new Error('no-pairs');
    return out;
  }
  const items = lines.filter((s) => /^([-*•]|\d+[.)])\s+/.test(s)).map((s) => s.replace(/^([-*•]|\d+[.)])\s+/, ''));
  if (!items.length) throw new Error('no-list');
  return items;
}
// #endregion

// #region snippet:validator
/** Validações determinísticas da resposta (não julgam se ela está certa: só verificam regras explícitas) */
export function validateResponse(state: Pick<PipelineState, 'completion' | 'context' | 'parsed'>, maxChars: number, requiredKeys: string[], minGrounding: number) {
  const text = state.completion?.text ?? '';
  const checks: { name: string; ok: boolean; detail: string }[] = [];
  checks.push({ name: 'non-empty', ok: text.trim().length > 0, detail: `${text.trim().length} chars` });
  checks.push({ name: 'max-length', ok: text.length <= maxChars, detail: `${text.length}/${maxChars}` });
  checks.push({ name: 'no-placeholders', ok: !/\{\{\s*\w+\s*\}\}/.test(text), detail: '{{…}}' });
  if (state.context) {
    const ctx = new Set(terms(state.context));
    const own = [...new Set(terms(text))];
    const ratio = own.length ? own.filter((t) => ctx.has(t)).length / own.length : 0;
    checks.push({ name: 'grounding', ok: ratio >= minGrounding, detail: `${Math.round(ratio * 100)}% ≥ ${Math.round(minGrounding * 100)}%` });
  }
  if (requiredKeys.length) {
    const obj = state.parsed && typeof state.parsed === 'object' && !Array.isArray(state.parsed) ? (state.parsed as Record<string, unknown>) : null;
    const missing = requiredKeys.filter((k) => !obj || !(k in obj));
    checks.push({ name: 'required-keys', ok: !missing.length, detail: missing.length ? missing.join(', ') : requiredKeys.join(', ') });
  }
  return { ok: checks.every((c) => c.ok), checks };
}
// #endregion

/** Resposta extrativa: as frases dos trechos mais próximas da pergunta por TF-IDF (algoritmo do RAG Lab) */
export function extractFrom(texts: readonly string[], query: string, max = 2): string {
  const all = texts.flatMap((t) => sentences(t).map((s) => s.text)).filter((s) => /[.!?]$/.test(s));
  if (!all.length) return '';
  const model = fitTfIdf(all.map((s) => terms(s)));
  const q = vectorize(model, terms(query));
  const ranked = all.map((s) => ({ s, score: cosine(q, vectorize(model, terms(s))) })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
  return [...new Set(ranked.slice(0, max).map((x) => x.s))].join(' ');
}

const normalizeKey = (q: string) => stripAccents(q.toLowerCase()).replace(/\s+/g, ' ').trim();

function docsOf(input: RunInput) {
  const lang = input.services.lang;
  return SAMPLE_DOCS.map((d) => ({ id: d.id, title: d.title[lang], text: d.text[lang] }));
}

const DEFS: ComponentDef[] = [
  {
    type: 'user-input',
    name: l('User Input', 'User Input'),
    description: l('Pergunta ou pedido do usuário.', 'The user’s question or request.'),
    category: 'input',
    inputs: [],
    inputMode: 'all',
    outputs: ['query'],
    outcomes: [],
    kind: 'real',
    canFail: false,
    config: [{ key: 'text', label: l('Texto', 'Text'), type: 'textarea', default: 'Qual é o prazo de resposta para um incidente SEV1?', maxLength: 500 }],
    async run({ config, services }) {
      const query = str(config['text'], 500).trim();
      if (!query) throw new Error('empty-input');
      return { patch: { query }, summary: tr(services.lang, `${query.length} caracteres`, `${query.length} characters`) };
    },
  },
  {
    type: 'system-prompt',
    name: l('System Prompt', 'System Prompt'),
    description: l('Instruções de comportamento enviadas ao modelo.', 'Behavior instructions sent to the model.'),
    category: 'input',
    inputs: [],
    inputMode: 'all',
    outputs: ['system'],
    outcomes: [],
    kind: 'real',
    canFail: false,
    config: [{ key: 'text', label: l('Instruções', 'Instructions'), type: 'textarea', default: 'Você é um assistente corporativo objetivo. Responda em português.', maxLength: 1000 }],
    async run({ config, services }) {
      const system = str(config['text'], 1000).trim();
      return { patch: { system }, summary: tr(services.lang, `${system.length} caracteres`, `${system.length} characters`) };
    },
  },
  {
    type: 'document-loader',
    name: l('Document Loader', 'Document Loader'),
    description: l('Carrega documentos de exemplo (fictícios) ou um texto informado.', 'Loads sample (fictional) documents or a provided text.'),
    category: 'data',
    inputs: [],
    inputMode: 'all',
    outputs: ['documents'],
    outcomes: [],
    kind: 'real',
    canFail: false,
    config: [
      { key: 'source', label: l('Origem', 'Source'), type: 'select', default: 'sample', options: [{ value: 'sample', label: l('Base de exemplo (5 documentos)', 'Sample base (5 documents)') }, { value: 'custom', label: l('Texto próprio', 'Own text') }] },
      { key: 'text', label: l('Texto próprio', 'Own text'), type: 'textarea', default: '', maxLength: 20000 },
    ],
    async run(input) {
      const { config, services } = input;
      const documents = config['source'] === 'custom' ? [{ id: 'custom', title: tr(services.lang, 'Documento próprio', 'Own document'), text: str(config['text'], 20000) }] : docsOf(input);
      if (!documents.some((d) => d.text.trim())) throw new Error('empty-input');
      return { patch: { documents }, summary: tr(services.lang, `${documents.length} documento(s), ${documents.reduce((s, d) => s + d.text.length, 0)} caracteres`, `${documents.length} document(s), ${documents.reduce((s, d) => s + d.text.length, 0)} characters`) };
    },
  },
  {
    type: 'text-splitter',
    name: l('Text Splitter', 'Text Splitter'),
    description: l('Divide os documentos em chunks com sobreposição (chunking real).', 'Splits documents into overlapping chunks (real chunking).'),
    category: 'data',
    inputs: ['documents'],
    inputMode: 'all',
    outputs: ['chunks'],
    outcomes: [],
    kind: 'real',
    canFail: false,
    config: [
      { key: 'size', label: l('Tamanho (caracteres)', 'Size (characters)'), type: 'number', default: 300, min: CHUNK_LIMITS.minSize, max: CHUNK_LIMITS.maxSize },
      { key: 'overlap', label: l('Sobreposição', 'Overlap'), type: 'number', default: 50, min: 0, max: 600 },
    ],
    async run({ state, config, services }) {
      const size = num(config['size'], CHUNK_LIMITS.minSize, CHUNK_LIMITS.maxSize, 300);
      const overlap = num(config['overlap'], 0, Math.floor(size * CHUNK_LIMITS.maxOverlapRatio), 50);
      const chunks: PipelineChunk[] = (state.documents ?? []).flatMap((d) => chunkText(d.text, size, overlap).map((c, i) => ({ id: `${d.id}#${i + 1}`, docTitle: d.title, text: c.text, terms: terms(c.text) })));
      return { patch: { chunks }, summary: tr(services.lang, `${chunks.length} chunks de até ${size} caracteres`, `${chunks.length} chunks of up to ${size} characters`) };
    },
  },
  {
    type: 'tokenizer',
    name: l('Tokenizer', 'Tokenizer'),
    description: l('Conta os tokens com o tokenizador BPE cl100k_base (real).', 'Counts tokens with the cl100k_base BPE tokenizer (real).'),
    category: 'data',
    inputs: ['prompt', 'context', 'chunks', 'query'],
    inputMode: 'any',
    outputs: ['tokens'],
    passThrough: true,
    outcomes: [],
    kind: 'real',
    canFail: false,
    config: [],
    async run({ state, services }) {
      const text = state.prompt ?? state.context ?? (state.chunks ? state.chunks.map((c) => c.text).join('\n') : state.query) ?? '';
      const [tokens] = await services.countTokens([text.slice(0, 20000)]);
      return { patch: { tokens }, summary: tr(services.lang, `${tokens} tokens (cl100k_base)`, `${tokens} tokens (cl100k_base)`) };
    },
  },
  {
    type: 'embedding-generator',
    name: l('Embedding Generator', 'Embedding Generator'),
    description: l('Vetoriza os chunks: TF-IDF (lexical) ou embeddings semânticos, se houver modelo carregado.', 'Vectorizes chunks: TF-IDF (lexical) or semantic embeddings when a model is loaded.'),
    category: 'retrieval',
    inputs: ['chunks'],
    inputMode: 'all',
    outputs: ['vectors'],
    outcomes: [],
    kind: 'real',
    canFail: true,
    config: [{ key: 'mode', label: l('Representação', 'Representation'), type: 'select', default: 'lexical', options: [{ value: 'lexical', label: l('Lexical (TF-IDF)', 'Lexical (TF-IDF)') }, { value: 'semantic', label: l('Semântica (modelo local)', 'Semantic (local model)') }] }],
    async run({ state, config, services }) {
      const chunks = state.chunks ?? [];
      if (config['mode'] === 'semantic' && services.embedder) {
        const dense = await services.embedder.embed(chunks.map((c) => c.text.slice(0, 2000)));
        return { patch: { vectors: { kind: 'semantic', count: dense.length, dims: dense[0]?.length ?? 0, dense, embedderId: services.embedder.modelId } }, summary: `${dense.length} × ${dense[0]?.length ?? 0} (${services.embedder.modelId})` };
      }
      const model = fitTfIdf(chunks.map((c) => c.terms));
      const sparse = chunks.map((c) => vectorize(model, c.terms));
      const notes = config['mode'] === 'semantic' ? [tr(services.lang, 'Sem modelo de embeddings carregado: usado TF-IDF.', 'No embedding model loaded: TF-IDF used.')] : [];
      return { patch: { vectors: { kind: 'lexical', count: sparse.length, dims: model.idf.size, sparse, model }, notes: [...state.notes, ...notes] }, summary: tr(services.lang, `${sparse.length} vetores TF-IDF, vocabulário de ${model.idf.size} termos`, `${sparse.length} TF-IDF vectors, ${model.idf.size}-term vocabulary`) };
    },
  },
  {
    type: 'vector-store',
    name: l('Vector Store', 'Vector Store'),
    description: l('Guarda chunks e vetores num índice em memória deste navegador.', 'Keeps chunks and vectors in an in-memory index in this browser.'),
    category: 'retrieval',
    inputs: ['vectors', 'chunks'],
    inputMode: 'all',
    outputs: ['store'],
    outcomes: [],
    kind: 'real',
    canFail: false,
    config: [],
    async run({ state, services }) {
      const v = state.vectors!;
      const store = { kind: v.kind, chunks: state.chunks ?? [], sparse: v.sparse, dense: v.dense, model: v.model, embedderId: v.embedderId };
      return { patch: { store }, summary: tr(services.lang, `${store.chunks.length} entradas indexadas (${v.kind === 'lexical' ? 'lexical' : 'semântico'})`, `${store.chunks.length} entries indexed (${v.kind})`) };
    },
  },
  {
    type: 'retriever',
    name: l('Retriever', 'Retriever'),
    description: l('Recupera os chunks mais parecidos com a pergunta (cosseno). Sem Vector Store, indexa a base de exemplo.', 'Retrieves the chunks closest to the question (cosine). Without a Vector Store it indexes the sample base.'),
    category: 'retrieval',
    inputs: ['query'],
    inputMode: 'all',
    outputs: ['retrieved'],
    uses: ['store'],
    outcomes: [],
    kind: 'real',
    canFail: true,
    config: [{ key: 'topK', label: l('Top-K', 'Top-K'), type: 'number', default: 3, min: 1, max: 8 }],
    async run(input) {
      const { state, config, services } = input;
      const k = num(config['topK'], 1, 8, 3);
      const query = state.query ?? '';
      let retrieved: Retrieved[];
      if (state.store) {
        const s = state.store;
        let scores: number[];
        if (s.kind === 'semantic' && s.dense && services.embedder && services.embedder.modelId === s.embedderId) {
          const [qv] = await services.embedder.embed([query]);
          scores = s.dense.map((v) => cosineDense(v, qv));
        } else {
          const q = vectorize(s.model!, terms(query));
          scores = (s.sparse ?? []).map((v) => cosine(v, q));
        }
        retrieved = s.chunks
          .map((c, i) => ({ chunkId: c.id, docTitle: c.docTitle, text: c.text, score: scores[i] ?? 0 }))
          .filter((r) => r.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, k);
      } else {
        const index = buildIndex(docsOf(input), 320, 60);
        retrieved = retrieve(index, query, k).hits.map((h) => ({ chunkId: h.chunk.id, docTitle: h.chunk.docTitle, text: h.chunk.text, score: h.score }));
      }
      return { patch: { retrieved }, summary: tr(services.lang, `${retrieved.length} trecho(s); melhor cosseno ${retrieved[0]?.score.toFixed(3) ?? '—'}${state.store ? '' : ' (base de exemplo)'}`, `${retrieved.length} passage(s); best cosine ${retrieved[0]?.score.toFixed(3) ?? '—'}${state.store ? '' : ' (sample base)'}`) };
    },
  },
  {
    type: 'reranker',
    name: l('Reranker', 'Reranker'),
    description: l('Reordena os trechos recuperados por BM25 em relação à pergunta.', 'Reorders the retrieved passages by BM25 against the question.'),
    category: 'retrieval',
    inputs: ['retrieved', 'query'],
    inputMode: 'all',
    outputs: ['retrieved'],
    outcomes: [],
    kind: 'real',
    canFail: false,
    config: [{ key: 'keep', label: l('Manter', 'Keep'), type: 'number', default: 2, min: 1, max: 8 }],
    async run({ state, config, services }) {
      const list = state.retrieved ?? [];
      const keep = num(config['keep'], 1, 8, 2);
      const run = bm25Search(buildBm25(list.map((r) => terms(r.text))), terms(state.query ?? ''), list.length);
      const ranked = run.hits.map((h) => ({ ...list[h.index], score: +h.score.toFixed(3) }));
      const rest = list.filter((_, i) => !run.hits.some((h) => h.index === i));
      const retrieved = [...ranked, ...rest].slice(0, keep);
      return { patch: { retrieved }, summary: tr(services.lang, `BM25: ${retrieved.map((r) => r.chunkId).join(', ') || '—'}`, `BM25: ${retrieved.map((r) => r.chunkId).join(', ') || '—'}`) };
    },
  },
  {
    type: 'context-builder',
    name: l('Context Builder', 'Context Builder'),
    description: l('Monta o contexto numerado com as fontes, dentro de um limite de caracteres.', 'Builds the numbered context with sources, within a character limit.'),
    category: 'generation',
    inputs: ['retrieved'],
    inputMode: 'all',
    outputs: ['context'],
    outcomes: [],
    kind: 'real',
    canFail: false,
    config: [{ key: 'maxChars', label: l('Máximo de caracteres', 'Max characters'), type: 'number', default: 1500, min: 200, max: 8000 }],
    async run({ state, config, services }) {
      const max = num(config['maxChars'], 200, 8000, 1500);
      let context = '';
      let used = 0;
      for (const [i, r] of (state.retrieved ?? []).entries()) {
        const part = `[${i + 1}] (${r.docTitle}, ${r.chunkId})\n${r.text}\n\n`;
        if (context.length + part.length > max) break;
        context += part;
        used++;
      }
      return { patch: { context: context.trim() }, summary: tr(services.lang, `${used} trecho(s), ${context.trim().length} caracteres`, `${used} passage(s), ${context.trim().length} characters`) };
    },
  },
  {
    type: 'prompt-template',
    name: l('Prompt Template', 'Prompt Template'),
    description: l('Preenche {{query}}, {{context}} e {{system}} num modelo de prompt (substituição de texto, sem código).', 'Fills {{query}}, {{context}} and {{system}} into a prompt template (text substitution, no code).'),
    category: 'generation',
    inputs: ['query', 'context', 'system'],
    inputMode: 'any',
    outputs: ['prompt'],
    outcomes: [],
    kind: 'real',
    canFail: false,
    config: [{ key: 'template', label: l('Template', 'Template'), type: 'textarea', default: '', maxLength: 2000 }],
    async run({ state, config, services }) {
      const template = str(config['template'], 2000).trim() || defaultTemplate[services.lang];
      const values: Record<string, string> = { query: state.query ?? '', context: state.context ?? '', system: state.system ?? '' };
      const prompt = template.replace(/\{\{\s*(query|context|system)\s*\}\}/g, (_, k: string) => values[k]);
      return { patch: { prompt }, summary: tr(services.lang, `${prompt.length} caracteres`, `${prompt.length} characters`) };
    },
  },
  {
    type: 'llm',
    name: l('LLM', 'LLM'),
    description: l('Gera a resposta com o modelo local carregado; sem modelo, usa a resposta extrativa ou uma simulação identificada.', 'Generates the answer with the loaded local model; without one it uses the extractive answer or a labeled simulation.'),
    category: 'generation',
    inputs: ['prompt', 'query'],
    inputMode: 'any',
    outputs: ['completion'],
    uses: ['context', 'system', 'retrieved'],
    outcomes: [],
    kind: 'model',
    canFail: true,
    config: [
      { key: 'mode', label: l('Modo', 'Mode'), type: 'select', default: 'local', options: [{ value: 'local', label: l('Modelo local (se carregado)', 'Local model (if loaded)') }, { value: 'educational', label: l('Educacional (sem modelo)', 'Educational (no model)') }] },
      { key: 'maxTokens', label: l('Máx. tokens', 'Max tokens'), type: 'number', default: 160, min: 16, max: 512 },
      { key: 'temperature', label: l('Temperatura', 'Temperature'), type: 'number', default: 0, min: 0, max: 2 },
    ],
    async run({ state, config, services }) {
      const userText = state.prompt ?? (state.context ? `${state.context}\n\n${state.query ?? ''}` : (state.query ?? ''));
      if (config['mode'] !== 'educational' && services.llm) {
        const messages = [...(state.system ? [{ role: 'system' as const, content: state.system }] : []), { role: 'user' as const, content: userText.slice(0, 12000) }];
        const temperature = Math.min(2, Math.max(0, Number(config['temperature']) || 0));
        const result = await services.llm.generate(messages, { temperature, topP: 0.9, maxNewTokens: num(config['maxTokens'], 16, 512, 160) });
        return { patch: { completion: { text: result.text.trim(), source: 'local-model' } }, summary: tr(services.lang, `inferência real (${services.llm.modelId})`, `real inference (${services.llm.modelId})`) };
      }
      const texts = (state.retrieved ?? []).map((r) => r.text);
      const extract = texts.length ? extractFrom(texts, state.query ?? userText) : '';
      if (extract) return { patch: { completion: { text: extract, source: 'extractive' } }, summary: tr(services.lang, 'resposta extrativa (sem LLM)', 'extractive answer (no LLM)') };
      // Simulação identificada; respeita o formato pedido (lista) para o restante do pipeline poder ser demonstrado
      const wantsList = /(^|\n)\s*-\s|\blista\b|\bt[oó]picos\b|\blist\b|bullet/i.test(userText);
      const text = wantsList
        ? tr(services.lang, '- [simulado] item 1 (nenhum modelo foi executado)\n- [simulado] item 2\n- [simulado] item 3', '- [simulated] item 1 (no model was run)\n- [simulated] item 2\n- [simulated] item 3')
        : tr(services.lang, `[Simulação educacional — nenhum modelo foi executado] Recebi ${userText.length} caracteres de prompt.`, `[Educational simulation — no model was run] I received a ${userText.length}-character prompt.`);
      return { patch: { completion: { text, source: 'simulated' } }, summary: tr(services.lang, 'simulação (sem modelo e sem contexto)', 'simulation (no model and no context)') };
    },
  },
  {
    type: 'ai-agent',
    name: l('AI Agent', 'AI Agent'),
    description: l('Planeja por regras (máquina de estados do AI Agent Lab) quais ferramentas usar.', 'Plans with rules (the AI Agent Lab state machine) which tools to use.'),
    category: 'agents',
    inputs: ['query'],
    inputMode: 'all',
    outputs: ['plan'],
    outcomes: [],
    kind: 'real',
    canFail: false,
    config: [],
    async run({ state, services }) {
      const scenario = plan(state.query ?? '');
      if (!scenario) throw new Error('no-plan');
      const planned = scenario.steps.map((s) => ({ tool: s.tool, input: s.purpose[services.lang] }));
      return { patch: { plan: planned }, summary: tr(services.lang, `plano “${scenario.name.pt}”: ${planned.length} passos`, `plan “${scenario.name.en}”: ${planned.length} steps`) };
    },
  },
  {
    type: 'tool-executor',
    name: l('Tool Executor', 'Tool Executor'),
    description: l('Executa as ferramentas locais do plano (busca, calculadora, documento, dados fictícios).', 'Runs the plan’s local tools (search, calculator, document, fictional data).'),
    category: 'agents',
    inputs: ['plan'],
    inputMode: 'all',
    outputs: ['observations', 'completion'],
    outcomes: [],
    kind: 'real',
    canFail: true,
    config: [],
    async run({ state, services }) {
      let seed = 7;
      const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
      const run = runToEnd(createRun(state.query ?? '', services.lang), { failureRate: 0, retries: 1, maxIterations: 20, unavailable: null }, random);
      if (run.state !== 'done') throw new Error('tools-failed');
      const observations = run.log.filter((e) => e.kind === 'ok' && e.state === 'observe').map((e) => e.text[services.lang]);
      return { patch: { observations, completion: { text: run.conclusion ?? '', source: 'tools' } }, summary: tr(services.lang, `${run.metrics.toolCalls} chamada(s) de ferramenta`, `${run.metrics.toolCalls} tool call(s)`) };
    },
  },
  {
    type: 'output-parser',
    name: l('Output Parser', 'Output Parser'),
    description: l('Converte a resposta em dados estruturados (JSON, chave: valor ou lista).', 'Turns the answer into structured data (JSON, key: value or list).'),
    category: 'quality',
    inputs: ['completion'],
    inputMode: 'all',
    outputs: ['parsed'],
    outcomes: [],
    kind: 'real',
    canFail: false,
    config: [{ key: 'format', label: l('Formato', 'Format'), type: 'select', default: 'key-value', options: [{ value: 'json', label: l('JSON', 'JSON') }, { value: 'key-value', label: l('Chave: valor', 'Key: value') }, { value: 'list', label: l('Lista', 'List') }] }],
    async run({ state, config, services }) {
      const parsed = parseOutput(state.completion?.text ?? '', String(config['format']));
      const size = Array.isArray(parsed) ? parsed.length : parsed && typeof parsed === 'object' ? Object.keys(parsed).length : 1;
      return { patch: { parsed }, summary: tr(services.lang, `${size} item(ns) extraído(s)`, `${size} item(s) extracted`) };
    },
  },
  {
    type: 'guardrails',
    name: l('Guardrails', 'Guardrails'),
    description: l('Regras determinísticas: bloqueia prompt injection e mascara dados pessoais.', 'Deterministic rules: blocks prompt injection and masks personal data.'),
    category: 'quality',
    inputs: ['query', 'prompt'],
    inputMode: 'any',
    outputs: [],
    passThrough: true,
    outcomes: ['pass', 'blocked'],
    kind: 'real',
    canFail: false,
    config: [{ key: 'maxChars', label: l('Máximo de caracteres', 'Max characters'), type: 'number', default: 500, min: 50, max: 12000 }],
    async run({ state, config, services }) {
      const field = state.prompt !== undefined ? 'prompt' : 'query';
      const { blocked, masked, pii } = checkGuardrails(state[field] ?? '', num(config['maxChars'], 50, 12000, 500));
      if (blocked.length) {
        const text = tr(services.lang, `Pedido recusado pelos guardrails (${blocked.join(', ')}).`, `Request refused by the guardrails (${blocked.join(', ')}).`);
        return { patch: { completion: { text, source: 'refusal' } }, outcome: 'blocked', summary: blocked.join(', ') };
      }
      return { patch: { [field]: masked }, outcome: 'pass', summary: pii.length ? tr(services.lang, `mascarado: ${pii.join(', ')}`, `masked: ${pii.join(', ')}`) : tr(services.lang, 'nenhuma regra violada', 'no rule violated') };
    },
  },
  {
    type: 'response-validator',
    name: l('Response Validator', 'Response Validator'),
    description: l('Verificações determinísticas: vazio, tamanho, placeholders, aderência ao contexto, chaves.', 'Deterministic checks: empty, length, placeholders, grounding in the context, keys.'),
    category: 'quality',
    inputs: ['completion'],
    inputMode: 'all',
    outputs: ['validation'],
    outcomes: ['pass', 'fail'],
    kind: 'real',
    canFail: false,
    config: [
      { key: 'maxChars', label: l('Máximo de caracteres', 'Max characters'), type: 'number', default: 1200, min: 20, max: 8000 },
      { key: 'grounding', label: l('Aderência mínima ao contexto (%)', 'Minimum grounding (%)'), type: 'number', default: 50, min: 0, max: 100 },
      { key: 'keys', label: l('Chaves obrigatórias (vírgulas)', 'Required keys (commas)'), type: 'text', default: '', maxLength: 200 },
    ],
    async run({ state, config, services }) {
      const keys = str(config['keys'], 200).split(',').map((k) => k.trim()).filter(Boolean);
      const validation = validateResponse(state, num(config['maxChars'], 20, 8000, 1200), keys, num(config['grounding'], 0, 100, 50) / 100);
      return { patch: { validation }, outcome: validation.ok ? 'pass' : 'fail', summary: validation.checks.map((c) => `${c.ok ? '✓' : '✗'} ${c.name}`).join(' · ') || tr(services.lang, 'sem verificações', 'no checks') };
    },
  },
  {
    type: 'cache',
    name: l('Cache', 'Cache'),
    description: l('Procura a pergunta normalizada no cache local (hit encerra cedo; miss segue e grava no fim).', 'Looks up the normalized question in the local cache (hit ends early; miss continues and stores at the end).'),
    category: 'operations',
    inputs: ['query'],
    inputMode: 'all',
    outputs: [],
    uses: ['system', 'prompt', 'context'],
    passThrough: true,
    outcomes: ['hit', 'miss'],
    kind: 'real',
    canFail: false,
    config: [],
    async run({ state, services }) {
      const key = normalizeKey(state.query ?? '');
      const hit = services.cache.get(key);
      if (hit !== undefined) return { patch: { completion: { text: hit, source: 'cache' }, cacheKey: undefined }, outcome: 'hit', summary: tr(services.lang, `hit: “${key.slice(0, 40)}”`, `hit: “${key.slice(0, 40)}”`) };
      return { patch: { cacheKey: key }, outcome: 'miss', summary: tr(services.lang, 'miss: resultado será gravado ao final', 'miss: the result will be stored at the end') };
    },
  },
  {
    type: 'observability',
    name: l('Observability', 'Observability'),
    description: l('Coleta métricas reais da execução até aqui: tempo por etapa, falhas, retentativas e tokens.', 'Collects real metrics of the run so far: time per step, failures, retries and tokens.'),
    category: 'operations',
    inputs: [],
    inputMode: 'any',
    outputs: ['metrics'],
    passThrough: true,
    outcomes: [],
    kind: 'real',
    canFail: false,
    config: [],
    async run({ state, records, services }) {
      const done = records.filter((r) => r.status !== 'skipped');
      const slowest = [...done].sort((a, b) => b.ms - a.ms)[0];
      const metrics = {
        steps: done.length,
        totalMs: +done.reduce((s, r) => s + r.ms, 0).toFixed(1),
        slowest: slowest ? `${slowest.type} (${slowest.ms.toFixed(1)} ms)` : '—',
        tokens: state.tokens,
        failures: records.filter((r) => r.status === 'failed').length,
        retries: records.reduce((s, r) => s + Math.max(0, r.attempts - 1), 0),
      };
      return { patch: { metrics }, summary: tr(services.lang, `${metrics.steps} etapas em ${metrics.totalMs} ms`, `${metrics.steps} steps in ${metrics.totalMs} ms`) };
    },
  },
  {
    type: 'final-output',
    name: l('Final Output', 'Final Output'),
    description: l('Entrega o melhor resultado disponível (resposta, dados estruturados ou trechos).', 'Delivers the best available result (answer, structured data or passages).'),
    category: 'output',
    inputs: [],
    inputMode: 'any',
    outputs: ['output'],
    outcomes: [],
    kind: 'real',
    canFail: false,
    config: [],
    async run({ state, services, viaFallback }) {
      let output = state.completion?.text
        ?? (state.parsed !== undefined ? JSON.stringify(state.parsed, null, 2) : undefined)
        ?? (state.retrieved?.length ? state.retrieved.map((r, i) => `[${i + 1}] ${r.docTitle}: ${r.text.slice(0, 160)}…`).join('\n') : undefined)
        ?? state.context
        ?? '';
      if (viaFallback) {
        const fallback = state.retrieved?.length ? extractFrom(state.retrieved.map((r) => r.text), state.query ?? '') : '';
        output = tr(services.lang, `[Fallback] ${fallback || 'Não foi possível gerar a resposta; tente novamente mais tarde.'}`, `[Fallback] ${fallback || 'The answer could not be generated; please try again later.'}`);
      }
      return { patch: { output }, summary: tr(services.lang, `${output.length} caracteres`, `${output.length} characters`) };
    },
  },
];

DEFS.forEach(registerComponent);

export type RunFn = (input: RunInput) => Promise<RunOutput>;
