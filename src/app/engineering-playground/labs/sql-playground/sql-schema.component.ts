import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { labText } from '../../shared/lab-text';
import { SQL_TEXT } from './sql.content';
import { TableInfo } from './sql.engine';
import { TABLE_ORDER } from './sql.seed';

/** Explorador do esquema lido do próprio SQLite (sqlite_master + PRAGMA table_info/foreign_key_list) */
@Component({
  selector: 'app-sql-schema',
  template: `
    @let tx = t();
    <ul class="ss-list">
      @for (tb of ordered(); track tb.name) {
        <li>
          <details>
            <summary><code>{{ tb.name }}</code> <small>{{ tx.tableRows(tb.rows) }}</small></summary>
            <table class="ss-cols">
              <caption class="visually-hidden">{{ tb.name }}</caption>
              <thead>
                <tr>
                  <th scope="col">{{ tx.column }}</th>
                  <th scope="col">{{ tx.type }}</th>
                  <th scope="col">{{ tx.keys }}</th>
                </tr>
              </thead>
              <tbody>
                @for (c of tb.columns; track c.name) {
                  <tr>
                    <td><code>{{ c.name }}</code></td>
                    <td>{{ c.type }}</td>
                    <td>
                      @if (c.pk) {
                        <span class="ss-key">PK</span>
                      }
                      @if (fkOf(tb, c.name); as fk) {
                        <span class="ss-key ss-fk">FK → {{ fk }}</span>
                      }
                      @if (c.notNull && !c.pk) {
                        <span class="ss-nn">NOT NULL</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
            <button type="button" class="btn-x btn-ghost-x" (click)="query.emit('SELECT *\nFROM ' + tb.name + '\nLIMIT 20;')">{{ tx.selectTop }}</button>
          </details>
        </li>
      }
    </ul>
    @if (relations().length) {
      <h3 class="lab-h">{{ tx.relations }}</h3>
      <ul class="ss-rel">
        @for (r of relations(); track r) {
          <li>{{ r }}</li>
        }
      </ul>
    }
  `,
  styles: `
    :host{display:grid;gap:10px}
    .ss-list,.ss-rel{display:grid;gap:6px;margin:0;padding:0;list-style:none}
    details{border:1px solid var(--border);border-radius:var(--radius);padding:6px 10px}
    summary{cursor:pointer;color:var(--heading)}
    summary small{margin-left:6px;color:var(--text-soft)}
    details[open]{display:grid;gap:8px}
    details .btn-x{justify-self:start}
    .ss-cols{width:100%;table-layout:fixed;border-collapse:collapse;font-size:.8rem}
    .ss-cols td{overflow-wrap:anywhere}
    .ss-cols th,.ss-cols td{padding:3px 6px;border-bottom:1px solid var(--border);text-align:left;vertical-align:top}
    .ss-cols th{color:var(--text-soft);font-weight:600}
    .ss-key,.ss-nn{display:inline-block;margin:1px 4px 1px 0;padding:0 5px;border-radius:4px;font:700 .7rem var(--font-mono)}
    .ss-key{background:var(--accent-soft);color:var(--heading)}
    .ss-fk{background:var(--success-soft)}
    .ss-nn{border:1px solid var(--border-strong);color:var(--text-soft)}
    .ss-rel{font:.8rem var(--font-mono);color:var(--text)}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SqlSchemaComponent {
  readonly t = labText(SQL_TEXT);
  readonly tables = input.required<TableInfo[]>();
  /** SQL sugerido para abrir no editor */
  readonly query = output<string>();

  /** Tabelas do modelo na ordem do domínio; tabelas criadas pelo usuário vão para o fim */
  readonly ordered = computed(() => {
    const rank = (n: string) => {
      const i = (TABLE_ORDER as readonly string[]).indexOf(n);
      return i < 0 ? TABLE_ORDER.length : i;
    };
    return [...this.tables()].sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name));
  });

  readonly relations = computed(() =>
    this.ordered().flatMap((tb) => tb.foreignKeys.map((fk) => this.t().relation(tb.name, fk.from, fk.table))),
  );

  fkOf(tb: TableInfo, column: string): string | null {
    const fk = tb.foreignKeys.find((f) => f.from === column);
    return fk ? `${fk.table}.${fk.to}` : null;
  }
}
