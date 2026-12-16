import { Color, WHITE } from './chess.board';
import { TimeControl, isValidTimeControl } from './chess.clock';
import { LEVELS, LEVEL_IDS, LevelId } from './chess.levels';
import { EndReason, GameResult } from './chess.rules';
import { FULL_ORDERING, OrderingOptions } from './chess.search';

export type GameMode = 'hvc' | 'hvh' | 'cvc' | 'analysis';
export const MODES: readonly GameMode[] = ['hvc', 'hvh', 'cvc', 'analysis'];

export const MAX_SAVED_GAMES = 20;

/** Vitórias / derrotas / empates. Contra o computador: do ponto de vista do humano; nos outros modos: w = brancas, l = pretas */
export interface Wld {
  w: number;
  l: number;
  d: number;
}

export interface ChessStats {
  hvc: Record<LevelId, Wld>;
  hvh: Wld;
  cvc: Wld;
}

const zero = (): Wld => ({ w: 0, l: 0, d: 0 });
export const EMPTY_STATS: ChessStats = {
  hvc: Object.fromEntries(LEVEL_IDS.map((id) => [id, zero()])) as Record<LevelId, Wld>,
  hvh: zero(),
  cvc: zero(),
};

export interface DevSettings {
  /** Orçamento de tempo por nível (ms) */
  budgets: Record<LevelId, number>;
  ttMb: number;
  ordering: OrderingOptions;
}

export const DEFAULT_DEV: DevSettings = {
  budgets: Object.fromEntries(LEVEL_IDS.map((id) => [id, LEVELS[id].timeMs])) as Record<LevelId, number>,
  ttMb: 4,
  ordering: FULL_ORDERING,
};

export interface SavedGame {
  id: string;
  date: string;
  mode: GameMode;
  white: string;
  black: string;
  result: GameResult;
  reason: EndReason;
  moves: number;
  pgn: string;
}

export interface CurrentGame {
  mode: GameMode;
  level: LevelId;
  humanColor: Color;
  tc: TimeControl;
  clock: { remaining: [number, number]; turn: Color } | null;
  pgn: string;
  flipped: boolean;
  assisted: boolean;
}

// #region snippet:chess-persistence
/** Validadores: dados corrompidos ou de versões antigas no localStorage são ignorados */
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const isCount = (v: unknown) => Number.isInteger(v) && (v as number) >= 0;
const isWld = (v: unknown): v is Wld => isObj(v) && isCount(v['w']) && isCount(v['l']) && isCount(v['d']);

export function isChessStats(v: unknown): v is ChessStats {
  return isObj(v) && isObj(v['hvc']) && LEVEL_IDS.every((id) => isWld((v['hvc'] as Record<string, unknown>)[id])) && isWld(v['hvh']) && isWld(v['cvc']);
}

export function isDevSettings(v: unknown): v is DevSettings {
  if (!isObj(v) || !isObj(v['budgets']) || !isObj(v['ordering'])) return false;
  const budgets = v['budgets'] as Record<string, unknown>;
  const ordering = v['ordering'] as Record<string, unknown>;
  return (
    LEVEL_IDS.every((id) => Number.isInteger(budgets[id]) && (budgets[id] as number) >= 0 && (budgets[id] as number) <= 20_000) &&
    [1, 4, 16].includes(v['ttMb'] as number) &&
    Object.keys(FULL_ORDERING).every((k) => typeof ordering[k] === 'boolean')
  );
}

const RESULTS = ['1-0', '0-1', '1/2-1/2'];

export function isSavedGames(v: unknown): v is SavedGame[] {
  return (
    Array.isArray(v) &&
    v.length <= MAX_SAVED_GAMES &&
    v.every(
      (g) =>
        isObj(g) &&
        typeof g['id'] === 'string' &&
        typeof g['date'] === 'string' &&
        MODES.includes(g['mode'] as GameMode) &&
        typeof g['white'] === 'string' &&
        typeof g['black'] === 'string' &&
        RESULTS.includes(g['result'] as string) &&
        typeof g['reason'] === 'string' &&
        isCount(g['moves']) &&
        typeof g['pgn'] === 'string' &&
        (g['pgn'] as string).length <= 200_000,
    )
  );
}

export function isCurrentGame(v: unknown): v is CurrentGame {
  if (!isObj(v)) return false;
  const clock = v['clock'];
  const clockOk =
    clock === null ||
    (isObj(clock) &&
      Array.isArray(clock['remaining']) &&
      clock['remaining'].length === 2 &&
      clock['remaining'].every((n) => Number.isFinite(n) && n >= 0) &&
      (clock['turn'] === 0 || clock['turn'] === 1));
  return (
    MODES.includes(v['mode'] as GameMode) &&
    LEVEL_IDS.includes(v['level'] as LevelId) &&
    (v['humanColor'] === 0 || v['humanColor'] === 1) &&
    isObj(v['tc']) &&
    isValidTimeControl(v['tc'] as unknown as TimeControl) &&
    clockOk &&
    typeof v['pgn'] === 'string' &&
    (v['pgn'] as string).length <= 200_000 &&
    typeof v['flipped'] === 'boolean' &&
    typeof v['assisted'] === 'boolean'
  );
}
// #endregion

// #region snippet:chess-stats
/**
 * Registra o resultado: contra o computador, por dificuldade e do ponto de vista do humano;
 * nos outros modos, por cor vencedora. Partidas com o motor ajustado no Modo Desenvolvedor
 * (assistidas) não entram nas estatísticas por dificuldade.
 */
export function recordResult(stats: ChessStats, mode: GameMode, level: LevelId, result: GameResult, human: Color, assisted: boolean): ChessStats {
  if (mode === 'analysis') return stats;
  const bump = (r: Wld, key: keyof Wld): Wld => ({ ...r, [key]: r[key] + 1 });
  if (mode === 'hvc') {
    if (assisted) return stats;
    const humanWon = result === (human === WHITE ? '1-0' : '0-1');
    const key: keyof Wld = result === '1/2-1/2' ? 'd' : humanWon ? 'w' : 'l';
    return { ...stats, hvc: { ...stats.hvc, [level]: bump(stats.hvc[level], key) } };
  }
  const key: keyof Wld = result === '1-0' ? 'w' : result === '0-1' ? 'l' : 'd';
  return { ...stats, [mode]: bump(stats[mode], key) };
}
// #endregion
