import { MATE, MATE_BOUND } from './chess.search';

/** Valor em peões com sinal (+0.35) ou mate (#3 / #-2). Centipeões não são probabilidades. */
export function formatEval(cp: number): string {
  if (Math.abs(cp) > MATE_BOUND) {
    const moves = Math.ceil((MATE - Math.abs(cp)) / 2);
    return `#${cp > 0 ? '' : '-'}${moves}`;
  }
  const v = cp / 100;
  return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
}

/** Janela alfa-beta legível (±∞ para os limites iniciais) */
export function formatBound(v: number): string {
  if (v <= -900_000) return '−∞';
  if (v >= 900_000) return '+∞';
  return formatEval(v);
}

export const formatInt = (n: number): string => Math.round(n).toLocaleString('pt-BR');
export const formatMs = (ms: number): string => (ms >= 100 ? Math.round(ms).toString() : ms.toFixed(1));
export const formatPct = (r: number | null): string => (r === null ? '—' : `${(r * 100).toFixed(1)}%`);
