import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

export interface ChartSeries {
  label: string;
  values: readonly number[];
  /** Posição na paleta categórica (cor fixa por série, nunca pela ordem) */
  slot: 1 | 2;
  /** Codificação secundária (além da cor) */
  dashed?: boolean;
}

const W = 340;
const H = 170;
const PAD = { left: 44, right: 64, top: 12, bottom: 26 };

/** Teto "redondo" para o eixo (1, 2 ou 5 × 10^n) */
function niceMax(value: number): number {
  if (value <= 0) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(value)));
  for (const m of [1, 2, 5, 10]) if (m * exp >= value) return m * exp;
  return 10 * exp;
}

const format = (v: number) => (Math.abs(v) >= 100 ? Math.round(v).toString() : v.toFixed(Math.abs(v) >= 10 ? 1 : 2));

/**
 * Gráfico de linhas em SVG com dados reais do treino: um único eixo y, rótulos diretos
 * no fim das linhas, crosshair com leitura de todas as séries (mouse e teclado) e
 * tabela com os mesmos valores.
 */
@Component({
  selector: 'app-evolution-chart',
  template: `
    @let s = scales();
    <figure class="ec">
      <figcaption class="ec-title">{{ title() }}</figcaption>
      @if (series().length > 1) {
        <ul class="ec-legend">
          @for (item of series(); track item.label) {
            <li><svg width="18" height="6" aria-hidden="true"><line x1="0" y1="3" x2="18" y2="3" [class]="'ec-s' + item.slot" [attr.stroke-dasharray]="item.dashed ? '4 3' : null" /></svg>{{ item.label }}</li>
          }
        </ul>
      }
      @if (count() === 0) {
        <p class="ec-empty">{{ emptyText() }}</p>
      } @else {
        <svg
          class="ec-plot"
          [attr.viewBox]="'0 0 ' + width + ' ' + height"
          role="img"
          tabindex="0"
          [attr.aria-label]="summary()"
          (pointermove)="pointer($event)"
          (pointerleave)="hover.set(null)"
          (keydown)="key($event)"
          (blur)="hover.set(null)"
        >
          @for (tick of s.ticks; track tick) {
            <line class="ec-grid" [attr.x1]="pad.left" [attr.x2]="width - pad.right" [attr.y1]="s.y(tick)" [attr.y2]="s.y(tick)" />
            <text class="ec-axis" [attr.x]="pad.left - 6" [attr.y]="s.y(tick) + 3" text-anchor="end">{{ formatValue(tick) }}</text>
          }
          <text class="ec-axis" [attr.x]="pad.left" [attr.y]="height - 6">{{ xLabel() }} {{ first() }}</text>
          <text class="ec-axis" [attr.x]="width - pad.right" [attr.y]="height - 6" text-anchor="end">{{ last() }}</text>
          @for (item of series(); track item.label) {
            <path [class]="'ec-line ec-s' + item.slot" [attr.d]="path(item.values)" [attr.stroke-dasharray]="item.dashed ? '5 4' : null" />
            @let end = item.values.length - 1;
            <circle [class]="'ec-dot ec-f' + item.slot" [attr.cx]="s.x(end)" [attr.cy]="s.y(item.values[end])" r="3" />
          }
          @for (label of endLabels(); track label.text) {
            <text class="ec-end" [attr.x]="width - pad.right + 6" [attr.y]="label.y + 3">{{ label.text }}</text>
          }
          @let h = hover();
          @if (h !== null) {
            <line class="ec-cross" [attr.x1]="s.x(h)" [attr.x2]="s.x(h)" [attr.y1]="pad.top" [attr.y2]="height - pad.bottom" />
            @for (item of series(); track item.label) {
              <circle [class]="'ec-dot ec-f' + item.slot" [attr.cx]="s.x(h)" [attr.cy]="s.y(item.values[h])" r="4" />
            }
          }
        </svg>
        <p class="ec-readout" aria-live="polite">
          @if (h !== null) {
            <span>{{ xLabel() }} {{ labels()[h] }}</span>
            @for (item of series(); track item.label) {
              <span><svg width="12" height="4" aria-hidden="true"><line x1="0" y1="2" x2="12" y2="2" [class]="'ec-s' + item.slot" /></svg><strong>{{ formatValue(item.values[h]) }}</strong> {{ item.label }}</span>
            }
          } @else {
            <span class="ec-hint">{{ hint() }}</span>
          }
        </p>
        <details class="ec-table">
          <summary>{{ tableLabel() }}</summary>
          <div class="ec-table-wrap" tabindex="0" role="region" [attr.aria-label]="title()">
            <table>
              <thead>
                <tr>
                  <th scope="col">{{ xLabel() }}</th>
                  @for (item of series(); track item.label) {
                    <th scope="col">{{ item.label }}</th>
                  }
                </tr>
              </thead>
              <tbody>
                @for (label of labels(); track $index; let i = $index) {
                  <tr>
                    <th scope="row">{{ label }}</th>
                    @for (item of series(); track item.label) {
                      <td>{{ formatValue(item.values[i]) }}</td>
                    }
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
    .ec {
      --s1: #257de0;
      --s2: #f47230;
      display: grid;
      gap: 6px;
      margin: 0;
      min-width: 0;
    }
    :host-context([data-bs-theme='dark']) .ec {
      --s1: #338ced;
      --s2: #e76624;
    }
    .ec-title {
      font: 600 0.8rem var(--font-mono);
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--heading);
    }
    .ec-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 14px;
      margin: 0;
      padding: 0;
      list-style: none;
      font-size: 0.8rem;
      color: var(--text);
    }
    .ec-legend li {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .ec-plot {
      width: 100%;
      height: auto;
      overflow: visible;
      border-radius: var(--radius-sm);
      touch-action: pan-y;
    }
    .ec-plot:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
    .ec-grid {
      stroke: var(--border);
      stroke-width: 1;
    }
    .ec-axis,
    .ec-end {
      font: 500 9px var(--font-mono);
      fill: var(--text-soft);
    }
    .ec-end {
      fill: var(--heading);
    }
    .ec-line {
      fill: none;
      stroke-width: 2;
      stroke-linejoin: round;
      stroke-linecap: round;
    }
    .ec-s1 {
      stroke: var(--s1);
      stroke-width: 2;
    }
    .ec-s2 {
      stroke: var(--s2);
      stroke-width: 2;
    }
    .ec-f1 {
      fill: var(--s1);
      stroke: var(--surface);
      stroke-width: 2;
    }
    .ec-f2 {
      fill: var(--s2);
      stroke: var(--surface);
      stroke-width: 2;
    }
    .ec-cross {
      stroke: var(--text-soft);
      stroke-width: 1;
    }
    .ec-readout {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 12px;
      min-height: 1.4em;
      margin: 0;
      font-size: 0.8rem;
      color: var(--text-soft);
    }
    .ec-readout span {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .ec-readout strong {
      color: var(--heading);
      font-family: var(--font-mono);
    }
    .ec-empty {
      margin: 0;
      padding: 24px 8px;
      text-align: center;
      color: var(--text-soft);
      font-size: 0.85rem;
    }
    .ec-table summary {
      cursor: pointer;
      font-size: 0.8rem;
      color: var(--accent);
    }
    .ec-table-wrap {
      max-height: 200px;
      overflow: auto;
    }
    .ec-table table {
      width: 100%;
      border-collapse: collapse;
      font: 0.78rem var(--font-mono);
    }
    .ec-table th,
    .ec-table td {
      padding: 3px 6px;
      border-bottom: 1px solid var(--border);
      text-align: right;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EvolutionChartComponent {
  readonly title = input.required<string>();
  readonly series = input.required<readonly ChartSeries[]>();
  /** Rótulos do eixo x (números das gerações) */
  readonly labels = input.required<readonly number[]>();
  readonly xLabel = input('');
  readonly emptyText = input('');
  readonly tableLabel = input('');
  readonly hint = input('');

  readonly width = W;
  readonly height = H;
  readonly pad = PAD;
  readonly hover = signal<number | null>(null);

  readonly count = computed(() => this.labels().length);
  readonly first = computed(() => this.labels()[0] ?? '');
  readonly last = computed(() => this.labels()[this.count() - 1] ?? '');

  readonly scales = computed(() => {
    const n = this.count();
    const max = niceMax(Math.max(0, ...this.series().flatMap((s) => s.values)));
    const plotW = W - PAD.left - PAD.right;
    const plotH = H - PAD.top - PAD.bottom;
    return {
      max,
      ticks: [0, max / 2, max],
      x: (i: number) => PAD.left + (n <= 1 ? plotW / 2 : (i / (n - 1)) * plotW),
      y: (v: number) => PAD.top + plotH - (Math.max(0, v) / max) * plotH,
    };
  });

  /** Rótulos diretos no fim das linhas, afastados quando ficariam sobrepostos */
  readonly endLabels = computed(() => {
    const s = this.scales();
    const last = this.count() - 1;
    // Uma série: o título já a identifica, o rótulo final mostra só o valor
    const single = this.series().length === 1;
    const labels = this.series().map((item) => ({ text: single ? format(item.values[last]) : `${format(item.values[last])} ${item.label}`, y: s.y(item.values[last]) }));
    labels.sort((a, b) => a.y - b.y);
    for (let i = 1; i < labels.length; i++) if (labels[i].y - labels[i - 1].y < 11) labels[i].y = labels[i - 1].y + 11;
    return labels;
  });

  readonly summary = computed(() => {
    const last = this.count() - 1;
    const parts = this.series().map((s) => `${s.label}: ${format(s.values[last])}`);
    return `${this.title()}. ${this.xLabel()} ${this.first()}–${this.last()}. ${parts.join('; ')}.`;
  });

  formatValue(v: number): string {
    return format(v);
  }

  path(values: readonly number[]): string {
    const s = this.scales();
    return values.map((v, i) => `${i ? 'L' : 'M'}${s.x(i).toFixed(1)},${s.y(v).toFixed(1)}`).join('');
  }

  pointer(event: PointerEvent): void {
    const svg = event.currentTarget as SVGSVGElement;
    const rect = svg.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * W;
    const n = this.count();
    const ratio = (x - PAD.left) / (W - PAD.left - PAD.right);
    this.hover.set(Math.max(0, Math.min(n - 1, Math.round(ratio * (n - 1)))));
  }

  key(event: KeyboardEvent): void {
    const n = this.count();
    const current = this.hover() ?? n - 1;
    const moves: Record<string, number> = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: n - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    this.hover.set(Math.max(0, Math.min(n - 1, moves[event.key])));
  }
}
