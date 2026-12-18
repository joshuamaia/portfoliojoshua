import { L, Text } from '../i18n/i18n';

/** Identificador do laboratório; também é o segmento da rota (/engineering-playground/<id>) */
export type LabId =
  | 'algorithms'
  | 'architecture'
  | 'sql'
  | 'data-structures'
  | 'terminal'
  | 'challenges'
  | 'concurrency'
  | 'design-patterns'
  | 'debugging'
  | 'workflow'
  | 'security'
  | 'performance';

/** Atalho para textos bilíngues nos arquivos de conteúdo */
export const l = (pt: string, en: string): L => ({ pt, en });

export type LabComplexity = 'basic' | 'intermediate' | 'advanced';

export interface LabInfo {
  id: LabId;
  name: L;
  description: L;
  complexity: LabComplexity;
  /** Tecnologias e conceitos demonstrados (chips do card) */
  concepts: Text[];
  /** Algo é simulado (e não executado de verdade)? Exibido no card e na página */
  simulated?: boolean;
}

/** Guia de uso exibido em cada laboratório */
export interface LabGuide {
  steps: L[];
  /** Conceitos técnicos demonstrados, com uma explicação curta */
  concepts: { title: L; text: L }[];
  /** O que é real e o que é simulado */
  realVsSimulated: L;
}
