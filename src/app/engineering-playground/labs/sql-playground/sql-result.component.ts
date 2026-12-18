import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { labText } from '../../shared/lab-text';
import { SQL_TEXT } from './sql.content';
import { ROW_SCAN_CAP, ResultSet } from './sql.engine';

/** Grade de resultados: cabeçalho fixo, NULL destacado, números alinhados à direita */
@Component({
  selector: 'app-sql-result',
  template: `
    @let s = set();
    @let tx = t();
    <p class="sr-meta">
      <strong>{{ caption() }}</strong> · {{ tx.rows(s.total) }}
      @if (s.truncated) {
        <span> · {{ tx.truncated(s.rows.length, s.total >= cap ? tx.capped : '' + s.total) }}</span>
      }
    </p>
    <div class="sr-scroll" tabindex="0" role="region" [attr.aria-label]="caption()">
      <table class="sr-table">
        <thead>
          <tr>
            <th scope="col" class="sr-n">#</th>
            @for (c of s.columns; track $index) {
              <th scope="col">{{ c }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of s.rows; track $index; let i = $index) {
            <tr>
              <td class="sr-n">{{ i + 1 }}</td>
              @for (v of row; track $index) {
                @if (v === null) {
                  <td class="sr-null">{{ tx.nullValue }}</td>
                } @else {
                  <td [class.sr-num]="isNumber(v)">{{ v }}</td>
                }
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    :host{display:grid;gap:6px;min-width:0}
    .sr-meta{margin:0;font-size:.85rem;color:var(--text-soft)}
    .sr-meta strong{color:var(--heading)}
    .sr-scroll{max-height:22rem;overflow:auto;border:1px solid var(--border);border-radius:var(--radius)}
    .sr-scroll:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
    .sr-table{width:100%;border-collapse:collapse;font:.82rem var(--font-mono)}
    th,td{padding:5px 10px;border-bottom:1px solid var(--border);text-align:left;white-space:nowrap}
    th{position:sticky;top:0;background:var(--surface-2);color:var(--heading)}
    .sr-n{color:var(--text-soft);text-align:right;width:1%}
    .sr-num{text-align:right}
    .sr-null{color:var(--text-soft);font-style:italic}
    tbody tr:hover td{background:var(--accent-soft)}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SqlResultComponent {
  readonly t = labText(SQL_TEXT);
  readonly set = input.required<ResultSet>();
  readonly title = input<string | null>(null);
  readonly cap = ROW_SCAN_CAP;
  readonly caption = computed(() => this.title() ?? this.t().resultTitle(1, 1));
  isNumber(v: unknown): boolean {
    return typeof v === 'number';
  }
}
