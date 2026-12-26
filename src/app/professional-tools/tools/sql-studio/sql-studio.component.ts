import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { isArrayOf, isBoolean, isOneOf, isRecord } from '../../../engineering-playground/shared/lab-storage.service';
import { I18nService } from '../../../i18n/i18n.service';
import { CSV_MAX_ROWS, DEFAULT_CSV_WRITE, csvCell, dedupeHeaders, parseCsv } from '../../core/csv';
import { Finding, PlanNode, formatSql, lintStatement, planFindings, planTree, splitStatements, statementKind, whereColumns } from '../../core/sql-analysis';
import { CodeEditorComponent } from '../../../shared/editor/code-editor.component';
import { FileDropComponent } from '../../shared/file-drop.component';
import { MB, formatBytes, readBytes } from '../../shared/file-io';
import { ToolNotifier } from '../../shared/tool-notifier.service';
import { ToolPageComponent } from '../../shared/tool-page.component';
import { SelectValueDirective } from '../../shared/select-value.directive';
import { ToolPrefsService } from '../../shared/tool-prefs.service';
import { fill, toolPairs } from '../../shared/tool-text';
import { WorkerTask, WorkerTaskError } from '../../shared/worker-task';
import { toolsText } from '../../tools-strings';
import { EMPTY_QUERY, SQL_SAMPLES } from './sql-samples';
import { DOC, EXAMPLE_QUERIES, FINDINGS, T } from './sql-studio.content';
import { Cell, ExecOutcome, MAX_SCRIPT_LENGTH, ROW_SCAN_CAP, SchemaInfo, StatementResult, isSqliteFile } from './sql-studio.engine';
import { DbSource, PlanResult, SqlStudioJob, SqlStudioResponse } from './sql-studio.messages';

const TIMEOUTS = [5, 10, 30, 60] as const;
type TimeoutSec = (typeof TIMEOUTS)[number];
const PAGE_SIZES = [25, 50, 100] as const;
const HISTORY_MAX = 30;
const OPEN_TIMEOUT_MS = 30_000;
const SQL_FILE_LIMIT = 2 * MB;
const CSV_FILE_LIMIT = 20 * MB;
const DB_FILE_LIMIT = 64 * MB;

interface HistoryEntry {
  sql: string;
  at: number;
}

interface AnalyzedStatement {
  n: number;
  sql: string;
  kind: string;
  plan: PlanResult | null;
  tree: PlanNode[];
  findings: Finding[];
  columns: string[];
}

const isHistory = isArrayOf<HistoryEntry>((v): v is HistoryEntry => isRecord(v) && typeof v['sql'] === 'string' && (v['sql'] as string).length <= MAX_SCRIPT_LENGTH && typeof v['at'] === 'number', HISTORY_MAX);

@Component({
  selector: 'app-sql-studio',
  imports: [SelectValueDirective, NgTemplateOutlet, ToolPageComponent, CodeEditorComponent, FileDropComponent],
  templateUrl: './sql-studio.component.html',
  styleUrl: './sql-studio.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SqlStudioComponent {
  readonly i18n = inject(I18nService);
  private readonly notifier = inject(ToolNotifier);
  private readonly prefs = inject(ToolPrefsService);
  readonly t = toolPairs(T);
  readonly c = toolsText();
  readonly doc = DOC;
  readonly samples = SQL_SAMPLES;
  readonly examples = EXAMPLE_QUERIES;
  readonly findingsText = FINDINGS;
  readonly timeouts = TIMEOUTS;
  readonly pageSizes = PAGE_SIZES;
  readonly limits = { sql: SQL_FILE_LIMIT, csv: CSV_FILE_LIMIT, db: DB_FILE_LIMIT };

  private readonly task = new WorkerTask<SqlStudioJob, SqlStudioResponse>(() => new Worker(new URL('./sql-studio.worker', import.meta.url), { type: 'module' }));

  readonly status = signal<'loading' | 'ready' | 'failed'>('loading');
  readonly version = signal('3');
  readonly failure = signal('');
  readonly dbName = signal('');
  readonly sampleId = signal(SQL_SAMPLES[0].id);
  readonly schema = signal<SchemaInfo>({ tables: [], indexes: [], bytes: 0 });
  /** Fonte do banco carregado e a última cópia binária depois de alterações (para restaurar) */
  private loaded: DbSource = { kind: 'empty' };
  private snapshot: Uint8Array | null = null;
  readonly dirty = signal(false);

  readonly sql = signal(SQL_SAMPLES[0].query);
  readonly running = signal(false);
  readonly message = signal<{ kind: 'ok' | 'error'; text: string; note?: string } | null>(null);
  readonly errorLine = signal<number | null>(null);
  readonly timeoutSec = signal<TimeoutSec>(Number(this.prefs.readOption('sql-studio', 'timeout', isOneOf(TIMEOUTS.map(String)), '10')) as TimeoutSec);

  readonly outcome = signal<ExecOutcome | null>(null);
  readonly active = signal(0);
  readonly sortCol = signal<number | null>(null);
  readonly sortDir = signal<1 | -1>(1);
  readonly search = signal('');
  readonly page = signal(0);
  readonly pageSize = signal<number>(25);

  readonly analysis = signal<AnalyzedStatement[] | null>(null);
  readonly analyzing = signal(false);

  readonly keepHistory = signal(this.prefs.readOption('sql-studio', 'keepHistory', isBoolean, false));
  readonly history = signal<HistoryEntry[]>(this.keepHistory() ? this.prefs.readOption('sql-studio', 'history', isHistory, []) : []);

  readonly csvTable = signal('');
  readonly csvReplace = signal(true);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.task.dispose());
    afterNextRender(() => void this.open({ kind: 'script', sql: SQL_SAMPLES[0].sql() }, this.i18n.t(SQL_SAMPLES[0].name)));
  }

  // ----- Banco -----
  private async open(source: DbSource, name: string, quiet = false): Promise<boolean> {
    const t = this.t();
    this.running.set(true);
    try {
      // a cópia enviada é transferida ao worker; a original fica aqui para restaurações
      const sent: DbSource = source.kind === 'bytes' ? { kind: 'bytes', bytes: source.bytes.slice() } : source;
      const res = await this.task.run({ type: 'open', source: sent, wasmUrl: new URL('assets/sqljs/sql-wasm-browser.wasm', document.baseURI).href }, OPEN_TIMEOUT_MS, sent.kind === 'bytes' ? [sent.bytes.buffer] : []);
      if (!res.ok) {
        if (this.status() === 'loading') this.fail(res.message);
        else this.message.set({ kind: 'error', text: fill(t.dbOpenFailed, { name, msg: res.message }) });
        return false;
      }
      if (res.type !== 'opened') return false;
      this.loaded = source;
      this.snapshot = null;
      this.dirty.set(false);
      this.schema.set(res.schema);
      this.version.set(res.version);
      this.dbName.set(name);
      this.status.set('ready');
      if (!quiet) this.message.set({ kind: 'ok', text: fill(t.opened, { name, ms: this.ms(res.ms) }) });
      return true;
    } catch (e) {
      if (this.status() === 'loading') this.fail(e instanceof WorkerTaskError ? e.kind : String(e));
      else this.message.set({ kind: 'error', text: fill(t.dbOpenFailed, { name, msg: e instanceof WorkerTaskError ? e.kind : String(e) }) });
      return false;
    } finally {
      this.running.set(false);
    }
  }

  private fail(msg: string): void {
    this.status.set('failed');
    this.failure.set(fill(this.t().engineFailed, { msg }));
  }

  private confirmReplace(): boolean {
    return !this.dirty() || typeof confirm !== 'function' || confirm(this.t().confirmReplace);
  }

  async loadSample(): Promise<void> {
    if (!this.confirmReplace()) return;
    const id = this.sampleId();
    if (id === 'empty') {
      if (await this.open({ kind: 'empty' }, this.t().emptyDb)) this.setSql(EMPTY_QUERY);
      return;
    }
    const s = SQL_SAMPLES.find((x) => x.id === id);
    if (s && (await this.open({ kind: 'script', sql: s.sql() }, this.i18n.t(s.name)))) this.setSql(s.query);
  }

  async resetEnv(): Promise<void> {
    if (!this.confirmReplace()) return;
    this.outcome.set(null);
    this.analysis.set(null);
    this.errorLine.set(null);
    await this.open(this.loaded, this.dbName());
  }

  /** Depois de interromper: volta à última cópia salva (ou ao banco carregado) */
  private async restore(): Promise<void> {
    const t = this.t();
    const hadChanges = this.dirty();
    const snap = this.snapshot;
    const loaded = this.loaded;
    const name = this.dbName();
    if (snap) {
      await this.open({ kind: 'bytes', bytes: snap }, name, true);
      // open() redefine loaded/snapshot: mantém a origem real e a cópia
      this.loaded = loaded;
      this.snapshot = snap;
      this.dirty.set(true);
    } else {
      await this.open(loaded, name, true);
      if (hadChanges) this.message.update((m) => (m ? { ...m, note: t.restoredLoaded } : m));
    }
  }

  // ----- Execução -----
  setSql(v: string): void {
    this.sql.set(v);
    this.errorLine.set(null);
  }

  setTimeoutSec(v: string): void {
    const n = Number(v) as TimeoutSec;
    if (!TIMEOUTS.includes(n)) return;
    this.timeoutSec.set(n);
    this.prefs.writeOption('sql-studio', 'timeout', String(n));
  }

  async run(): Promise<void> {
    const sql = this.sql();
    if (!sql.trim() || this.status() !== 'ready' || this.running()) return;
    const t = this.t();
    this.running.set(true);
    this.message.set(null);
    this.errorLine.set(null);
    this.remember(sql);
    try {
      const res = await this.task.run({ type: 'exec', sql }, this.timeoutSec() * 1000);
      if (!res.ok) {
        this.message.set({ kind: 'error', text: res.message });
        return;
      }
      if (res.type !== 'exec') return;
      const o = res.outcome;
      this.schema.set(res.schema);
      if (o.mutated) {
        this.dirty.set(true);
        this.snapshot = res.snapshot;
      }
      this.outcome.set(o);
      const sets = o.results.filter((r) => r.columns.length);
      this.active.set(Math.max(0, sets.length - 1));
      this.resetView();
      const summary = fill(t.executed, { n: o.statements, ms: this.ms(o.ms), changes: o.changes.toLocaleString(this.i18n.lang()) });
      if (o.error) {
        this.message.set({ kind: 'error', text: fill(t.sqlError, { n: o.error.at + 1, msg: o.error.message }), note: o.error.at > 0 ? `${t.sqlErrorNote} ${summary}` : undefined });
        this.errorLine.set(this.lineOf(sql, o.error.at));
      } else this.message.set({ kind: 'ok', text: summary });
    } catch (e) {
      const kind = e instanceof WorkerTaskError ? e.kind : 'crashed';
      this.message.set({ kind: 'error', text: kind === 'timeout' ? fill(t.timedOut, { n: this.timeoutSec() }) : kind === 'cancelled' ? t.stopped : String(kind) });
      this.running.set(false);
      await this.restore();
    } finally {
      this.running.set(false);
    }
  }

  stop(): void {
    this.task.cancel();
  }

  private lineOf(sql: string, index: number): number | null {
    const st = splitStatements(sql)[index];
    if (!st) return null;
    const lead = sql.slice(st.at).search(/\S/);
    return sql.slice(0, st.at + Math.max(0, lead)).split('\n').length;
  }

  format(): void {
    this.setSql(formatSql(this.sql()));
  }

  // ----- Resultados -----
  readonly sets = computed(() => (this.outcome()?.results ?? []).filter((r) => r.columns.length));
  readonly current = computed<StatementResult | null>(() => this.sets()[this.active()] ?? null);
  readonly lastNoRows = computed(() => {
    const o = this.outcome();
    if (!o || this.sets().length) return null;
    return o.results.at(-1) ?? null;
  });

  private resetView(): void {
    this.sortCol.set(null);
    this.sortDir.set(1);
    this.search.set('');
    this.page.set(0);
  }

  selectSet(i: number): void {
    this.active.set(i);
    this.resetView();
  }

  readonly filtered = computed(() => {
    const r = this.current();
    if (!r) return [];
    const q = this.search().trim().toLowerCase();
    let rows = q ? r.rows.filter((row) => row.some((v) => v !== null && String(v).toLowerCase().includes(q))) : r.rows;
    const col = this.sortCol();
    if (col !== null) {
      const dir = this.sortDir();
      rows = [...rows].sort((a, b) => dir * compareCells(a[col], b[col]));
    }
    return rows;
  });

  readonly pages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize())));
  readonly pageRows = computed(() => {
    const p = Math.min(this.page(), this.pages() - 1);
    return this.filtered().slice(p * this.pageSize(), (p + 1) * this.pageSize());
  });

  sortBy(i: number): void {
    if (this.sortCol() === i) this.sortDir.update((d) => (d === 1 ? -1 : 1));
    else {
      this.sortCol.set(i);
      this.sortDir.set(1);
    }
    this.page.set(0);
  }

  ariaSort(i: number): 'ascending' | 'descending' | null {
    return this.sortCol() === i ? (this.sortDir() === 1 ? 'ascending' : 'descending') : null;
  }

  setSearch(v: string): void {
    this.search.set(v);
    this.page.set(0);
  }

  setPageSize(v: string): void {
    this.pageSize.set(Number(v) || 25);
    this.page.set(0);
  }

  show(v: Cell): string {
    return v === null ? 'NULL' : String(v);
  }

  exportCsv(): void {
    const r = this.current();
    if (!r) return;
    const o = { ...DEFAULT_CSV_WRITE };
    const lines = [r.columns.map((c) => csvCell(c, o)).join(','), ...this.filtered().map((row) => row.map((v) => csvCell(v, o)).join(','))];
    this.notifier.download(lines.join('\r\n') + '\r\n', 'resultado.csv', 'text/csv');
  }

  exportJson(): void {
    const r = this.current();
    if (!r) return;
    const cols = dedupeHeaders(r.columns);
    const data = this.filtered().map((row) => Object.fromEntries(cols.map((c, i) => [c, row[i]])));
    this.notifier.download(JSON.stringify(data, null, 2) + '\n', 'resultado.json', 'application/json');
  }

  // ----- Explorador -----
  readonly tables = computed(() => this.schema().tables.filter((t) => t.kind === 'table'));
  readonly views = computed(() => this.schema().tables.filter((t) => t.kind === 'view'));

  queryTable(name: string): void {
    const t = this.schema().tables.find((x) => x.name === name);
    if (!t) return;
    const q = (s: string) => (/^[A-Za-z_][\w]*$/.test(s) ? s : `"${s.replace(/"/g, '""')}"`);
    this.setSql(`SELECT ${t.columns.map((c) => q(c.name)).join(', ') || '*'}\nFROM ${q(t.name)}\nLIMIT 100;`);
    void this.run();
  }

  indexesOf(table: string) {
    return this.schema().indexes.filter((i) => i.table === table);
  }

  // ----- Análise -----
  async analyze(): Promise<void> {
    const sql = this.sql();
    if (!sql.trim() || this.status() !== 'ready' || this.running()) return;
    const statements = splitStatements(sql).slice(0, 50);
    this.analyzing.set(true);
    try {
      const res = await this.task.run({ type: 'explain', statements: statements.map((s) => s.text) }, this.timeoutSec() * 1000);
      const plans: PlanResult[] = res.ok && res.type === 'explain' ? res.plans : statements.map(() => ({ error: res.ok ? '?' : res.message }));
      this.analysis.set(
        statements.map((s, i) => {
          const plan = plans[i] ?? null;
          const rows = plan && 'rows' in plan ? plan.rows : [];
          return {
            n: i + 1,
            sql: s.text,
            kind: statementKind(s.text),
            plan,
            tree: planTree(rows),
            findings: [...lintStatement(s.text, i), ...planFindings(rows, s.text, i)],
            columns: whereColumns(s.text),
          };
        }),
      );
    } catch (e) {
      this.message.set({ kind: 'error', text: e instanceof WorkerTaskError && e.kind === 'timeout' ? fill(this.t().timedOut, { n: this.timeoutSec() }) : String(e) });
      await this.restore();
    } finally {
      this.analyzing.set(false);
    }
  }

  findingText(f: Finding): { title: string; text: string } {
    const x = FINDINGS[f.code];
    return { title: this.i18n.t(x.title), text: fill(this.i18n.t(x.text), { detail: f.detail ?? '' }) };
  }

  // ----- Importação e exportação -----
  async importSql(files: File[]): Promise<void> {
    const f = files[0];
    if (!f) return;
    this.setSql(await f.text());
    this.notifier.info(this.c().fileRead(f.name, formatBytes(f.size, this.i18n.lang())));
  }

  onCsvPicked(files: File[]): void {
    const f = files[0];
    if (!f) return;
    if (!this.csvTable()) this.csvTable.set(tableNameFrom(f.name));
    void this.importCsv(f);
  }

  private async importCsv(f: File): Promise<void> {
    const t = this.t();
    const parsed = parseCsv(await f.text(), { header: true });
    const fatal = parsed.errors.find((e) => e.code === 'unclosed-quote');
    if (fatal || !parsed.headers.length) {
      this.message.set({ kind: 'error', text: fill(t.csvFailed, { msg: fatal ? `unclosed quote (line ${fatal.line})` : 'no header' }) });
      return;
    }
    const table = this.csvTable().trim() || tableNameFrom(f.name);
    this.running.set(true);
    try {
      const res = await this.task.run({ type: 'import-csv', table, columns: dedupeHeaders(parsed.headers), rows: parsed.rows.slice(0, CSV_MAX_ROWS), replace: this.csvReplace(), decimal: parsed.delimiter === ';' ? ',' : '.' }, 60_000);
      if (!res.ok) {
        this.message.set({ kind: 'error', text: fill(t.csvFailed, { msg: res.message }) });
        return;
      }
      if (res.type !== 'imported') return;
      this.schema.set(res.schema);
      this.snapshot = res.snapshot;
      this.dirty.set(true);
      const types = dedupeHeaders(parsed.headers)
        .map((c, i) => `${c} ${res.types[i]}`)
        .join(', ');
      this.message.set({ kind: 'ok', text: fill(t.csvImported, { table, n: res.rows.toLocaleString(this.i18n.lang()), types }) });
      this.csvTable.set('');
    } catch (e) {
      this.message.set({ kind: 'error', text: fill(t.csvFailed, { msg: e instanceof WorkerTaskError ? e.kind : String(e) }) });
    } finally {
      this.running.set(false);
    }
  }

  async importDb(files: File[]): Promise<void> {
    const f = files[0];
    if (!f) return;
    const bytes = await readBytes(f);
    if (!isSqliteFile(bytes)) {
      this.message.set({ kind: 'error', text: fill(this.t().notSqlite, { name: f.name }) });
      return;
    }
    if (!this.confirmReplace()) return;
    this.outcome.set(null);
    this.analysis.set(null);
    await this.open({ kind: 'bytes', bytes }, f.name);
  }

  async exportDb(): Promise<void> {
    if (this.status() !== 'ready' || this.running()) return;
    try {
      const res = await this.task.run({ type: 'export' }, 30_000);
      if (res.ok && res.type === 'export') this.notifier.downloadBlob(new Blob([res.bytes as BlobPart], { type: 'application/vnd.sqlite3' }), 'banco.sqlite');
      else if (!res.ok) this.notifier.error(res.message);
    } catch (e) {
      this.notifier.error(e instanceof WorkerTaskError ? e.kind : String(e));
    }
  }

  // ----- Histórico (opt-in) -----
  private remember(sql: string): void {
    const next = [{ sql, at: Date.now() }, ...this.history().filter((h) => h.sql !== sql)].slice(0, HISTORY_MAX);
    this.history.set(next);
    if (this.keepHistory()) this.prefs.writeOption('sql-studio', 'history', next);
  }

  setKeepHistory(on: boolean): void {
    this.keepHistory.set(on);
    if (on) {
      this.prefs.writeOption('sql-studio', 'keepHistory', true);
      this.prefs.writeOption('sql-studio', 'history', this.history());
    } else {
      this.prefs.removeOption('sql-studio', 'keepHistory');
      this.prefs.removeOption('sql-studio', 'history');
    }
  }

  clearHistory(): void {
    this.history.set([]);
    this.prefs.removeOption('sql-studio', 'history');
    this.notifier.info(this.t().historyCleared);
  }

  time(at: number): string {
    return new Date(at).toLocaleTimeString(this.i18n.lang());
  }

  // ----- Utilidades -----
  ms(ms: number): string {
    return ms < 1 ? '< 1 ms' : `${ms.toLocaleString(this.i18n.lang(), { maximumFractionDigits: ms < 10 ? 1 : 0 })} ms`;
  }

  num(n: number): string {
    return n.toLocaleString(this.i18n.lang());
  }

  size(n: number): string {
    return formatBytes(n, this.i18n.lang());
  }

  readonly scanCap = ROW_SCAN_CAP;

  val(e: Event): string {
    return (e.target as HTMLInputElement | HTMLSelectElement).value;
  }

  checked(e: Event): boolean {
    return (e.target as HTMLInputElement).checked;
  }
}

/** Ordem: NULL por último, números antes de textos, textos por localeCompare */
export function compareCells(a: Cell, b: Cell): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'number') return -1;
  if (typeof b === 'number') return 1;
  return a.localeCompare(b, undefined, { numeric: true });
}

/** Nome de tabela a partir do nome do arquivo (letras, dígitos e _) */
export function tableNameFrom(file: string): string {
  const base = file
    .replace(/\.[^.]+$/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
  return (/^\d/.test(base) ? `t_${base}` : base || 'importado').slice(0, 60);
}
