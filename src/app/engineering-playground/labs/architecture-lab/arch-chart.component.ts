import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

const W = 320;
const H = 120;
const PAD = { l: 34, r: 10, t: 12, b: 20 };

/** Escala "bonita" para o topo do eixo Y */
function niceMax(v: number): number {
  if (!(v > 0)) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const m = v / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}

/**
 * Série temporal única (um eixo, sem legenda): linha de 2 px, grade discreta e camada de
 * hover com linha-guia e valor. Os dados completos ficam numa tabela ao lado (acessibilidade).
 */
@Component({
  selector: 'app-arch-chart',
  template: `
    <figure class="ac">
      <figcaption>{{ title() }}</figcaption>
      <svg [attr.viewBox]="'0 0 ' + w + ' ' + h" role="img" [attr.aria-label]="summary()" (pointermove)="hover($event)" (pointerleave)="hovered.set(null)">
        @for (g of grid(); track g.y) {
          <line [attr.x1]="pad.l" [attr.x2]="w - pad.r" [attr.y1]="g.y" [attr.y2]="g.y" class="ac-grid" />
          <text [attr.x]="pad.l - 5" [attr.y]="g.y + 3" class="ac-tick ac-y">{{ g.label }}</text>
        }
        @if (path()) {
          <path [attr.d]="path()" class="ac-line" />
        }
        @if (xLabels(); as xl) {
          <text [attr.x]="pad.l" [attr.y]="h - 5" class="ac-tick">{{ xl[0] }}</text>
          <text [attr.x]="w - pad.r" [attr.y]="h - 5" class="ac-tick ac-end">{{ xl[1] }}</text>
        }
        @if (point(); as p) {
          <line [attr.x1]="p.x" [attr.x2]="p.x" [attr.y1]="pad.t" [attr.y2]="h - pad.b" class="ac-cross" />
          <circle [attr.cx]="p.x" [attr.cy]="p.y" r="4" class="ac-pt" />
          <g [attr.transform]="'translate(' + p.tx + ',' + (pad.t + 2) + ')'">
            <rect x="0" y="0" width="96" height="30" rx="4" class="ac-tip" />
            <text x="6" y="12" class="ac-tip-t">{{ p.time }}</text>
            <text x="6" y="25" class="ac-tip-v">{{ p.value }}</text>
          </g>
        }
      </svg>
    </figure>
  `,
  styles: `
    .ac{margin:0;min-width:0}
    figcaption{margin-bottom:4px;font-size:.8rem;font-weight:600;color:var(--heading)}
    svg{display:block;width:100%;height:auto;touch-action:pan-y}
    .ac-grid{stroke:var(--border);stroke-width:1}
    .ac-tick{font:9.5px var(--font-mono);fill:var(--text-soft)}
    .ac-y{text-anchor:end}
    .ac-end{text-anchor:end}
    .ac-line{fill:none;stroke:var(--accent);stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
    .ac-cross{stroke:var(--text-soft);stroke-width:1;stroke-dasharray:3 3}
    .ac-pt{fill:var(--accent);stroke:var(--surface);stroke-width:2}
    .ac-tip{fill:var(--surface);stroke:var(--border-strong)}
    .ac-tip-t{font:9.5px var(--font-mono);fill:var(--text-soft)}
    .ac-tip-v{font:700 11px var(--font-mono);fill:var(--heading)}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArchChartComponent {
  readonly title = input.required<string>();
  /** Tempos (ms simulados) e valores, alinhados */
  readonly times = input.required<number[]>();
  readonly values = input.required<number[]>();
  readonly format = input.required<(v: number) => string>();
  readonly timeLabel = input.required<(ms: number) => string>();
  readonly summaryLabel = input.required<(last: string) => string>();

  readonly w = W;
  readonly h = H;
  readonly pad = PAD;
  readonly hovered = signal<number | null>(null);

  private readonly max = computed(() => niceMax(Math.max(0, ...this.values()) * 1.05));
  private x(i: number): number {
    const n = this.values().length;
    return PAD.l + (n <= 1 ? 0 : (i / (n - 1)) * (W - PAD.l - PAD.r));
  }
  private y(v: number): number {
    return H - PAD.b - (v / this.max()) * (H - PAD.t - PAD.b);
  }

  readonly path = computed(() => {
    const v = this.values();
    if (v.length < 2) return '';
    return v.map((val, i) => `${i ? 'L' : 'M'}${this.x(i).toFixed(1)},${this.y(val).toFixed(1)}`).join(' ');
  });

  readonly grid = computed(() => [0, 0.5, 1].map((f) => ({ y: this.y(this.max() * f), label: this.format()(this.max() * f) })));

  readonly xLabels = computed(() => {
    const t = this.times();
    return t.length >= 2 ? [this.timeLabel()(t[0]), this.timeLabel()(t[t.length - 1])] : null;
  });

  readonly summary = computed(() => {
    const v = this.values();
    return this.summaryLabel()(v.length ? this.format()(v[v.length - 1]) : '—');
  });

  readonly point = computed(() => {
    const i = this.hovered();
    const v = this.values();
    if (i === null || i >= v.length) return null;
    const x = this.x(i);
    return { x, y: this.y(v[i]), tx: x + 102 > W ? x - 102 : x + 6, time: this.timeLabel()(this.times()[i]), value: this.format()(v[i]) };
  });

  hover(e: PointerEvent): void {
    const n = this.values().length;
    if (n < 2) return;
    const box = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    const sx = ((e.clientX - box.left) / box.width) * W;
    const i = Math.round(((sx - PAD.l) / (W - PAD.l - PAD.r)) * (n - 1));
    this.hovered.set(Math.max(0, Math.min(n - 1, i)));
  }
}
