import { L } from '../../../i18n/i18n';

export const CATEGORIES = [
  'java',
  'angular',
  'typescript',
  'spring',
  'architecture',
  'microservices',
  'databases',
  'messaging',
  'security',
  'patterns',
  'solid',
  'concurrency',
  'performance',
  'resilience',
  'distributed',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const DIFFICULTIES = ['basic', 'intermediate', 'advanced'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const MODES = ['quick', 'category', 'architecture', 'expert'] as const;
export type QuizMode = (typeof MODES)[number];

export interface ChallengeOption {
  text: L;
  /** Por que a alternativa está errada (ausente na correta: a explicação cobre) */
  why?: L;
}

export interface Challenge {
  id: string;
  category: Category;
  difficulty: Difficulty;
  /** Baseado em um cenário de sistema (entra no modo Arquitetura) */
  scenario?: boolean;
  title: L;
  context: L;
  question: L;
  options: [ChallengeOption, ChallengeOption, ChallengeOption, ChallengeOption];
  /** Índice da alternativa correta em options */
  answer: 0 | 1 | 2 | 3;
  explanation: L;
}

/** Atalho para textos bilíngues nos arquivos de desafios */
export const t = (pt: string, en: string): L => ({ pt, en });
export const ok = (text: L): ChallengeOption => ({ text });
export const no = (text: L, why: L): ChallengeOption => ({ text, why });
