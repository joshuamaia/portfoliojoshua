import { L, Text } from '../i18n/i18n';

/** Identificador do laboratório; também é o segmento da rota (/ai-playground/<id>) */
export type AiLabId = 'tokenization' | 'embeddings' | 'rag' | 'sampling' | 'agent' | 'context-window';

export type AiLabComplexity = 'basic' | 'intermediate' | 'advanced';

/** Metadados de um laboratório, registrados em ai-labs.catalog.ts (card do hub, cabeçalho, SEO e prerender) */
export interface AiLabInfo {
  id: AiLabId;
  name: L;
  description: L;
  complexity: AiLabComplexity;
  /** Conceitos demonstrados (chips do card) */
  concepts: Text[];
  /** O que é algoritmo real, executado de verdade */
  real: L;
  /** O que é simulação educacional (ausente quando nada é simulado) */
  simulated?: L;
}

/** Conteúdo educacional de cada laboratório (seção 8 da especificação) */
export interface AiEducation {
  steps: L[];
  what: L;
  how: L;
  where: L;
  problem: L;
  corporate: L;
  algorithms: { name: L; text: L }[];
  limitations: L[];
  demoVsProduction: L;
}
