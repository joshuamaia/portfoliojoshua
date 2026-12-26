import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, signal, untracked } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import {
  ConflictChoice,
  DEFAULT_DIFF_OPTIONS,
  DiffOptions,
  DiffRow,
  LineDiffResult,
  Merge3Result,
  TokenDiff,
  TwoWayChoice,
  diffLines,
  diffTokens,
  merge3,
  mergeTwoWay,
  parseConfig,
  renderMerge3,
  unifiedDiff,
} from '../../core/diff';
import { JsonDiff, JsonValue, diffJson, parseJson, preview, utf8Length } from '../../core/json';
import { parseYaml } from '../../core/yaml';
import { CodeEditorComponent } from '../../../shared/editor/code-editor.component';
import { FileDropComponent } from '../../shared/file-drop.component';
import { MB, formatBytes, readText } from '../../shared/file-io';
import { ToolNotifier } from '../../shared/tool-notifier.service';
import { ToolPageComponent } from '../../shared/tool-page.component';
import { SelectValueDirective } from '../../shared/select-value.directive';
import { fill, toolPairs } from '../../shared/tool-text';
import { WorkerTask, WorkerTaskError } from '../../shared/worker-task';
import { toolsText } from '../../tools-strings';
import { DOC, EXAMPLES, STRUCT_EXAMPLE, T } from './diff-merge.content';
import { DiffJob, DiffResponse } from './diff.messages';

type Tab = 'compare' | 'merge2' | 'merge3' | 'structural';
type Mode = 'line' | 'word' | 'char';
type View = 'split' | 'unified';
type StructKind = 'auto' | 'json' | 'yaml' | 'config';

export const MAX_DOC = 2 * MB;
export const MAX_CHARS = 100_000;
const BUDGET_MS = 15_000;
const CONTEXT = 3;
const MAX_ITEMS = 4000;

export type LineItem = { type: 'row'; row: DiffRow; anchor: number | null } | { type: 'gap'; count: number };
export type UnifiedItem = { type: 'line'; sign: ' ' | '-' | '+'; n: number | null; m: number | null; text: string; segs?: { text: string; changed: boolean }[]; anchor: number | null } | { type: 'gap'; count: number };
export interface TokenPiece {
  kind: 'equal' | 'delete' | 'insert';
  text: string;
  change: number;
  anchor: boolean;
}

@Component({
  selector: 'app-diff-merge',
  imports: [SelectValueDirective, ToolPageComponent, CodeEditorComponent, FileDropComponent],
  templateUrl: './diff-merge.component.html',
  styleUrl: './diff-merge.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiffMergeComponent {
  readonly i18n = inject(I18nService);
  private readonly notifier = inject(ToolNotifier);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly t = toolPairs(T);
  readonly c = toolsText();
  readonly doc = DOC;
  readonly examples = EXAMPLES;
  readonly tabs: Tab[] = ['compare', 'merge2', 'merge3', 'structural'];
  readonly kindsL = T.kinds;

  private readonly task = new WorkerTask<DiffJob, DiffResponse>(() => new Worker(new URL('./diff.worker', import.meta.url), { type: 'module' }));

  readonly tab = signal<Tab>('compare');
  readonly left = signal(EXAMPLES[0].left);
  readonly right = signal(EXAMPLES[0].right);
  readonly base = signal(EXAMPLES[2].base!);
  readonly ours = signal(EXAMPLES[2].left);
  readonly theirs = signal(EXAMPLES[2].right);
  readonly names = signal({ left: 'original', right: 'modified' });
  readonly mode = signal<Mode>('line');
  readonly view = signal<View>('split');
  readonly collapse = signal(true);
  readonly opts = signal<DiffOptions>({ ...DEFAULT_DIFF_OPTIONS });
  readonly live = signal(true);
  readonly syncScroll = signal(true);

  readonly busy = signal(false);
  readonly error = signal<string | null>(null);
  readonly ms = signal<number | null>(null);
  readonly lineResult = signal<LineDiffResult | null>(null);
  readonly tokenResult = signal<TokenDiff | null>(null);
  readonly m3 = signal<Merge3Result | null>(null);
  /** Diferença selecionada (-1 = nenhuma) */
  readonly current = signal(-1);

  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    effect(() => {
      const job = this.job();
      if (!untracked(this.live) || !job) return;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => void this.execute(job), 350);
    });
    const destroy = inject(DestroyRef);
    destroy.onDestroy(() => {
      clearTimeout(this.timer);
      this.task.dispose();
    });
    afterNextRender(() => {
      // Rolagem sincronizada entre os dois editores de entrada (scroll não borbulha: captura)
      let lock = false;
      const onScroll = (e: Event) => {
        const ta = e.target as HTMLElement;
        if (lock || !this.syncScroll() || ta.tagName !== 'TEXTAREA') return;
        const pair = ta.id === 'df-left' ? 'df-right' : ta.id === 'df-right' ? 'df-left' : null;
        const other = pair ? (this.host.nativeElement.querySelector(`#${pair}`) as HTMLTextAreaElement | null) : null;
        if (!other) return;
        lock = true;
        const ratio = ta.scrollTop / Math.max(1, ta.scrollHeight - ta.clientHeight);
        other.scrollTop = ratio * (other.scrollHeight - other.clientHeight);
        requestAnimationFrame(() => (lock = false));
      };
      this.host.nativeElement.addEventListener('scroll', onScroll, true);
      destroy.onDestroy(() => this.host.nativeElement.removeEventListener('scroll', onScroll, true));
    });
  }

  // ----- Trabalho atual -----
  readonly limitError = computed(() => {
    const t = this.t();
    const docs = this.tab() === 'merge3' ? [this.base(), this.ours(), this.theirs()] : [this.left(), this.right()];
    if (docs.some((d) => utf8Length(d) > MAX_DOC)) return fill(t.tooLarge, { max: formatBytes(MAX_DOC, this.i18n.lang()) });
    if (this.tab() === 'compare' && this.mode() === 'char' && docs.some((d) => d.length > MAX_CHARS)) return fill(t.charLimit, { n: MAX_CHARS.toLocaleString(this.i18n.lang()) });
    return null;
  });

  private readonly job = computed<DiffJob | null>(() => {
    const tab = this.tab();
    const opts = this.opts();
    if (tab === 'structural' || this.limitError()) return null;
    if (tab === 'merge3') return { type: 'merge3', base: this.base(), a: this.ours(), b: this.theirs(), opts, budgetMs: BUDGET_MS };
    const a = this.left();
    const b = this.right();
    if (tab === 'compare' && this.mode() !== 'line') return { type: 'tokens', a, b, mode: this.mode() as 'word' | 'char', opts, budgetMs: BUDGET_MS };
    return { type: 'lines', a, b, opts, budgetMs: BUDGET_MS };
  });

  run(): void {
    clearTimeout(this.timer);
    const job = this.job();
    if (job) void this.execute(job);
  }

  cancel(): void {
    this.task.cancel();
  }

  private async execute(job: DiffJob): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    try {
      const res = await this.task.run(job, BUDGET_MS + 5000).catch((e: unknown) => {
        // Sem Worker: só documentos pequenos na thread principal
        if (e instanceof WorkerTaskError && e.kind === 'unsupported') return this.inline(job);
        throw e;
      });
      if (!res.ok) {
        this.error.set(res.error === 'timeout' ? fill(this.t().timeout, { s: BUDGET_MS / 1000 }) : fill(this.t().failed, { msg: res.message ?? '' }));
        return;
      }
      this.ms.set(res.ms);
      this.current.set(-1);
      if (res.type === 'lines') {
        this.lineResult.set(res.result);
        this.tokenResult.set(null);
        this.choices.set(Array.from({ length: res.result.stats.blocks }, () => 'left'));
        this.manual2.set(null);
      } else if (res.type === 'tokens') {
        this.tokenResult.set(res.result);
      } else {
        this.m3.set(res.result);
        this.conflictChoices.set(Array.from({ length: res.result.conflicts }, () => 'unresolved'));
        this.manual3.set(null);
      }
    } catch (e) {
      if (e instanceof WorkerTaskError) this.error.set(e.kind === 'timeout' ? fill(this.t().timeout, { s: BUDGET_MS / 1000 }) : e.kind === 'cancelled' ? this.t().cancelled : fill(this.t().failed, { msg: e.kind }));
      else this.error.set(fill(this.t().failed, { msg: e instanceof Error ? e.message : String(e) }));
    } finally {
      if (!this.task.busy) this.busy.set(false);
    }
  }

  private inline(job: DiffJob): DiffResponse {
    const big = (job.type === 'merge3' ? job.base.length + job.a.length + job.b.length : job.a.length + job.b.length) > 200_000;
    if (big) return { id: 0, ok: false, error: 'failed', message: 'Web Worker' };
    const t0 = performance.now();
    if (job.type === 'lines') return { id: 0, ok: true, type: 'lines', result: diffLines(job.a, job.b, job.opts), ms: performance.now() - t0 };
    if (job.type === 'tokens') return { id: 0, ok: true, type: 'tokens', result: diffTokens(job.a, job.b, job.mode, job.opts), ms: performance.now() - t0 };
    return { id: 0, ok: true, type: 'merge3', result: merge3(job.base, job.a, job.b, job.opts), ms: performance.now() - t0 };
  }

  // ----- Exibição por linha -----
  readonly lineItems = computed<{ items: LineItem[]; truncated: boolean }>(() => {
    const r = this.lineResult();
    if (!r) return { items: [], truncated: false };
    const rows = r.rows;
    const keep = this.visibleMask(rows);
    const items: LineItem[] = [];
    let gap = 0;
    let lastBlock = -1;
    for (let i = 0; i < rows.length; i++) {
      if (!keep[i]) {
        gap++;
        continue;
      }
      if (gap) items.push({ type: 'gap', count: gap });
      gap = 0;
      const row = rows[i];
      const anchor = row.block >= 0 && row.block !== lastBlock ? row.block : null;
      if (row.block >= 0) lastBlock = row.block;
      items.push({ type: 'row', row, anchor });
      if (items.length >= MAX_ITEMS) return { items, truncated: true };
    }
    if (gap) items.push({ type: 'gap', count: gap });
    return { items, truncated: false };
  });

  private visibleMask(rows: DiffRow[]): boolean[] {
    if (!this.collapse()) return rows.map(() => true);
    const keep = rows.map(() => false);
    rows.forEach((r, i) => {
      if (r.kind === 'equal') return;
      for (let k = Math.max(0, i - CONTEXT); k <= Math.min(rows.length - 1, i + CONTEXT); k++) keep[k] = true;
    });
    return keep;
  }

  readonly unifiedItems = computed<{ items: UnifiedItem[]; truncated: boolean }>(() => {
    const r = this.lineResult();
    if (!r) return { items: [], truncated: false };
    const rows = r.rows;
    const keep = this.visibleMask(rows);
    const items: UnifiedItem[] = [];
    let gap = 0;
    let i = 0;
    while (i < rows.length) {
      if (!keep[i]) {
        gap++;
        i++;
        continue;
      }
      if (gap) items.push({ type: 'gap', count: gap });
      gap = 0;
      const row = rows[i];
      if (row.kind === 'equal') {
        items.push({ type: 'line', sign: ' ', n: row.left?.n ?? null, m: row.right?.n ?? null, text: row.left?.text ?? row.right?.text ?? '', anchor: null });
        i++;
      } else {
        const blk: DiffRow[] = [];
        while (i < rows.length && rows[i].kind !== 'equal' && rows[i].block === row.block) blk.push(rows[i++]);
        let first = true;
        for (const b of blk)
          if (b.left) {
            items.push({ type: 'line', sign: '-', n: b.left.n, m: null, text: b.left.text, segs: b.leftSegs, anchor: first ? row.block : null });
            first = false;
          }
        for (const b of blk)
          if (b.right) {
            items.push({ type: 'line', sign: '+', n: null, m: b.right.n, text: b.right.text, segs: b.rightSegs, anchor: first ? row.block : null });
            first = false;
          }
      }
      if (items.length >= MAX_ITEMS) return { items, truncated: true };
    }
    if (gap) items.push({ type: 'gap', count: gap });
    return { items, truncated: false };
  });

  // ----- Exibição por palavra / caractere -----
  readonly tokenPieces = computed<{ pieces: TokenPiece[]; changes: number; added: number; removed: number }>(() => {
    const r = this.tokenResult();
    if (!r) return { pieces: [], changes: 0, added: 0, removed: 0 };
    const pieces: TokenPiece[] = [];
    let change = -1;
    let prevChanged = false;
    let added = 0;
    let removed = 0;
    for (const op of r.ops) {
      if (op.kind === 'equal') {
        pieces.push({ kind: 'equal', text: r.a.slice(op.aStart, op.aEnd).join(''), change: -1, anchor: false });
        prevChanged = false;
        continue;
      }
      const isNew = !prevChanged;
      if (isNew) change++;
      prevChanged = true;
      if (op.kind === 'delete') {
        removed += op.aEnd - op.aStart;
        pieces.push({ kind: 'delete', text: r.a.slice(op.aStart, op.aEnd).join(''), change, anchor: isNew });
      } else {
        added += op.bEnd - op.bStart;
        pieces.push({ kind: 'insert', text: r.b.slice(op.bStart, op.bEnd).join(''), change, anchor: isNew });
      }
    }
    return { pieces, changes: change + 1, added, removed };
  });

  readonly showTokens = computed(() => this.tab() === 'compare' && this.mode() !== 'line' && !!this.tokenResult());

  readonly changeCount = computed(() => (this.showTokens() ? this.tokenPieces().changes : (this.lineResult()?.stats.blocks ?? 0)));

  // ----- Navegação -----
  go(delta: number): void {
    const n = this.changeCount();
    if (!n) return;
    const cur = this.current();
    const next = cur < 0 ? (delta > 0 ? 0 : n - 1) : (((cur + delta) % n) + n) % n;
    this.current.set(next);
    const el = this.host.nativeElement.querySelector<HTMLElement>(`[data-change="${next}"]`);
    if (el) {
      el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      el.focus({ preventScroll: true });
    }
  }

  onKey(e: KeyboardEvent): void {
    if (!e.altKey || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    e.preventDefault();
    this.go(e.key === 'ArrowDown' ? 1 : -1);
  }

  onTabKey(e: KeyboardEvent): void {
    const i = this.tabs.indexOf(this.tab());
    let n = -1;
    if (e.key === 'ArrowRight') n = (i + 1) % this.tabs.length;
    else if (e.key === 'ArrowLeft') n = (i - 1 + this.tabs.length) % this.tabs.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = this.tabs.length - 1;
    if (n < 0) return;
    e.preventDefault();
    this.tab.set(this.tabs[n]);
    this.host.nativeElement.querySelector<HTMLElement>(`#df-tab-${this.tabs[n]}`)?.focus();
  }

  tabLabel(tab: Tab): string {
    const t = this.t();
    return { compare: t.tabCompare, merge2: t.tabMerge2, merge3: t.tabMerge3, structural: t.tabStructural }[tab];
  }

  // ----- Exportação -----
  readonly unified = computed(() => {
    const r = this.lineResult();
    return r ? unifiedDiff(r, `a/${this.names().left}`, `b/${this.names().right}`) : '';
  });

  readonly wordText = computed(() =>
    this.tokenPieces()
      .pieces.map((p) => (p.kind === 'equal' ? p.text : p.kind === 'delete' ? `[-${p.text}-]` : `{+${p.text}+}`))
      .join(''),
  );

  copyResult(): void {
    void this.notifier.copy(this.showTokens() ? this.wordText() : this.unified());
  }

  downloadResult(): void {
    if (this.showTokens()) this.notifier.download(this.wordText(), 'comparison.txt', 'text/plain');
    else this.notifier.download(this.unified(), 'changes.diff', 'text/x-diff');
  }

  // ----- Entradas -----
  swap(): void {
    const a = this.left();
    this.left.set(this.right());
    this.right.set(a);
    this.names.update((n) => ({ left: n.right, right: n.left }));
  }

  loadExample(id: string): void {
    const ex = EXAMPLES.find((e) => e.id === id);
    if (!ex) return;
    if (ex.base !== undefined) {
      this.base.set(ex.base);
      this.ours.set(ex.left);
      this.theirs.set(ex.right);
      this.tab.set('merge3');
    } else {
      this.left.set(ex.left);
      this.right.set(ex.right);
      this.names.set({ left: 'original', right: 'modified' });
      if (ex.id === 'text') this.mode.set('word');
      if (this.tab() === 'merge3' || this.tab() === 'structural') this.tab.set('compare');
    }
  }

  async importFile(target: 'left' | 'right' | 'base' | 'ours' | 'theirs' | 'sLeft' | 'sRight', files: File[]): Promise<void> {
    const f = files[0];
    try {
      const text = await readText(f);
      this[target].set(text);
      if (target === 'left' || target === 'right') this.names.update((n) => ({ ...n, [target]: f.name }));
      this.notifier.info(this.c().fileRead(f.name, formatBytes(f.size, this.i18n.lang())));
    } catch {
      this.notifier.error(this.c().fileError(f.name));
    }
  }

  setOpt(key: keyof DiffOptions, v: boolean): void {
    this.opts.update((o) => ({ ...o, [key]: v }));
  }

  // ----- Merge de duas vias -----
  readonly choices = signal<TwoWayChoice[]>([]);
  readonly manual2 = signal<string | null>(null);
  readonly blocks = computed(() => {
    const r = this.lineResult();
    if (!r) return [];
    const out: { id: number; left: string[]; right: string[]; at: number }[] = [];
    for (const row of r.rows) {
      if (row.block < 0) continue;
      let b = out[row.block];
      if (!b) b = out[row.block] = { id: row.block, left: [], right: [], at: row.left?.n ?? row.right?.n ?? 0 };
      if (row.left) b.left.push(row.left.text);
      if (row.right) b.right.push(row.right.text);
    }
    return out;
  });
  readonly merged2 = computed(() => {
    const r = this.lineResult();
    return r ? mergeTwoWay(r, this.choices()) : '';
  });
  readonly merged2Text = computed(() => this.manual2() ?? this.merged2());

  choose(block: number, c: TwoWayChoice): void {
    this.choices.update((list) => list.map((x, i) => (i === block ? c : x)));
  }

  chooseAll(c: TwoWayChoice): void {
    this.choices.update((list) => list.map(() => c));
  }

  // ----- Merge de três vias -----
  readonly conflictChoices = signal<ConflictChoice[]>([]);
  readonly manual3 = signal<string | null>(null);
  readonly merged3 = computed(() => {
    const r = this.m3();
    return r ? renderMerge3(r, this.conflictChoices(), { left: 'ours', base: 'base', right: 'theirs' }) : '';
  });
  readonly merged3Text = computed(() => this.manual3() ?? this.merged3());
  readonly conflicts = computed(() => (this.m3()?.chunks ?? []).flatMap((c) => (c.kind === 'conflict' ? [c] : [])));
  readonly unresolved = computed(() => this.conflictChoices().filter((c) => c === 'unresolved').length);

  resolve(id: number, c: ConflictChoice): void {
    this.conflictChoices.update((list) => list.map((x, i) => (i === id ? c : x)));
  }

  notifierCopy(text: string): void {
    void this.notifier.copy(text);
  }

  downloadText(text: string, name: string): void {
    this.notifier.download(text, name, 'text/plain');
  }

  // ----- Comparação estrutural -----
  readonly sLeft = signal(STRUCT_EXAMPLE.left);
  readonly sRight = signal(STRUCT_EXAMPLE.right);
  readonly sKind = signal<StructKind>('auto');
  readonly structResult = signal<{ errors: string[]; rows: JsonDiff[] | null; notes: string[] } | null>(null);

  async compareStructure(): Promise<void> {
    const t = this.t();
    const kind = this.sKind();
    const errors: string[] = [];
    const notes: string[] = [];
    const read = async (text: string, side: string): Promise<JsonValue | undefined> => {
      const k = kind === 'auto' ? this.guessKind(text) : kind;
      if (k === 'json') {
        const r = parseJson(text);
        if (r.ok) return r.value;
        errors.push(fill(t.structError, { side, msg: `JSON · ${r.error.line}:${r.error.column}` }));
      } else if (k === 'yaml') {
        const r = await parseYaml(text);
        if (r.ok) return r.value;
        errors.push(fill(t.structError, { side, msg: `YAML · ${r.message}` }));
      } else {
        const r = parseConfig(text);
        if (r.ok) {
          if (r.duplicates.length) notes.push(fill(t.structDup, { side, keys: r.duplicates.slice(0, 5).join(', ') }));
          return r.value;
        }
        errors.push(fill(t.structError, { side, msg: fill(t.configLine, { n: r.line }) }));
      }
      return undefined;
    };
    const a = await read(this.sLeft(), t.left);
    const b = await read(this.sRight(), t.right);
    this.structResult.set({ errors, notes, rows: a !== undefined && b !== undefined ? diffJson(a, b, 2000) : null });
  }

  private guessKind(text: string): 'json' | 'yaml' | 'config' {
    const s = text.trimStart();
    if (s.startsWith('{') || s.startsWith('[')) return 'json';
    const lines = s.split(/\r?\n/).filter((x) => x.trim() && !/^\s*[#;!]/.test(x));
    if (lines.length && lines.every((x) => /^\s*(?:export\s+)?[\w.-]+\s*=/.test(x) || /^\s*\[[^\]]+\]\s*$/.test(x))) return 'config';
    return 'yaml';
  }

  show(v: JsonValue | undefined): string {
    return v === undefined ? '—' : preview(v, 120);
  }

  pct(x: number): string {
    return `${Math.round(x * 1000) / 10}%`;
  }

  fmtMs(n: number): string {
    return `${n < 10 ? n.toFixed(1) : Math.round(n)} ms`;
  }

  val(e: Event): string {
    return (e.target as HTMLInputElement | HTMLSelectElement).value;
  }

  checked(e: Event): boolean {
    return (e.target as HTMLInputElement).checked;
  }
}
