import { DestroyRef, computed, signal } from '@angular/core';
import { L } from '../../i18n/i18n';

export interface QuickDemoStep {
  /** Legenda exibida durante o passo */
  text: L;
  /** Ação real do laboratório (a mesma dos botões) */
  run?: () => void | Promise<void>;
  /** Região destacada: o laboratório liga [class.lab-hot] a `demo.hot()` */
  hot?: string;
  /** Duração do passo; o padrão dá tempo de ler a legenda */
  ms?: number;
}

export interface QuickDemoScript {
  title: L;
  intro: L;
  steps: QuickDemoStep[];
  /** Conceito técnico demonstrado, exibido no fim */
  conclusion: L;
}

export type QuickDemoStatus = 'idle' | 'running' | 'paused' | 'done' | 'error';

const DEFAULT_MS = 6000;

/**
 * Roteiro de demonstração rápida: executa as ações reais do laboratório em sequência, com
 * legenda, destaque, pausa e interrupção. Não conhece nenhum laboratório: pode ser reutilizado
 * por qualquer um (basta um QuickDemoScript), sem mudar o comportamento dele.
 */
export class QuickDemo {
  readonly status = signal<QuickDemoStatus>('idle');
  readonly index = signal(-1);
  readonly step = computed(() => this.script.steps[this.index()] ?? null);
  readonly hot = computed(() => (this.active() ? (this.step()?.hot ?? null) : null));
  readonly active = computed(() => this.status() === 'running' || this.status() === 'paused');

  private timer: ReturnType<typeof setTimeout> | undefined;
  /** Invalida ações assíncronas de uma execução interrompida */
  private run = 0;

  constructor(
    readonly script: QuickDemoScript,
    destroyRef: DestroyRef,
    /** Chamado ao interromper (ex.: pausar a simulação) */
    private readonly onStop: () => void = () => {},
  ) {
    destroyRef.onDestroy(() => {
      this.run++;
      clearTimeout(this.timer);
    });
  }

  start(): void {
    clearTimeout(this.timer);
    this.run++;
    this.status.set('running');
    this.index.set(-1);
    void this.advance();
  }

  stop(): void {
    this.run++;
    clearTimeout(this.timer);
    this.status.set('idle');
    this.index.set(-1);
    this.onStop();
  }

  pause(): void {
    if (this.status() !== 'running') return;
    clearTimeout(this.timer);
    this.status.set('paused');
  }

  resume(): void {
    if (this.status() !== 'paused') return;
    this.status.set('running');
    this.schedule();
  }

  /** Avança sem esperar o tempo do passo (mantém pausado, se estiver) */
  next(): void {
    if (!this.active()) return;
    clearTimeout(this.timer);
    void this.advance();
  }

  private async advance(): Promise<void> {
    const run = this.run;
    const next = this.index() + 1;
    if (next >= this.script.steps.length) {
      this.status.set('done');
      return;
    }
    this.index.set(next);
    try {
      await this.script.steps[next].run?.();
    } catch {
      if (run === this.run) this.status.set('error');
      return;
    }
    if (run === this.run && this.index() === next && this.status() === 'running') this.schedule();
  }

  private schedule(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.advance(), this.step()?.ms ?? DEFAULT_MS);
  }
}
