import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

/**
 * Heatmap acessível: uma tabela de verdade (cabeçalhos de linha e coluna, valores em texto), com a cor
 * como reforço. Células clicáveis selecionam a linha (por teclado também). Valores −∞ aparecem como “−∞”.
 */
@Component({
  selector: 'app-heatmap',
  template: `
    <div class="lab-scroll hm-wrap" tabindex="0" role="region" [attr.aria-label]="caption()">
      <table class="hm">
        <caption>{{ caption() }}</caption>
        <thead>
          <tr>
            <th scope="col"><span class="visually-hidden">{{ corner() }}</span></th>
            @for (c of cols(); track $index) {
              <th scope="col" [class.hm-sel]="$index === selectedCol()">{{ c }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of matrix(); track i; let i = $index) {
            <tr [class.hm-row]="i === selectedRow()">
              <th scope="row">
                @if (selectable()) {
                  <button type="button" class="hm-pick" [attr.aria-pressed]="i === selectedRow()" (click)="pick.emit(i)">{{ rows()[i] }}</button>
                } @else {
                  {{ rows()[i] }}
                }
              </th>
              @for (v of row; track j; let j = $index) {
                <td [style.--hm]="shade(v)" [class.hm-masked]="!isFinite(v)" [class.hm-sel]="j === selectedCol()" [title]="rows()[i] + ' → ' + cols()[j] + ': ' + fmt(v)">{{ fmt(v) }}</td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    .hm-wrap{position:relative;max-width:100%}
    .hm{border-collapse:separate;border-spacing:2px;font:12px var(--font-mono)}
    .hm caption{caption-side:top;text-align:left;padding:0 0 4px;font:600 .82rem var(--font);color:var(--heading)}
    .hm th{padding:2px 6px;font-weight:600;color:var(--text-soft);white-space:nowrap;max-width:120px;overflow:hidden;text-overflow:ellipsis}
    .hm td{min-width:42px;padding:4px 6px;text-align:right;border-radius:4px;color:var(--heading);background:color-mix(in srgb,var(--accent) var(--hm,0%),var(--surface-2))}
    .hm td.hm-masked{background:repeating-linear-gradient(45deg,var(--surface-2),var(--surface-2) 4px,var(--surface) 4px,var(--surface) 8px);color:var(--text-soft)}
    .hm tr.hm-row td{outline:2px solid var(--accent);outline-offset:-1px}
    .hm .hm-sel{text-decoration:underline}
    .hm-pick{padding:1px 6px;border:1px solid var(--border-strong);border-radius:4px;background:var(--surface);color:var(--heading);font:inherit;cursor:pointer}
    .hm-pick[aria-pressed='true']{border-color:var(--accent);background:var(--accent-soft)}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeatmapComponent {
  readonly matrix = input.required<readonly (readonly number[])[]>();
  readonly rowLabels = input<readonly string[]>([]);
  readonly colLabels = input<readonly string[]>([]);
  readonly caption = input('');
  readonly corner = input('');
  readonly digits = input(2);
  readonly selectedRow = input(-1);
  readonly selectedCol = input(-1);
  readonly selectable = input(false);
  /** Escala da cor: [min, max]; padrão = mínimo e máximo finitos da matriz */
  readonly range = input<[number, number] | null>(null);
  readonly pick = output<number>();

  readonly rows = computed(() => this.matrix().map((_, i) => this.rowLabels()[i] ?? String(i + 1)));
  readonly cols = computed(() => (this.matrix()[0] ?? []).map((_, j) => this.colLabels()[j] ?? String(j + 1)));
  private readonly bounds = computed(() => {
    const r = this.range();
    if (r) return r;
    const all = this.matrix().flat().filter((v) => Number.isFinite(v));
    return [Math.min(0, ...all), Math.max(0, ...all)] as [number, number];
  });

  isFinite = (v: number) => Number.isFinite(v);
  fmt = (v: number) => (Number.isFinite(v) ? v.toFixed(this.digits()) : v < 0 ? '−∞' : '∞');

  /** Intensidade 0–45% (o texto continua legível nos temas claro, escuro e de alto contraste) */
  shade(v: number): string {
    if (!Number.isFinite(v)) return '0%';
    const [min, max] = this.bounds();
    const span = max - min || 1;
    return `${Math.round(((v - min) / span) * 45)}%`;
  }
}
