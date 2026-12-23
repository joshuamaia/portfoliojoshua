import { AiLabId, AiLabInfo } from './ai-lab.model';

/**
 * Registro central dos laboratórios do AI Playground, na ordem do hub.
 * Um novo laboratório entra aqui, em AI_LAB_LOADERS (ai.routes.ts) e no AiIconComponent;
 * prerender, sitemap, llms.txt, hub e títulos derivam deste array.
 */
export const AI_LABS: readonly AiLabInfo[] = [
  {
    id: 'tokenization',
    name: { pt: 'Tokenization Lab', en: 'Tokenization Lab' },
    description: {
      pt: 'Tokenização BPE real (cl100k_base) em tempo real: tokens coloridos, IDs, bytes, mapeamento texto ↔ token e comparação português × inglês.',
      en: 'Real BPE tokenization (cl100k_base) as you type: colored tokens, IDs, bytes, text ↔ token mapping and a Portuguese vs English comparison.',
    },
    complexity: 'basic',
    concepts: ['BPE', 'cl100k_base', 'UTF-8', { pt: 'Vocabulário', en: 'Vocabulary' }, 'Web Worker'],
    real: { pt: 'Tokenizador BPE real com vocabulário local', en: 'Real BPE tokenizer with a local vocabulary' },
  },
  {
    id: 'embeddings',
    name: { pt: 'Embedding & Similarity Lab', en: 'Embedding & Similarity Lab' },
    description: {
      pt: 'Vetores TF-IDF determinísticos, similaridade de cosseno real entre várias frases, matriz de similaridade e projeção 2D por PCA.',
      en: 'Deterministic TF-IDF vectors, real cosine similarity across several sentences, a similarity matrix and a 2D PCA projection.',
    },
    complexity: 'intermediate',
    concepts: ['TF-IDF', { pt: 'Similaridade de cosseno', en: 'Cosine similarity' }, 'PCA', { pt: 'Espaço vetorial', en: 'Vector space' }],
    real: { pt: 'TF-IDF, cosseno e PCA calculados de verdade', en: 'TF-IDF, cosine and PCA actually computed' },
    simulated: { pt: 'Representação lexical, não embeddings neurais', en: 'Lexical representation, not neural embeddings' },
  },
  {
    id: 'rag',
    name: { pt: 'RAG Lab', en: 'RAG Lab' },
    description: {
      pt: 'Pipeline completo de Retrieval-Augmented Generation: chunking com sobreposição, índice vetorial, recuperação Top-K, contexto montado e resposta extrativa com fontes.',
      en: 'A full Retrieval-Augmented Generation pipeline: chunking with overlap, a vector index, Top-K retrieval, the assembled context and an extractive answer with sources.',
    },
    complexity: 'advanced',
    concepts: ['Chunking', { pt: 'Índice invertido', en: 'Inverted index' }, 'Top-K', { pt: 'Recuperação', en: 'Retrieval' }, 'Prompt'],
    real: { pt: 'Chunking, vetorização, indexação e recuperação reais', en: 'Real chunking, vectorization, indexing and retrieval' },
    simulated: { pt: 'Resposta extrativa no lugar de um LLM', en: 'Extractive answer instead of an LLM' },
  },
  {
    id: 'sampling',
    name: { pt: 'Temperature & Sampling Lab', en: 'Temperature & Sampling Lab' },
    description: {
      pt: 'Softmax com temperatura recalculado ao vivo, filtros Top-K e Top-P, amostragem probabilística repetida e histograma de frequências.',
      en: 'Temperature softmax recomputed live, Top-K and Top-P filters, repeated probabilistic sampling and a frequency histogram.',
    },
    complexity: 'intermediate',
    concepts: ['Softmax', { pt: 'Temperatura', en: 'Temperature' }, 'Top-K', 'Top-P', { pt: 'Entropia', en: 'Entropy' }],
    real: { pt: 'Softmax, filtros e amostragem reais', en: 'Real softmax, filters and sampling' },
    simulated: { pt: 'Logits predefinidos (não vêm de um modelo)', en: 'Predefined logits (not produced by a model)' },
  },
  {
    id: 'agent',
    name: { pt: 'AI Agent Lab', en: 'AI Agent Lab' },
    description: {
      pt: 'Ciclo de agente por máquina de estados: planejamento por regras, seleção e execução de ferramentas, observação, avaliação, falhas e retentativas.',
      en: 'An agent loop as a state machine: rule-based planning, tool selection and execution, observation, evaluation, failures and retries.',
    },
    complexity: 'advanced',
    concepts: [{ pt: 'Máquina de estados', en: 'State machine' }, { pt: 'Ferramentas', en: 'Tools' }, { pt: 'Retentativas', en: 'Retries' }, 'ReAct'],
    real: { pt: 'Máquina de estados e ferramentas executadas de verdade', en: 'State machine and tools actually executed' },
    simulated: { pt: 'Planejamento por regras, sem LLM; dados fictícios', en: 'Rule-based planning, no LLM; fictional data' },
  },
  {
    id: 'context-window',
    name: { pt: 'Context Window Lab', en: 'Context Window Lab' },
    description: {
      pt: 'Ocupação da janela de contexto com contagem real de tokens, reserva para a resposta, estouro e estratégias de remoção, priorização e compactação.',
      en: 'Context window occupancy with real token counts, a reserve for the answer, overflow and strategies for dropping, prioritizing and compacting.',
    },
    complexity: 'intermediate',
    concepts: [{ pt: 'Janela de contexto', en: 'Context window' }, { pt: 'Orçamento de tokens', en: 'Token budget' }, { pt: 'Compactação', en: 'Compaction' }],
    real: { pt: 'Contagem de tokens com o tokenizador local', en: 'Token counting with the local tokenizer' },
    simulated: { pt: 'Compactação demonstrativa (extrativa, sem LLM)', en: 'Demonstrative compaction (extractive, no LLM)' },
  },
];

export function aiLabInfo(id: AiLabId): AiLabInfo {
  const lab = AI_LABS.find((l) => l.id === id);
  if (!lab) throw new Error(`Laboratório de IA desconhecido: ${id}`);
  return lab;
}
