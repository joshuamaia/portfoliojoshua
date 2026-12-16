import { Color } from './chess.board';

export interface TimeControl {
  /** Minutos por jogador; 0 = sem relógio */
  minutes: number;
  /** Incremento por lance, em segundos */
  increment: number;
}

export const TIME_PRESETS: readonly TimeControl[] = [
  { minutes: 0, increment: 0 },
  { minutes: 1, increment: 0 },
  { minutes: 3, increment: 2 },
  { minutes: 5, increment: 0 },
  { minutes: 10, increment: 0 },
  { minutes: 15, increment: 10 },
  { minutes: 30, increment: 0 },
];

export const timeControlLabel = (tc: TimeControl): string => (tc.minutes ? `${tc.minutes}+${tc.increment}` : '—');

export function isValidTimeControl(tc: TimeControl): boolean {
  return Number.isInteger(tc.minutes) && tc.minutes >= 0 && tc.minutes <= 180 && Number.isInteger(tc.increment) && tc.increment >= 0 && tc.increment <= 60;
}

// #region snippet:chess-clock
/**
 * Relógio de xadrez com tempo monotônico (performance.now): não é afetado por mudanças
 * no relógio do sistema. O tempo restante é calculado pela diferença desde o início do
 * turno, então uma aba inativa (com temporizadores desacelerados pelo navegador) não
 * congela nem atrasa o relógio: ao voltar, a queda de bandeira é detectada na hora.
 */
export class ChessClock {
  private readonly remaining: [number, number];
  private turn: Color = 0;
  private startedAt: number | null = null;

  constructor(
    readonly control: TimeControl,
    private readonly now: () => number = () => performance.now(),
  ) {
    const ms = control.minutes * 60_000;
    this.remaining = [ms, ms];
  }

  get enabled(): boolean {
    return this.control.minutes > 0;
  }

  get running(): boolean {
    return this.startedAt !== null;
  }

  get side(): Color {
    return this.turn;
  }

  /** Inicia (ou retoma) a contagem do lado `side` */
  start(side: Color): void {
    if (!this.enabled) return;
    this.settle();
    this.turn = side;
    this.startedAt = this.now();
  }

  /** O lado da vez concluiu o lance: soma o incremento e passa a vez */
  press(): void {
    if (!this.enabled) return;
    this.settle();
    if (this.remaining[this.turn] > 0) this.remaining[this.turn] += this.control.increment * 1000;
    this.turn = (this.turn ^ 1) as Color;
    if (this.startedAt !== null) this.startedAt = this.now();
  }

  pause(): void {
    this.settle();
    this.startedAt = null;
  }

  /** Tempo restante em ms (nunca negativo) */
  timeLeft(side: Color): number {
    let ms = this.remaining[side];
    if (this.startedAt !== null && side === this.turn) ms -= this.now() - this.startedAt;
    return Math.max(0, ms);
  }

  /** Lado cuja bandeira caiu, ou null */
  flagged(): Color | null {
    if (!this.enabled) return null;
    return this.timeLeft(this.turn) <= 0 ? this.turn : null;
  }

  /** Estado serializável (para salvar a partida em andamento) */
  snapshot(): { remaining: [number, number]; turn: Color } {
    return { remaining: [this.timeLeft(0), this.timeLeft(1)], turn: this.turn };
  }

  restore(state: { remaining: [number, number]; turn: Color }): void {
    this.remaining[0] = Math.max(0, state.remaining[0]);
    this.remaining[1] = Math.max(0, state.remaining[1]);
    this.turn = state.turn;
    this.startedAt = null;
  }

  private settle(): void {
    if (this.startedAt === null) return;
    const t = this.now();
    this.remaining[this.turn] = Math.max(0, this.remaining[this.turn] - (t - this.startedAt));
    this.startedAt = t;
  }
}
// #endregion

export function formatClock(ms: number): string {
  const total = Math.ceil(ms / 100) / 10;
  if (total < 10) return total.toFixed(1);
  const s = Math.ceil(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}
