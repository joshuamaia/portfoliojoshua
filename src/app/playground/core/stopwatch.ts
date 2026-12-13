import { signal } from '@angular/core';

export type Clock = () => number;

const defaultClock: Clock = () => performance.now();

/**
 * Cronômetro baseado em relógio monotônico (performance.now): o tempo não depende
 * da frequência do intervalo de atualização, que só refresca o signal exibido.
 * O dono deve chamar destroy() ao destruir o componente.
 */
export class Stopwatch {
  readonly elapsed = signal(0);
  private startedAt: number | null = null;
  private accumulated = 0;
  private interval: ReturnType<typeof setInterval> | null = null;

  constructor(
    private readonly clock: Clock = defaultClock,
    private readonly refreshMs = 250,
  ) {}

  get running(): boolean {
    return this.startedAt !== null;
  }

  start(): void {
    if (this.running) return;
    this.startedAt = this.clock();
    if (this.refreshMs > 0) this.interval = setInterval(() => this.elapsed.set(this.read()), this.refreshMs);
  }

  pause(): void {
    if (this.startedAt === null) return;
    this.accumulated += this.clock() - this.startedAt;
    this.startedAt = null;
    this.clearInterval();
    this.elapsed.set(this.accumulated);
  }

  reset(): void {
    this.startedAt = null;
    this.accumulated = 0;
    this.clearInterval();
    this.elapsed.set(0);
  }

  /** Tempo decorrido em milissegundos */
  read(): number {
    return this.accumulated + (this.startedAt === null ? 0 : this.clock() - this.startedAt);
  }

  destroy(): void {
    this.clearInterval();
  }

  private clearInterval(): void {
    if (this.interval !== null) clearInterval(this.interval);
    this.interval = null;
  }
}

/** 75_000 → "1:15"; acima de uma hora → "1:02:03" */
export function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}
