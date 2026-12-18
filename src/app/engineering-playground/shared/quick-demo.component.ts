import { ChangeDetectionStrategy, Component, effect, inject, input } from '@angular/core';
import { Lang } from '../../i18n/i18n';
import { I18nService } from '../../i18n/i18n.service';
import { labText } from './lab-text';
import { QuickDemo } from './quick-demo';
import { prefersReducedMotion } from './step-player';

interface DemoText {
  eyebrow: string;
  start: string;
  stop: string;
  pause: string;
  resume: string;
  next: string;
  again: string;
  progress: (i: number, n: number) => string;
  result: string;
  error: string;
}

const TEXT: Record<Lang, DemoText> = {
  'pt-BR': {
    eyebrow: 'Demonstração rápida · menos de 1 min',
    start: 'Iniciar demonstração',
    stop: 'Interromper',
    pause: 'Pausar demonstração',
    resume: 'Continuar demonstração',
    next: 'Próxima etapa',
    again: 'Ver de novo',
    progress: (i, n) => `Etapa ${i} de ${n}`,
    result: 'O que você viu',
    error: 'A demonstração não pôde ser concluída neste navegador. O laboratório continua disponível abaixo.',
  },
  en: {
    eyebrow: 'Quick demo · under 1 min',
    start: 'Start demo',
    stop: 'Stop',
    pause: 'Pause demo',
    resume: 'Resume demo',
    next: 'Next stage',
    again: 'Watch again',
    progress: (i, n) => `Stage ${i} of ${n}`,
    result: 'What you saw',
    error: 'The demo could not finish in this browser. The lab remains available below.',
  },
};

/** Painel da demonstração rápida (fica fixo no topo enquanto o roteiro roda) */
@Component({
  selector: 'app-quick-demo',
  template: `
    @let t = this.t();
    @let d = demo();
    <section class="qd" [class.qd-active]="d.active()" [attr.aria-label]="t.eyebrow">
      <div class="qd-head">
        <div>
          <p class="qd-eyebrow">{{ t.eyebrow }}</p>
          <h2 class="qd-title">{{ i18n.t(d.script.title) }}</h2>
        </div>
        <div class="lab-row">
          @if (d.active()) {
            <button type="button" class="btn-x btn-ghost-x" (click)="d.status() === 'running' ? d.pause() : d.resume()">{{ d.status() === 'running' ? t.pause : t.resume }}</button>
            <button type="button" class="btn-x btn-ghost-x" (click)="d.next()">{{ t.next }}</button>
            <button type="button" class="btn-x btn-ghost-x" (click)="d.stop()">{{ t.stop }}</button>
          } @else {
            <button type="button" class="btn-x btn-primary-x" (click)="d.start()">{{ d.status() === 'idle' ? t.start : t.again }}</button>
          }
        </div>
      </div>
      <div aria-live="polite">
        @switch (d.status()) {
          @case ('idle') {
            <p class="qd-text">{{ i18n.t(d.script.intro) }}</p>
          }
          @case ('done') {
            <p class="qd-text"><strong>{{ t.result }}:</strong> {{ i18n.t(d.script.conclusion) }}</p>
          }
          @case ('error') {
            <p class="lab-error">{{ t.error }}</p>
          }
          @default {
            @if (d.step(); as s) {
              <p class="qd-text"><span class="qd-count">{{ t.progress(d.index() + 1, d.script.steps.length) }}</span> {{ i18n.t(s.text) }}</p>
            }
          }
        }
      </div>
      @if (d.active()) {
        <div class="qd-bar" aria-hidden="true"><span [style.width.%]="((d.index() + 1) / d.script.steps.length) * 100"></span></div>
      }
    </section>
  `,
  styles: `
    :host{display:block;margin-bottom:20px}
    :host:has(.qd-active){position:sticky;top:calc(var(--header-h) + 6px);z-index:5}
    .qd{display:grid;gap:8px;padding:14px 18px;border:1px solid var(--accent-border);border-left:4px solid var(--accent);border-radius:var(--radius);background:var(--surface);box-shadow:var(--shadow-sm)}
    .qd-active{box-shadow:var(--shadow-lg)}
    .qd-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 16px}
    .qd-eyebrow{margin:0;font:600 .74rem var(--font-mono);color:var(--accent)}
    .qd-title{margin:2px 0 0;font-size:1.05rem;color:var(--heading)}
    .qd-text{margin:0;font-size:.95rem;color:var(--text)}
    .qd-count{margin-right:6px;font:600 .78rem var(--font-mono);color:var(--text-soft)}
    .qd-bar{height:4px;border-radius:4px;background:var(--surface-2);overflow:hidden}
    .qd-bar span{display:block;height:100%;background:var(--accent);transition:width .3s var(--ease)}
    @media (max-width:600px){.qd-active{padding:10px 12px}.qd-active .qd-eyebrow{display:none}}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuickDemoComponent {
  readonly i18n = inject(I18nService);
  readonly t = labText(TEXT);
  readonly demo = input.required<QuickDemo>();

  constructor() {
    // Traz a região destacada para a tela depois que o laboratório aplicou a classe .lab-hot
    effect((onCleanup) => {
      if (!this.demo().hot()) return;
      const timer = setTimeout(() => document.querySelector('.lab-page .lab-hot')?.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' }), 60);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
