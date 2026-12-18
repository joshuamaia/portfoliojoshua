import { ADVANCED_CHALLENGES } from './challenges.advanced';
import { BASIC_CHALLENGES } from './challenges.basic';
import { INTERMEDIATE_CHALLENGES } from './challenges.intermediate';
import { CATEGORIES, Category, Challenge, Difficulty, QuizMode } from './challenge.model';

export const CHALLENGES: readonly Challenge[] = [...BASIC_CHALLENGES, ...INTERMEDIATE_CHALLENGES, ...ADVANCED_CHALLENGES];
const BY_ID = new Map(CHALLENGES.map((c) => [c.id, c]));

export function challengeById(id: string): Challenge {
  const c = BY_ID.get(id);
  if (!c) throw new Error(`Desafio desconhecido: ${id}`);
  return c;
}

/** Quantidade de perguntas por modo (categoria: até CATEGORY_MAX das categorias escolhidas) */
export const QUIZ_SIZE = 10;
export const CATEGORY_MAX = 15;
/** Tempo por pergunta no modo Especialista */
export const EXPERT_SECONDS = 45;

export const BASE_POINTS: Record<Difficulty, number> = { basic: 10, intermediate: 20, advanced: 30 };

export type Rng = () => number;

/** Gerador determinístico (mulberry32): testes e partidas reproduzíveis a partir de uma semente */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates: embaralhamento uniforme em O(n) */
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export interface QuizQuestion {
  id: string;
  /** Ordem de exibição das alternativas (índices originais) */
  order: number[];
}

// #region snippet:build-quiz
/** Monta a partida de cada modo; as alternativas são embaralhadas para que a posição não entregue a resposta */
export function buildQuiz(mode: QuizMode, rng: Rng, categories: readonly Category[] = []): QuizQuestion[] {
  const pick = (list: readonly Challenge[], n: number) => shuffle(list, rng).slice(0, n);
  const of = (d: Difficulty) => CHALLENGES.filter((c) => c.difficulty === d);
  let chosen: Challenge[];
  switch (mode) {
    case 'quick':
      // Rápido: 4 básicos, 4 intermediários e 2 avançados, em ordem crescente de dificuldade
      chosen = [...pick(of('basic'), 4), ...pick(of('intermediate'), 4), ...pick(of('advanced'), 2)];
      break;
    case 'category':
      chosen = pick(
        CHALLENGES.filter((c) => categories.includes(c.category)),
        CATEGORY_MAX,
      );
      break;
    case 'architecture':
      chosen = pick(
        CHALLENGES.filter((c) => c.scenario),
        QUIZ_SIZE,
      );
      break;
    case 'expert':
      chosen = pick(of('advanced'), QUIZ_SIZE);
      break;
  }
  return chosen.map((c) => ({ id: c.id, order: shuffle([0, 1, 2, 3], rng) }));
}
// #endregion

// #region snippet:scoring
/** Bônus de sequência: +2 por acerto consecutivo a partir do segundo, até +10 */
export function streakBonus(streak: number): number {
  return Math.min(Math.max(streak - 1, 0), 5) * 2;
}

/** Pontos de uma resposta e a nova sequência de acertos */
export function scoreAnswer(difficulty: Difficulty, correct: boolean, streakBefore: number): { points: number; streak: number } {
  if (!correct) return { points: 0, streak: 0 };
  const streak = streakBefore + 1;
  return { points: BASE_POINTS[difficulty] + streakBonus(streak), streak };
}
// #endregion

/** Pontuação máxima possível (todas certas, em sequência) */
export function maxScore(questions: readonly QuizQuestion[]): number {
  return questions.reduce((sum, q, i) => sum + BASE_POINTS[challengeById(q.id).difficulty] + streakBonus(i + 1), 0);
}

export interface AnswerRecord {
  id: string;
  /** Alternativa escolhida (índice original); null quando o tempo acabou */
  chosen: number | null;
  correct: boolean;
  points: number;
  ms: number;
}

export type Rating = 'excellent' | 'great' | 'good' | 'developing' | 'start';

export interface CategoryScore {
  answered: number;
  correct: number;
}

export interface QuizResult {
  mode: QuizMode;
  total: number;
  correct: number;
  score: number;
  maxScore: number;
  percent: number;
  durationMs: number;
  bestStreak: number;
  rating: Rating;
  byCategory: Partial<Record<Category, CategoryScore>>;
  /** Categorias com erros, da pior para a melhor taxa de acerto */
  study: Category[];
  answers: AnswerRecord[];
}

export function rating(percent: number): Rating {
  if (percent >= 90) return 'excellent';
  if (percent >= 75) return 'great';
  if (percent >= 60) return 'good';
  if (percent >= 40) return 'developing';
  return 'start';
}

export function summarize(mode: QuizMode, questions: readonly QuizQuestion[], answers: readonly AnswerRecord[], durationMs: number): QuizResult {
  const byCategory: Partial<Record<Category, CategoryScore>> = {};
  let streak = 0;
  let bestStreak = 0;
  for (const a of answers) {
    const cat = challengeById(a.id).category;
    const s = (byCategory[cat] ??= { answered: 0, correct: 0 });
    s.answered++;
    if (a.correct) s.correct++;
    streak = a.correct ? streak + 1 : 0;
    bestStreak = Math.max(bestStreak, streak);
  }
  const correct = answers.filter((a) => a.correct).length;
  const total = questions.length;
  const percent = total ? Math.round((correct / total) * 100) : 0;
  const study = CATEGORIES.filter((c) => {
    const s = byCategory[c];
    return s && s.correct < s.answered;
  }).sort((a, b) => ratio(byCategory[a]!) - ratio(byCategory[b]!));
  return {
    mode,
    total,
    correct,
    score: answers.reduce((sum, a) => sum + a.points, 0),
    maxScore: maxScore(questions),
    percent,
    durationMs,
    bestStreak,
    rating: rating(percent),
    byCategory,
    study,
    answers: answers.slice(),
  };
}

const ratio = (s: CategoryScore) => (s.answered ? s.correct / s.answered : 1);
