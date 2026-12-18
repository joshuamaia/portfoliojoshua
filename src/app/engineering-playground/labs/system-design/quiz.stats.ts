import { isRecord } from '../../shared/lab-storage.service';
import { CATEGORIES, Category, MODES, QuizMode } from './challenge.model';
import { CategoryScore, QuizResult } from './quiz.engine';

export const ACHIEVEMENTS = ['first-game', 'perfect', 'streak-5', 'streak-10', 'expert', 'architect', 'all-categories', 'centurion'] as const;
export type AchievementId = (typeof ACHIEVEMENTS)[number];

export const HISTORY_MAX = 20;

export interface HistoryEntry {
  date: string;
  mode: QuizMode;
  score: number;
  correct: number;
  total: number;
  durationMs: number;
}

/** Tudo o que o laboratório guarda localmente: só números e datas, nenhum dado pessoal */
export interface ChallengeStats {
  games: number;
  answered: number;
  correct: number;
  bestStreak: number;
  records: Partial<Record<QuizMode, number>>;
  categories: Partial<Record<Category, CategoryScore>>;
  history: HistoryEntry[];
  achievements: Partial<Record<AchievementId, string>>;
}

export const emptyStats = (): ChallengeStats => ({
  games: 0,
  answered: 0,
  correct: 0,
  bestStreak: 0,
  records: {},
  categories: {},
  history: [],
  achievements: {},
});

// #region snippet:achievements
/** Regras das conquistas, avaliadas depois de cada partida sobre o resultado e o acumulado */
const RULES: Record<AchievementId, (r: QuizResult, s: ChallengeStats) => boolean> = {
  'first-game': () => true,
  perfect: (r) => r.total >= 10 && r.correct === r.total,
  'streak-5': (r) => r.bestStreak >= 5,
  'streak-10': (r) => r.bestStreak >= 10,
  expert: (r) => r.mode === 'expert' && r.percent >= 70,
  architect: (r) => r.mode === 'architecture' && r.percent >= 80,
  'all-categories': (_, s) => CATEGORIES.every((c) => (s.categories[c]?.answered ?? 0) > 0),
  centurion: (_, s) => s.answered >= 100,
};

/** Incorpora uma partida às estatísticas (sem mutar a entrada) e informa recorde e conquistas novas */
export function applyResult(stats: ChallengeStats, result: QuizResult, now: Date): { stats: ChallengeStats; unlocked: AchievementId[]; newRecord: boolean } {
  const categories = { ...stats.categories };
  for (const [cat, s] of Object.entries(result.byCategory) as [Category, CategoryScore][]) {
    const prev = categories[cat] ?? { answered: 0, correct: 0 };
    categories[cat] = { answered: prev.answered + s.answered, correct: prev.correct + s.correct };
  }
  const previousRecord = stats.records[result.mode];
  const newRecord = result.total > 0 && (previousRecord === undefined || result.score > previousRecord);
  const next: ChallengeStats = {
    games: stats.games + 1,
    answered: stats.answered + result.answers.length,
    correct: stats.correct + result.correct,
    bestStreak: Math.max(stats.bestStreak, result.bestStreak),
    records: newRecord ? { ...stats.records, [result.mode]: result.score } : { ...stats.records },
    categories,
    history: [
      { date: now.toISOString(), mode: result.mode, score: result.score, correct: result.correct, total: result.total, durationMs: Math.round(result.durationMs) },
      ...stats.history,
    ].slice(0, HISTORY_MAX),
    achievements: { ...stats.achievements },
  };
  const unlocked = ACHIEVEMENTS.filter((id) => !next.achievements[id] && RULES[id](result, next));
  for (const id of unlocked) next.achievements[id] = now.toISOString();
  return { stats: next, unlocked, newRecord };
}
// #endregion

/** Valida o que veio do localStorage (pode ter sido editado à mão ou vir de outra versão) */
export function isChallengeStats(v: unknown): v is ChallengeStats {
  if (!isRecord(v)) return false;
  const nat = (n: unknown) => typeof n === 'number' && Number.isInteger(n) && n >= 0;
  if (![v['games'], v['answered'], v['correct'], v['bestStreak']].every(nat)) return false;
  const { records, categories, history, achievements } = v;
  if (!isRecord(records) || !Object.entries(records).every(([k, n]) => (MODES as readonly string[]).includes(k) && nat(n))) return false;
  if (
    !isRecord(categories) ||
    !Object.entries(categories).every(([k, s]) => (CATEGORIES as readonly string[]).includes(k) && isRecord(s) && nat(s['answered']) && nat(s['correct']))
  )
    return false;
  if (
    !Array.isArray(history) ||
    history.length > HISTORY_MAX ||
    !history.every(
      (h) =>
        isRecord(h) &&
        typeof h['date'] === 'string' &&
        (MODES as readonly string[]).includes(h['mode'] as string) &&
        nat(h['score']) &&
        nat(h['correct']) &&
        nat(h['total']) &&
        nat(h['durationMs']),
    )
  )
    return false;
  return isRecord(achievements) && Object.entries(achievements).every(([k, d]) => (ACHIEVEMENTS as readonly string[]).includes(k) && typeof d === 'string');
}
