import { AiCategory, AiLabId, AiLabInfo } from './ai-lab.model';

/** Ordem das categorias no hub */
export const AI_CATEGORIES: readonly AiCategory[] = ['fundamentals', 'generative', 'ml', 'engineering'];

/**
 * Registro central dos laboratórios do AI Playground, na ordem do hub dentro de cada categoria.
 * Um novo laboratório entra aqui, em AI_LAB_LOADERS (ai.routes.ts) e no AiIconComponent;
 * prerender, sitemap, llms.txt, hub e títulos derivam deste array.
 */
export const AI_LABS: readonly AiLabInfo[] = [
  {
    id: 'tokenization',
    category: 'fundamentals',
    name: { pt: 'Tokenization Lab', en: 'Tokenization Lab' },
    description: {
      pt: 'Tokenização BPE real com quatro vocabulários (cl100k_base, o200k_base, p50k_base, r50k_base) e os tokenizadores dos modelos locais: tokens, IDs, bytes e comparação entre vocabulários e idiomas.',
      en: 'Real BPE tokenization with four vocabularies (cl100k_base, o200k_base, p50k_base, r50k_base) and the local models’ tokenizers: tokens, IDs, bytes and comparisons across vocabularies and languages.',
    },
    complexity: 'basic',
    concepts: ['BPE', { pt: 'Vocabulário', en: 'Vocabulary' }, 'UTF-8', 'o200k_base', 'Web Worker'],
    badges: ['local', 'real', 'zero-cost'],
    real: { pt: 'Tokenizadores BPE reais, com vocabulários locais', en: 'Real BPE tokenizers with local vocabularies' },
  },
  {
    id: 'attention',
    category: 'fundamentals',
    name: { pt: 'Attention & Transformer Lab', en: 'Attention & Transformer Lab' },
    description: {
      pt: 'Do texto à saída da atenção: tokens, embeddings, Q, K e V, QKᵀ/√dₖ, softmax e o resultado ponderado, com máscara causal, multi-head e positional encoding, passo a passo.',
      en: 'From text to attention output: tokens, embeddings, Q, K and V, QKᵀ/√dₖ, softmax and the weighted result, with a causal mask, multi-head and positional encoding, step by step.',
    },
    complexity: 'advanced',
    concepts: ['Self-Attention', 'Q · K · V', 'Softmax', { pt: 'Máscara causal', en: 'Causal mask' }, 'Multi-Head', 'Positional Encoding'],
    badges: ['local', 'real', 'simulation', 'zero-cost'],
    real: { pt: 'softmax(QKᵀ/√dₖ)·V e todas as matrizes calculados de verdade', en: 'softmax(QKᵀ/√dₖ)·V and every matrix actually computed' },
    simulated: { pt: 'Pesos e embeddings educacionais (não vêm de um Transformer treinado)', en: 'Educational weights and embeddings (not from a trained Transformer)' },
  },
  {
    id: 'context-window',
    category: 'fundamentals',
    name: { pt: 'Context Window Lab', en: 'Context Window Lab' },
    description: {
      pt: 'Ocupação da janela de contexto com contagem real de tokens, capacidades de 256 a 1 milhão de tokens, reserva para a resposta, estouro, estratégias de truncamento e compactação extrativa ou generativa.',
      en: 'Context window occupancy with real token counts, capacities from 256 to 1 million tokens, an answer reserve, overflow, truncation strategies and extractive or generative compaction.',
    },
    complexity: 'intermediate',
    concepts: [{ pt: 'Janela de contexto', en: 'Context window' }, { pt: 'Orçamento de tokens', en: 'Token budget' }, { pt: 'Truncamento', en: 'Truncation' }, { pt: 'Compactação', en: 'Compaction' }],
    badges: ['local', 'real', 'simulation', 'inference-optional', 'zero-cost'],
    real: { pt: 'Contagem de tokens e estratégias de corte reais', en: 'Real token counting and truncation strategies' },
    simulated: { pt: 'Históricos longos são sintéticos; o resumo padrão é extrativo', en: 'Long histories are synthetic; the default summary is extractive' },
  },
  {
    id: 'local-llm',
    category: 'generative',
    name: { pt: 'Local LLM Lab', en: 'Local LLM Lab' },
    description: {
      pt: 'Um modelo de linguagem real rodando no seu navegador (WebGPU ou WebAssembly), com streaming, métricas de latência e tokens por segundo, e um modo demonstrativo identificado para quem não quer baixar.',
      en: 'A real language model running in your browser (WebGPU or WebAssembly), with streaming, latency and tokens-per-second metrics, and a clearly labeled demo mode for those who do not want to download.',
    },
    complexity: 'advanced',
    concepts: ['LLM', 'WebGPU', { pt: 'Quantização', en: 'Quantization' }, 'Streaming', 'TTFT', 'tokens/s'],
    badges: ['local', 'inference', 'simulation', 'zero-cost'],
    real: { pt: 'Inferência real com modelos abertos (Transformers.js + ONNX Runtime)', en: 'Real inference with open models (Transformers.js + ONNX Runtime)' },
    simulated: { pt: 'Modo demonstrativo: respostas simuladas, sempre identificadas', en: 'Demo mode: simulated answers, always labeled' },
  },
  {
    id: 'sampling',
    category: 'generative',
    name: { pt: 'Temperature & Sampling Lab', en: 'Temperature & Sampling Lab' },
    description: {
      pt: 'Softmax estável com temperatura, Top-K e Top-P sobre logits editáveis, distribuições prontas, amostragem com semente, frequência observada × teórica e comparação simultânea de configurações.',
      en: 'Stable temperature softmax, Top-K and Top-P over editable logits, ready-made distributions, seeded sampling, observed vs theoretical frequency and side-by-side configuration comparison.',
    },
    complexity: 'intermediate',
    concepts: ['Softmax', { pt: 'Temperatura', en: 'Temperature' }, 'Top-K', 'Top-P', { pt: 'Entropia', en: 'Entropy' }],
    badges: ['local', 'real', 'simulation', 'zero-cost'],
    real: { pt: 'Softmax, filtros, renormalização e amostragem reais', en: 'Real softmax, filters, renormalization and sampling' },
    simulated: { pt: 'Logits educacionais (editáveis; não vêm de um modelo)', en: 'Educational logits (editable; not produced by a model)' },
  },
  {
    id: 'prompt',
    category: 'generative',
    name: { pt: 'Prompt Engineering Lab', en: 'Prompt Engineering Lab' },
    description: {
      pt: 'Editor estruturado (papel, objetivo, contexto, instruções, restrições, exemplos e formato), análise por regras transparentes, contagem real de tokens, versões, 12 templates, técnicas e prompt injection.',
      en: 'A structured editor (role, objective, context, instructions, constraints, examples and format), transparent rule-based analysis, real token counts, versions, 12 templates, techniques and prompt injection.',
    },
    complexity: 'intermediate',
    concepts: ['Few-Shot', 'Structured Output', 'Prompt Chaining', 'Grounding', 'Prompt Injection'],
    badges: ['local', 'real', 'inference-optional', 'zero-cost'],
    real: { pt: 'Contagem de tokens e análise estrutural determinística', en: 'Token counting and deterministic structural analysis' },
    simulated: { pt: 'As pontuações são heurísticas, não avaliações de um modelo', en: 'Scores are heuristics, not assessments by a model' },
  },
  {
    id: 'embeddings',
    category: 'ml',
    name: { pt: 'Embedding & Similarity Lab', en: 'Embedding & Similarity Lab' },
    description: {
      pt: 'Vetores TF-IDF (lexicais) e, opcionalmente, embeddings semânticos de um modelo local: similaridade de cosseno, matriz, comparação lexical × semântico e projeção 2D por PCA de cada espaço.',
      en: 'TF-IDF (lexical) vectors and, optionally, semantic embeddings from a local model: cosine similarity, a matrix, lexical vs semantic comparison and a 2D PCA projection of each space.',
    },
    complexity: 'intermediate',
    concepts: ['TF-IDF', 'Embeddings', { pt: 'Similaridade de cosseno', en: 'Cosine similarity' }, 'PCA', { pt: 'Espaço vetorial', en: 'Vector space' }],
    badges: ['local', 'real', 'inference-optional', 'zero-cost'],
    real: { pt: 'TF-IDF, cosseno, PCA e embeddings neurais reais (opcionais)', en: 'TF-IDF, cosine, PCA and real neural embeddings (optional)' },
    simulated: { pt: 'Sem modelo, a representação é só lexical', en: 'Without a model, the representation is lexical only' },
  },
  {
    id: 'vector-search',
    category: 'ml',
    name: { pt: 'Vector Search Lab', en: 'Vector Search Lab' },
    description: {
      pt: 'Indexação e busca: cosseno, euclidiana, Manhattan e produto escalar; busca textual (BM25), vetorial exata, híbrida (RRF) e aproximada (LSH) com Recall@K, tempo e comparações, filtros e crescimento da base.',
      en: 'Indexing and search: cosine, Euclidean, Manhattan and dot product; text (BM25), exact vector, hybrid (RRF) and approximate (LSH) search with Recall@K, time and comparisons, filters and base growth.',
    },
    complexity: 'advanced',
    concepts: ['k-NN', 'ANN · LSH', 'BM25', 'Hybrid Search', 'Recall@K', { pt: 'Filtros', en: 'Filters' }],
    badges: ['local', 'real', 'inference-optional', 'zero-cost'],
    real: { pt: 'Distâncias, índices, rankings e métricas reais', en: 'Real distances, indexes, rankings and metrics' },
    simulated: { pt: 'Vetores sintéticos para testar escala (identificados)', en: 'Synthetic vectors to test scale (labeled)' },
  },
  {
    id: 'neural-network',
    category: 'ml',
    name: { pt: 'Neural Network Lab', en: 'Neural Network Lab' },
    description: {
      pt: 'Monte e treine de verdade uma rede neural no navegador: camadas, ativações, otimizadores, backpropagation, curvas de perda e acurácia, fronteira de decisão, treino × validação.',
      en: 'Build and actually train a neural network in the browser: layers, activations, optimizers, backpropagation, loss and accuracy curves, decision boundary, training vs validation.',
    },
    complexity: 'advanced',
    concepts: ['MLP', 'Backpropagation', 'Gradient Descent', 'Adam', 'Overfitting'],
    badges: ['local', 'real', 'training', 'zero-cost'],
    real: { pt: 'Forward, backpropagation e treino reais (TypeScript, sem bibliotecas)', en: 'Real forward pass, backpropagation and training (TypeScript, no libraries)' },
  },
  {
    id: 'rag',
    category: 'engineering',
    name: { pt: 'RAG Lab', en: 'RAG Lab' },
    description: {
      pt: 'Pipeline completo de Retrieval-Augmented Generation: chunking, índice, recuperação lexical ou semântica, contexto montado, resposta extrativa ou generativa local, grounding e verificação das fontes.',
      en: 'A full Retrieval-Augmented Generation pipeline: chunking, index, lexical or semantic retrieval, the assembled context, an extractive or local generative answer, grounding and source verification.',
    },
    complexity: 'advanced',
    concepts: ['Chunking', { pt: 'Índice invertido', en: 'Inverted index' }, 'Top-K', 'Grounding', { pt: 'Fontes', en: 'Sources' }],
    badges: ['local', 'real', 'inference-optional', 'zero-cost'],
    real: { pt: 'Chunking, vetorização, indexação, recuperação e verificação reais', en: 'Real chunking, vectorization, indexing, retrieval and verification' },
    simulated: { pt: 'Sem modelo, a resposta é extrativa; documentos fictícios', en: 'Without a model, the answer is extractive; fictional documents' },
  },
  {
    id: 'agent',
    category: 'engineering',
    name: { pt: 'AI Agent Lab', en: 'AI Agent Lab' },
    description: {
      pt: 'Ciclo de agente por máquina de estados: planejamento por regras ou pelo modelo local (validado), objetivos personalizados, ferramentas, condições de conclusão, falhas e retentativas.',
      en: 'An agent loop as a state machine: rule-based or local-model planning (validated), custom goals, tools, completion conditions, failures and retries.',
    },
    complexity: 'advanced',
    concepts: [{ pt: 'Máquina de estados', en: 'State machine' }, { pt: 'Ferramentas', en: 'Tools' }, { pt: 'Retentativas', en: 'Retries' }, 'ReAct'],
    badges: ['local', 'real', 'simulation', 'inference-optional', 'zero-cost'],
    real: { pt: 'Máquina de estados e ferramentas locais executadas de verdade', en: 'State machine and local tools actually executed' },
    simulated: { pt: 'Falhas simuladas e dados fictícios; planejamento por regras por padrão', en: 'Simulated failures and fictional data; rule-based planning by default' },
  },
  {
    id: 'pipeline',
    category: 'engineering',
    name: { pt: 'AI Pipeline Lab', en: 'AI Pipeline Lab' },
    description: {
      pt: 'Construtor visual de arquiteturas de IA: 20 componentes, conexões validadas por tipo, cache, guardrails, fallback, execução passo a passo com logs e métricas, importação e exportação em JSON.',
      en: 'A visual builder for AI architectures: 20 components, type-checked connections, cache, guardrails, fallback, step-by-step runs with logs and metrics, JSON import and export.',
    },
    complexity: 'advanced',
    concepts: ['RAG', 'Guardrails', 'Cache', 'Fallback', 'Observability', 'DAG'],
    badges: ['local', 'real', 'simulation', 'inference-optional', 'zero-cost'],
    real: { pt: 'Os componentes executam os algoritmos reais dos outros laboratórios', en: 'Components run the real algorithms from the other labs' },
    simulated: { pt: 'Falhas simuladas; sem modelo, o LLM usa resposta extrativa identificada', en: 'Simulated failures; without a model the LLM uses a labeled extractive answer' },
  },
];

export function aiLabInfo(id: AiLabId): AiLabInfo {
  const lab = AI_LABS.find((l) => l.id === id);
  if (!lab) throw new Error(`Laboratório de IA desconhecido: ${id}`);
  return lab;
}
