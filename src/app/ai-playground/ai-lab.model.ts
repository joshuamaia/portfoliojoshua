import { L, Text } from '../i18n/i18n';

/** Identificador do laboratório; também é o segmento da rota (/ai-playground/<id>) */
export type AiLabId =
  | 'tokenization'
  | 'embeddings'
  | 'rag'
  | 'sampling'
  | 'agent'
  | 'context-window'
  | 'local-llm'
  | 'attention'
  | 'prompt'
  | 'vector-search'
  | 'neural-network'
  | 'pipeline';

export type AiLabComplexity = 'basic' | 'intermediate' | 'advanced';

/** Categorias do hub */
export type AiCategory = 'fundamentals' | 'generative' | 'ml' | 'engineering';

/**
 * Indicadores do tipo de processamento:
 * local = roda no navegador; real = algoritmos matemáticos reais; simulation = parte é simulação educacional;
 * inference = inferência real com modelo local (sempre opcional); training = treino real; zero-cost = sem APIs pagas.
 */
export type AiBadge = 'local' | 'real' | 'simulation' | 'inference' | 'inference-optional' | 'training' | 'zero-cost';

/** Metadados de um laboratório, registrados em ai-labs.catalog.ts (card do hub, cabeçalho, SEO e prerender) */
export interface AiLabInfo {
  id: AiLabId;
  category: AiCategory;
  name: L;
  description: L;
  complexity: AiLabComplexity;
  /** Conceitos demonstrados (chips do card) */
  concepts: Text[];
  badges: AiBadge[];
  /** O que é algoritmo real, executado de verdade */
  real: L;
  /** O que é simulação educacional (ausente quando nada é simulado) */
  simulated?: L;
}

/** Conteúdo educacional de cada laboratório (seção 14 da especificação) */
export interface AiEducation {
  steps: L[];
  what: L;
  how: L;
  where: L;
  problem: L;
  corporate: L;
  /** Fundamentos matemáticos (fórmulas em texto) */
  math?: L;
  algorithms: { name: L; text: L }[];
  technologies: string[];
  examples: L[];
  limitations: L[];
  demoVsProduction: L;
}
