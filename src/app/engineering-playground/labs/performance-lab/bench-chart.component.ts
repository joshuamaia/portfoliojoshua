import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { labText } from '../../shared/lab-text';
import { PERF_TEXT } from './performance.content';

export interface ChartRow {
  name: string;
  value: number;
  label: string;
  samples: number[];
}

/** Barras horizontais (uma medida, um eixo a partir do zero) com os pontos de cada amostra */
@Component({
  selector: 'app-bench-chart',
  template: `
    @for (r of scaled(); track r.name) {
      <div class="bc-row" role="img" [attr.aria-label]="t().chartLabel(r.name, r.label)">
        <span class="bc-name">{{ r.name }}</span><span class="bc-value">{{ r.label }}</span>
        <span class="bc-track"><span class="bc-bar" [style.width.%]="r.width"></span>@for (d of r.dots; track $index) {<i [style.left.%]="d"></i>}</span>
      </div>
    }
  `,
  styles: `
    :host{display:grid;gap:12px}
    .bc-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 12px;font-size:.88rem}
    .bc-name{font-weight:600;color:var(--heading)}
    .bc-value{font:700 .88rem var(--font-mono);color:var(--heading)}
    .bc-track{position:relative;flex:0 0 100%;height:16px;border-bottom:1px solid var(--border)}
    .bc-bar{position:absolute;inset:2px auto 2px 0;min-width:2px;border-radius:0 4px 4px 0;background:var(--accent)}
    i{position:absolute;top:4px;width:8px;height:8px;margin-left:-4px;border:2px solid var(--surface);border-radius:50%;background:var(--accent-2);box-sizing:content-box;translate:0 -2px}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BenchChartComponent {
  readonly t = labText(PERF_TEXT);
  readonly rows = input.required<ChartRow[]>();
  readonly scaled = computed(() => {
    // Amostras isoladas muito acima não devem esmagar as barras: o eixo vai até a maior mediana ou p95
    const top = Math.max(...this.rows().flatMap((r) => [r.value, ...[...r.samples].sort((a, b) => a - b).slice(0, Math.ceil(r.samples.length * 0.95))]), Number.MIN_VALUE);
    return this.rows().map((r) => ({ ...r, width: (r.value / top) * 100, dots: r.samples.filter((s) => s <= top).map((s) => (s / top) * 100) }));
  });
}
