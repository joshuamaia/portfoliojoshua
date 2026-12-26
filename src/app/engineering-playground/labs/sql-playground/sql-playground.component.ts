import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, computed, effect, inject, signal } from '@angular/core';
import { L } from '../../../i18n/i18n';
import { I18nService } from '../../../i18n/i18n.service';
import { CodeRef } from '../../shared/lab-code.component';
import { LabPageComponent } from '../../shared/lab-page.component';
import { LabStorageService, Validator, isArrayOf, isOneOf, isRecord, isString } from '../../shared/lab-storage.service';
import { labText } from '../../shared/lab-text';
import { formatMs } from '../algorithm-lab/format';
import { CodeEditorComponent } from '../../../shared/editor/code-editor.component';
import { SqlResultComponent } from './sql-result.component';
import { SqlSchemaComponent } from './sql-schema.component';
import { INIT_TIMEOUT_MS, SqlClient, SqlClientError } from './sql.client';
import { SQL_GUIDE, SQL_TEXT, STARTER_SQL, SqlText } from './sql.content';
import { ExecOutcome, MAX_SQL_LENGTH, ResultSet, TableInfo, Verdict } from './sql.engine';
import { CHALLENGES, EXAMPLES, LEVELS, SqlChallenge, commentedSolution, solutionSql } from './sql.exercises';
import { highlightSql } from './sql.highlight';
import { SqlRequestBody, SqlResponse } from './sql.messages';
import { SNIPPETS } from './sql-playground.snippets';

const LAB = 'sql';
const TABS = ['tables', 'examples', 'challenges', 'history'] as const;
type Tab = (typeof TABS)[number];
type Phase = 'loading' | 'ready' | 'running' | 'failed' | 'unsupported';

export interface HistoryEntry {
  sql: string;
  ok: boolean;
  at: number;
}
export const HISTORY_MAX = 30;

const isHistoryEntry: Validator<HistoryEntry> = (v): v is HistoryEntry =>
  isRecord(v) && typeof v['sql'] === 'string' && typeof v['ok'] === 'boolean' && typeof v['at'] === 'number';

/** Mensagem de status: guarda como renderizar, para acompanhar a troca de idioma */
interface Notice {
  kind: 'info' | 'ok' | 'error';
  text: (tx: SqlText) => string;
}

@Component({
  selector: 'app-sql-playground',
  imports: [LabPageComponent, CodeEditorComponent, SqlResultComponent, SqlSchemaComponent],
  templateUrl: './sql-playground.component.html',
  styleUrl: './sql-playground.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SqlPlaygroundComponent {
  readonly i18n = inject(I18nService);
  private readonly storage = inject(LabStorageService);
  private readonly client = new SqlClient();

  readonly t = labText(SQL_TEXT);
  readonly guide = SQL_GUIDE;
  readonly snippets = SNIPPETS;
  readonly tabs = TABS;
  readonly levels = LEVELS;
  readonly examples = EXAMPLES;
  readonly challenges = CHALLENGES;
  readonly maxLength = MAX_SQL_LENGTH;
  readonly code: CodeRef[] = [
    { id: 'schema', title: { pt: 'Esquema do banco fictício', en: 'Fictional database schema' } },
    { id: 'seed', title: { pt: 'Geração determinística dos dados', en: 'Deterministic data generation' } },
    { id: 'worker', title: { pt: 'Web Worker com SQLite (WebAssembly)', en: 'Web Worker running SQLite (WebAssembly)' } },
    { id: 'client', title: { pt: 'Cliente: prazo e cancelamento', en: 'Client: timeout and cancellation' } },
    { id: 'execute', title: { pt: 'Execução com limite de linhas', en: 'Execution with row limits' } },
    { id: 'compare', title: { pt: 'Validação dos desafios', en: 'Challenge validation' } },
    { id: 'sql-highlight', title: { pt: 'Destaque de sintaxe SQL', en: 'SQL syntax highlighting' } },
    { id: 'sql-editor', title: { pt: 'Editor sobreposto', en: 'Overlay editor' } },
  ];

  readonly tab = signal<Tab>(this.storage.read(LAB, 'tab', isOneOf(TABS), 'tables'));
  readonly phase = signal<Phase>('loading');
  readonly busy = computed(() => this.phase() === 'loading' || this.phase() === 'running');
  readonly ready = computed(() => this.phase() === 'ready');
  readonly notice = signal<Notice | null>(null);
  readonly storageFailed = signal(false);

  readonly editor = signal<string>(this.storage.read(LAB, 'editor', isString, STARTER_SQL));
  readonly schema = signal<TableInfo[]>([]);
  readonly outcome = signal<ExecOutcome | null>(null);
  readonly sqlError = signal<string | null>(null);
  readonly history = signal<HistoryEntry[]>(this.storage.read(LAB, 'history', isArrayOf(isHistoryEntry, HISTORY_MAX), []));

  readonly solved = signal<string[]>(this.storage.read(LAB, 'solved', isArrayOf(isString, CHALLENGES.length), []));
  readonly challengeId = signal<string>(CHALLENGES[0].id);
  readonly challenge = computed<SqlChallenge>(() => CHALLENGES.find((c) => c.id === this.challengeId()) ?? CHALLENGES[0]);
  readonly verdict = signal<Verdict | null>(null);
  readonly checkError = signal<string | null>(null);
  readonly expected = signal<ResultSet | null>(null);
  readonly solutionTokens = computed(() => highlightSql(commentedSolution(this.challenge(), (l: L) => this.i18n.t(l))));

  constructor() {
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => this.client.dispose());
    // O worker só é criado no navegador (não durante a pré-renderização)
    afterNextRender(() => void this.init());
    effect(() => this.persist('editor', this.editor()));
  }

  // ── Comunicação com o worker ──

  async init(after?: Notice): Promise<void> {
    if (typeof Worker === 'undefined') {
      this.phase.set('unsupported');
      return;
    }
    this.phase.set('loading');
    try {
      const res = await this.client.request({ type: 'init' }, INIT_TIMEOUT_MS);
      if (res.type === 'ready') {
        this.schema.set(res.schema);
        this.phase.set('ready');
        const ms = formatMs(res.ms);
        this.notice.set(after ?? { kind: 'info', text: (tx) => tx.loaded(ms) });
      } else {
        this.fail();
      }
    } catch (e) {
      if (e instanceof SqlClientError && e.kind === 'unsupported') this.phase.set('unsupported');
      else this.fail();
    }
  }

  private fail(): void {
    this.phase.set('failed');
    this.notice.set({ kind: 'error', text: (tx) => tx.loadError });
  }

  /** Envia uma requisição; prazo estourado, cancelamento ou falha recriam o banco e retornam null */
  private async send(body: SqlRequestBody): Promise<SqlResponse | null> {
    this.phase.set('running');
    try {
      return await this.client.request(body);
    } catch (e) {
      const kind = e instanceof SqlClientError ? e.kind : 'crashed';
      if (kind === 'unsupported') {
        this.phase.set('unsupported');
        return null;
      }
      this.outcome.set(null);
      this.expected.set(null);
      await this.init({ kind: 'error', text: (tx) => tx[kind === 'timeout' ? 'timeout' : kind === 'cancelled' ? 'cancelled' : 'crashed'] });
      return null;
    }
  }

  // #region snippet:sql-run
  async run(): Promise<void> {
    const sql = this.editor().trim();
    if (!this.ready()) return;
    if (!sql) {
      this.notice.set({ kind: 'error', text: (tx) => tx.emptySql });
      return;
    }
    this.notice.set(null);
    const res = await this.send({ type: 'exec', sql });
    this.addHistory(sql, res?.type === 'result');
    if (!res) return;
    if (res.type === 'result') {
      this.outcome.set(res.outcome);
      this.schema.set(res.schema);
      this.sqlError.set(null);
    } else if (res.type === 'error') {
      this.outcome.set(null);
      this.sqlError.set(res.message);
      // Instruções anteriores ao erro podem ter alterado o esquema: relê sem recriar o banco
      const again = await this.client.request({ type: 'init' }).catch(() => null);
      if (again?.type === 'ready') this.schema.set(again.schema);
    }
    this.phase.set('ready');
  }
  // #endregion

  cancel(): void {
    this.client.cancel();
  }

  async resetDb(): Promise<void> {
    if (!this.ready()) return;
    const res = await this.send({ type: 'reset' });
    if (res?.type === 'ready') {
      this.schema.set(res.schema);
      this.outcome.set(null);
      this.sqlError.set(null);
      this.notice.set({ kind: 'ok', text: (tx) => tx.restored });
      this.phase.set('ready');
    } else if (res) {
      this.phase.set('ready');
    }
  }

  // ── Desafios ──

  selectChallenge(id: string): void {
    this.challengeId.set(id);
    this.verdict.set(null);
    this.checkError.set(null);
    this.expected.set(null);
  }

  async check(): Promise<void> {
    const sql = this.editor().trim();
    if (!this.ready()) return;
    if (!sql) {
      this.checkError.set(null);
      this.notice.set({ kind: 'error', text: (tx) => tx.emptySql });
      return;
    }
    const c = this.challenge();
    this.verdict.set(null);
    this.checkError.set(null);
    const res = await this.send({ type: 'check', sql, solution: solutionSql(c), ordered: c.ordered });
    if (!res) return;
    if (res.type === 'checked') {
      this.verdict.set(res.verdict);
      if (res.verdict.ok && !this.solved().includes(c.id)) {
        this.solved.update((s) => [...s, c.id]);
        this.persist('solved', this.solved());
      }
    } else if (res.type === 'error') {
      this.checkError.set(res.message);
    }
    this.phase.set('ready');
  }

  async showExpected(): Promise<void> {
    if (!this.ready()) return;
    const res = await this.send({ type: 'preview', sql: solutionSql(this.challenge()) });
    if (res?.type === 'preview') this.expected.set(res.set);
    if (res) this.phase.set('ready');
  }

  // ── Editor, abas e histórico ──

  open(sql: string): void {
    this.editor.set(sql);
  }

  select(tab: Tab): void {
    this.tab.set(tab);
    this.persist('tab', tab);
  }

  /** Setas, Home e End movem entre as abas (padrão WAI-ARIA de tabs) */
  onTabKey(event: KeyboardEvent): void {
    const i = TABS.indexOf(this.tab());
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const tab = TABS[(next + TABS.length) % TABS.length];
    this.select(tab);
    (event.currentTarget as HTMLElement).querySelector<HTMLElement>(`#sql-tab-${tab}`)?.focus();
  }

  private addHistory(sql: string, ok: boolean): void {
    this.history.update((h) => [{ sql, ok, at: Date.now() }, ...h.filter((e) => e.sql !== sql)].slice(0, HISTORY_MAX));
    this.persist('history', this.history());
  }

  clearHistory(): void {
    this.history.set([]);
    this.storage.remove(LAB, 'history');
  }

  clearData(): void {
    this.storage.clear(LAB);
    this.history.set([]);
    this.solved.set([]);
    this.editor.set(STARTER_SQL);
  }

  private persist(name: string, value: unknown): void {
    if (!this.storage.write(LAB, name, value)) this.storageFailed.set(true);
  }

  // ── Apoio ao template ──

  examplesOf(level: string) {
    return EXAMPLES.filter((e) => e.level === level);
  }
  challengesOf(level: string) {
    return CHALLENGES.filter((c) => c.level === level);
  }
  isSolved(id: string): boolean {
    return this.solved().includes(id);
  }
  ms(value: number): string {
    return formatMs(value);
  }
  time(at: number): string {
    return new Date(at).toLocaleTimeString(this.i18n.lang() === 'en' ? 'en-US' : 'pt-BR', { hour: '2-digit', minute: '2-digit' });
  }
}
