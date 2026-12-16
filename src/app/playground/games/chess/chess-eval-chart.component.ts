import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { formatEval } from './chess.format';

const W = 340;
const H = 150;
const PAD = { left: 40, right: 12, top: 10, bottom: 22 };
/** Valores além de ±10 peões (inclusive mates) ficam no limite do gráfico */
const CLAMP = 1000;

export interface EvalPoint {
  label: string;
  /** Centipeões do ponto de vista das brancas (mate codificado) */
  value: number;
}

/**
 * Avaliação ao longo da partida: acima de zero favorece as brancas, abaixo as pretas.
 * Uma única série com linha de base em zero; leitura por mouse/teclado e tabela com
 * os mesmos valores. Valores em centipeões — não são probabilidades de vitória.
 */
@Component({
  selector: 'app-chess-eval-chart',
  template: `
    @let s = scales();
    <figure class="ev">
      <figcaption class="ev-title">{{ title() }}</figcaption>
      @if (!points().length) {
        <p class="ev-empty">{{ emptyText() }}</p>
      } @else {
        <svg
          class="ev-plot"
          [attr.viewBox]="'0 0 ' + w + ' ' + h"
          role="img"
          tabindex="0"
          [attr.aria-label]="summary()"
          (pointermove)="pointer($event)"
          (pointerleave)="hover.set(null)"
          (keydown)="key($event)"
          (blur)="hover.set(null)"
        >
          @for (tick of ticks; track tick) {
            <line [class]="tick === 0 ? 'ev-zero' : 'ev-grid'" [attr.x1]="pad.left" [attr.x2]="w - pad.right" [attr.y1]="s.y(tick)" [attr.y2]="s.y(tick)" />
            <text class="ev-axis" [attr.x]="pad.left - 5" [attr.y]="s.y(tick) + 3" text-anchor="end">{{ tick === 0 ? '0' : (tick > 0 ? '+' : '−') + Math.abs(tick / 100) }}</text>
          }
          <path class="ev-area" [attr.d]="area()" />
          <path class="ev-line" [attr.d]="line()" />
          <text class="ev-axis" [attr.x]="pad.left" [attr.y]="h - 6">{{ points()[0].label }}</text>
          <text class="ev-axis" [attr.x]="w - pad.right" [attr.y]="h - 6" text-anchor="end">{{ points()[points().length - 1].label }}</text>
          @let i = hover();
          @if (i !== null) {
            <line class="ev-cross" [attr.x1]="s.x(i)" [attr.x2]="s.x(i)" [attr.y1]="pad.top" [attr.y2]="h - pad.bottom" />
            <circle class="ev-dot" [attr.cx]="s.x(i)" [attr.cy]="s.y(clamp(points()[i].value))" r="4" />
          }
        </svg>
        <p class="ev-readout" aria-live="polite">
          @if (hover(); as idx) {
            <span>{{ points()[idx].label }}: <strong>{{ fmt(points()[idx].value) }}</strong></span>
          } @else if (hover() === 0) {
            <span>{{ points()[0].label }}: <strong>{{ fmt(points()[0].value) }}</strong></span>
          } @else {
            <span>{{ hint() }}</span>
          }
        </p>
        <details class="ev-table">
          <summary>{{ tableLabel() }}</summary>
          <div class="ev-wrap" tabindex="0" role="region" [attr.aria-label]="title()">
            <table>
              <tbody>
                @for (p of points(); track $index) {
                  <tr>
                    <th scope="row">{{ p.label }}</th>
                    <td>{{ fmt(p.value) }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </details>
      }
    </figure>
  `,
  styles: `
    .ev {
      display: grid;
      gap: 6px;
      margin: 0;
      min-width: 0;
    }
    .ev-title {
      font: 600 0.8rem var(--font-mono);
      text-transform: uppercase;
      color: var(--heading);
    }
    .ev-plot {
      width: 100%;
      height: auto;
      touch-action: pan-y;
    }
    .ev-plot:focus-visible {
      outline: 2px solid var(--accent);
    }
    .ev-grid {
      stroke: var(--border);
    }
    .ev-zero {
      stroke: var(--text-soft);
    }
    .ev-axis {
      font: 500 9px var(--font-mono);
      fill: var(--text-soft);
    }
    .ev-line {
      fill: none;
      stroke: #257de0;
      stroke-width: 2;
      stroke-linejoin: round;
    }
    .ev-area {
      fill: #257de0;
      opacity: 0.14;
    }
    .ev-cross {
      stroke: var(--text-soft);
    }
    .ev-dot {
      fill: #257de0;
      stroke: var(--surface);
      stroke-width: 2;
    }
    .ev-readout,
    .ev-empty {
      margin: 0;
      font-size: 0.8rem;
      color: var(--text-soft);
    }
    .ev-readout strong {
      color: var(--heading);
      font-family: var(--font-mono);
    }
    .ev-table summary {
      cursor: pointer;
      font-size: 0.8rem;
      color: var(--accent);
    }
    .ev-wrap {
      max-height: 180px;
      overflow: auto;
      font: 0.78rem var(--font-mono);
    }
    .ev-wrap table {
      width: 100%;
      border-collapse: collapse;
    }
    .ev-wrap th,
    .ev-wrap td {
      padding: 2px 6px;
      border-bottom: 1px solid var(--border);
      text-align: right;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChessEvalChartComponent {
  readonly title = input.required<string>();
  readonly points = input.required<readonly EvalPoint[]>();
  readonly emptyText = input('');
  readonly tableLabel = input('');
  readonly hint = input('');

  readonly w = W;
  readonly h = H;
  readonly pad = PAD;
  readonly hover = signal<number | null>(null);
  readonly Math = Math;
  readonly fmt = formatEval;

  /** Escala simétrica: o zero fica sempre no meio, com teto de 1, 2, 5 ou 10 peões */
  readonly range = computed(() => {
    const max = Math.max(50, ...this.points().map((p) => Math.abs(this.clamp(p.value))));
    return [100, 200, 500, 1000].find((r) => r >= max) ?? CLAMP;
  });

  get ticks(): number[] {
    const r = this.range();
    return [-r, 0, r];
  }

  readonly scales = computed(() => {
    const n = this.points().length;
    const r = this.range();
    const plotW = W - PAD.left - PAD.right;
    const plotH = H - PAD.top - PAD.bottom;
    return {
      x: (i: number) => PAD.left + (n <= 1 ? plotW / 2 : (i / (n - 1)) * plotW),
      y: (v: number) => PAD.top + plotH / 2 - (v / r) * (plotH / 2),
    };
  });

  readonly line = computed(() => {
    const s = this.scales();
    return this.points()
      .map((p, i) => `${i ? 'L' : 'M'}${s.x(i).toFixed(1)},${s.y(this.clamp(p.value)).toFixed(1)}`)
      .join('');
  });

  readonly area = computed(() => {
    const s = this.scales();
    const pts = this.points();
    if (!pts.length) return '';
    return `${this.line()}L${s.x(pts.length - 1).toFixed(1)},${s.y(0).toFixed(1)}L${s.x(0).toFixed(1)},${s.y(0).toFixed(1)}Z`;
  });

  readonly summary = computed(() => {
    const pts = this.points();
    const last = pts[pts.length - 1];
    return `${this.title()}: ${pts.length} · ${last ? `${last.label} ${formatEval(last.value)}` : ''}`;
  });

  clamp(v: number): number {
    return Math.max(-CLAMP, Math.min(CLAMP, v));
  }

  pointer(event: PointerEvent): void {
    const rect = (event.currentTarget as SVGSVGElement).getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * W;
    const n = this.points().length;
    const ratio = (x - PAD.left) / (W - PAD.left - PAD.right);
    this.hover.set(Math.max(0, Math.min(n - 1, Math.round(ratio * (n - 1)))));
  }

  key(event: KeyboardEvent): void {
    const n = this.points().length;
    const current = this.hover() ?? n - 1;
    const moves: Record<string, number> = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: n - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    this.hover.set(Math.max(0, Math.min(n - 1, moves[event.key])));
  }
}
