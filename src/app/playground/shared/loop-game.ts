import { Directive, ElementRef, OnDestroy, effect, inject, signal } from '@angular/core';
import { A11yPreferencesService } from '../../a11y/a11y-preferences.service';
import { ThemeService } from '../../menu/theme.service';
import { GameLoop } from '../core/game-loop';

export type Phase = 'ready' | 'running' | 'paused' | 'over';

/**
 * Ciclo de vida comum aos jogos em tempo real (Snake, Queda de Blocos):
 * fases, game loop, pausa automática ao trocar de aba/janela, redesenho ao mudar
 * tema ou contraste e cancelamento do requestAnimationFrame ao destruir.
 */
@Directive({
  host: {
    '(document:visibilitychange)': 'onVisibilityChange()',
    '(window:blur)': 'pause()',
  },
})
export abstract class LoopGame implements OnDestroy {
  readonly phase = signal<Phase>('ready');
  protected readonly a11y = inject(A11yPreferencesService);
  protected abstract readonly board: () => ElementRef<HTMLElement>;
  protected readonly loop = new GameLoop(
    () => this.update(),
    () => this.render(),
    () => this.interval(),
  );

  constructor() {
    const theme = inject(ThemeService);
    effect(() => {
      // As cores do Canvas vêm dos tokens CSS: redesenha quando tema ou contraste mudam
      theme.theme();
      this.a11y.highContrast();
      queueMicrotask(() => this.render());
    });
  }

  /** Avança a lógica um tick */
  protected abstract update(): void;
  /** Desenha o estado atual */
  protected abstract render(): void;
  /** Intervalo atual entre ticks (ms) */
  protected abstract interval(): number;
  /** Volta ao estado inicial (sem iniciar) */
  protected abstract resetState(): void;

  start(): void {
    if (this.phase() === 'over') this.reset();
    this.phase.set('running');
    this.loop.start();
    this.board().nativeElement.focus({ preventScroll: true });
  }

  pause(): void {
    if (this.phase() !== 'running') return;
    this.loop.stop();
    this.phase.set('paused');
    this.render();
  }

  togglePause(): void {
    if (this.phase() === 'running') this.pause();
    else if (this.phase() !== 'over') this.start();
  }

  restart(): void {
    this.reset();
    this.start();
  }

  onVisibilityChange(): void {
    if (document.hidden) this.pause();
  }

  ngOnDestroy(): void {
    this.loop.stop();
  }

  protected reset(): void {
    this.loop.stop();
    this.resetState();
    this.phase.set('ready');
    this.render();
  }

  protected end(): void {
    this.loop.stop();
    this.phase.set('over');
    this.render();
  }
}
