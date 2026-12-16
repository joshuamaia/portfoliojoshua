import { LEVELS } from './pixel-expedition.levels';

/** Progresso da campanha salvo no navegador (localStorage, sem servidor) */
export interface CampaignProgress {
  /** Quantas fases estão desbloqueadas (1–12): desbloqueio sequencial */
  unlocked: number;
  completed: string[];
  bestScore: Record<string, number>;
  /** Melhor tempo (s) por fase */
  bestTime: Record<string, number>;
  /** Moedas coletadas em todas as partidas */
  totalCoins: number;
  /** Vidas perdidas nas fases concluídas */
  totalDeaths: number;
  /** Primeira conclusão das 12 fases (estatísticas finais) */
  finalStats: { score: number; seconds: number; coins: number; deaths: number } | null;
  /** Melhor execução no modo infinito */
  infiniteBest: { distance: number; score: number; seed: number } | null;
}

export const EMPTY_PROGRESS: CampaignProgress = {
  unlocked: 1,
  completed: [],
  bestScore: {},
  bestTime: {},
  totalCoins: 0,
  totalDeaths: 0,
  finalStats: null,
  infiniteBest: null,
};

const LEVEL_IDS = new Set(LEVELS.map((l) => l.id));
const isCount = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && v >= 0;

const isRecordMap = (v: unknown) =>
  typeof v === 'object' && v !== null && Object.entries(v).every(([k, n]) => LEVEL_IDS.has(k) && isCount(n));

// #region snippet:progress-validation
/** Dado lido do localStorage é não confiável: valida tipo, faixas e ids de fase */
export function isProgress(v: unknown): v is CampaignProgress {
  const p = v as CampaignProgress;
  if (typeof p !== 'object' || p === null) return false;
  if (!isCount(p.unlocked) || p.unlocked < 1 || p.unlocked > LEVELS.length) return false;
  if (!Array.isArray(p.completed) || !p.completed.every((id) => LEVEL_IDS.has(id))) return false;
  if (!isRecordMap(p.bestScore) || !isRecordMap(p.bestTime) || !isCount(p.totalCoins) || !isCount(p.totalDeaths)) return false;
  const f = p.finalStats;
  if (f !== null && !(typeof f === 'object' && isCount(f.score) && isCount(f.seconds) && isCount(f.coins) && isCount(f.deaths))) return false;
  const i = p.infiniteBest;
  return i === null || (typeof i === 'object' && isCount(i.distance) && isCount(i.score) && isCount(i.seed));
}
// #endregion

export interface LevelResult {
  score: number;
  seconds: number;
  coins: number;
  deaths: number;
}

export interface CompletionOutcome {
  progress: CampaignProgress;
  newScore: boolean;
  newTime: boolean;
  /** Esta conclusão fechou a campanha pela primeira vez */
  campaignFinished: boolean;
}

// #region snippet:progression
/**
 * Conclusão de fase: desbloqueia a próxima e, se a execução não foi assistida,
 * atualiza recordes. Função pura: devolve um novo objeto de progresso.
 */
export function completeLevel(progress: CampaignProgress, index: number, result: LevelResult, assisted: boolean): CompletionOutcome {
  const id = LEVELS[index].id;
  const next: CampaignProgress = {
    ...progress,
    unlocked: Math.max(progress.unlocked, Math.min(LEVELS.length, index + 2)),
    completed: progress.completed.includes(id) ? progress.completed : [...progress.completed, id],
    bestScore: { ...progress.bestScore },
    bestTime: { ...progress.bestTime },
    totalCoins: progress.totalCoins + result.coins,
    totalDeaths: progress.totalDeaths + result.deaths,
  };
  let newScore = false;
  let newTime = false;
  if (!assisted) {
    if (result.score > (progress.bestScore[id] ?? -1)) {
      next.bestScore[id] = result.score;
      newScore = progress.bestScore[id] !== undefined;
    }
    if (result.seconds < (progress.bestTime[id] ?? Number.POSITIVE_INFINITY)) {
      next.bestTime[id] = result.seconds;
      newTime = progress.bestTime[id] !== undefined;
    }
  }
  const campaignFinished = next.completed.length === LEVELS.length && progress.completed.length < LEVELS.length;
  if (campaignFinished) {
    next.finalStats = {
      score: LEVELS.reduce((sum, l) => sum + (next.bestScore[l.id] ?? 0), 0),
      seconds: LEVELS.reduce((sum, l) => sum + (next.bestTime[l.id] ?? 0), 0),
      coins: next.totalCoins,
      deaths: next.totalDeaths,
    };
  }
  return { progress: next, newScore, newTime, campaignFinished };
}
// #endregion

export function recordInfinite(progress: CampaignProgress, run: { distance: number; score: number; seed: number }, assisted: boolean, coins: number): { progress: CampaignProgress; newRecord: boolean } {
  const next = { ...progress, totalCoins: progress.totalCoins + coins };
  if (assisted || run.score <= (progress.infiniteBest?.score ?? 0)) return { progress: next, newRecord: false };
  return { progress: { ...next, infiniteBest: run }, newRecord: progress.infiniteBest !== null };
}
