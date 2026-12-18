import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Lang } from '../../i18n/i18n';
import { labText } from './lab-text';
import { StepPlayer, prefersReducedMotion } from './step-player';

const PLAYER_TEXT: Record<Lang, { controls: string; run: string; pause: string; resume: string; step: string; finish: string; reset: string; speed: string; speedValue: (n: number) => string; progress: (i: number, n: number) => string; animTime: string; reducedMotion: string }> = {
  'pt-BR': {
    controls: 'Controles da execução',
    run: 'Executar',
    pause: 'Pausar',
    resume: 'Continuar',
    step: 'Passo',
    finish: 'Concluir',
    reset: 'Reiniciar',
    speed: 'Velocidade',
    speedValue: (n) => `${n} passos/s`,
    progress: (i, n) => `Passo ${i} de ${n}`,
    animTime: 'Tempo de animação',
    reducedMotion: 'Movimento reduzido ativo: "Executar" mostra o resultado final. Use "Passo" para acompanhar a execução.',
  },
  en: {
    controls: 'Execution controls',
    run: 'Run',
    pause: 'Pause',
    resume: 'Resume',
    step: 'Step',
    finish: 'Finish',
    reset: 'Reset',
    speed: 'Speed',
    speedValue: (n) => `${n} steps/s`,
    progress: (i, n) => `Step ${i} of ${n}`,
    animTime: 'Animation time',
    reducedMotion: 'Reduced motion is on: "Run" shows the final result. Use "Step" to follow the execution.',
  },
};

export const SPEEDS = [2, 5, 15, 30, 60, 120, 240, 480] as const;

/** Botões de execução passo a passo, compartilhados pelos laboratórios animados */
@Component({
  selector: 'app-step-controls',
  template: `
    @let t = this.t();
    @let p = player();
    <div class="lab-row" role="group" [attr.aria-label]="t.controls">
      <!-- Um único botão (o foco do teclado não se perde ao alternar entre executar e pausar) -->
      <button type="button" class="btn-x btn-primary-x" [disabled]="!p.playing() && (p.done() || disabled())" (click)="p.playing() ? p.pause() : p.play()">
        {{ p.playing() ? t.pause : p.started() && !p.done() ? t.resume : t.run }}
      </button>
      <button type="button" class="btn-x btn-ghost-x" [disabled]="p.done() || disabled()" (click)="p.stepOnce()">{{ t.step }}</button>
      <button type="button" class="btn-x btn-ghost-x" [disabled]="p.done() || disabled()" (click)="p.finish()">{{ t.finish }}</button>
      <button type="button" class="btn-x btn-ghost-x" [disabled]="!p.started()" (click)="reset.emit()">{{ t.reset }}</button>
      <label class="lab-field">
        {{ t.speed }}
        <select [value]="p.speed()" (change)="p.speed.set(+$any($event.target).value)">
          @for (s of speeds; track s) {
            <option [value]="s" [selected]="s === p.speed()">{{ t.speedValue(s) }}</option>
          }
        </select>
      </label>
    </div>
    <p class="lab-note">
      {{ t.progress(p.index(), p.total()) }} · {{ t.animTime }}: {{ (p.animationMs() / 1000).toFixed(1) }} s
    </p>
    @if (reduced) {
      <p class="lab-note">{{ t.reducedMotion }}</p>
    }
  `,
  styles: `:host{display:grid;gap:6px}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepControlsComponent {
  readonly t = labText(PLAYER_TEXT);
  readonly player = input.required<StepPlayer>();
  readonly disabled = input(false);
  readonly reset = output<void>();
  readonly speeds = SPEEDS;
  readonly reduced = prefersReducedMotion();
}
