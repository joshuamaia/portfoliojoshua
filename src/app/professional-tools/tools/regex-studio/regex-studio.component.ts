import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { REGEX_MAX_MATCHES, REGEX_TEXT_LIMIT, REGEX_TIMEOUT_MS, RegexFlag, RegexRun, SUPPORTED_FLAGS, compileRegex, escapeRegex, regexWarnings, runRegex, segments } from '../../core/regex';
import { CodeEditorComponent } from '../../../shared/editor/code-editor.component';
import { FileDropComponent } from '../../shared/file-drop.component';
import { formatBytes, readText } from '../../shared/file-io';
import { ToolNotifier } from '../../shared/tool-notifier.service';
import { ToolPageComponent } from '../../shared/tool-page.component';
import { fill, toolPairs } from '../../shared/tool-text';
import { WorkerTask, WorkerTaskError } from '../../shared/worker-task';
import { toolsText } from '../../tools-strings';
import { DOC, PRESETS, RegexPreset, T } from './regex-studio.content';
import { RegexRequest, RegexResponse } from './regex.messages';

/** Sem Web Worker, só textos pequenos rodam na própria página */
export const MAIN_THREAD_LIMIT = 20_000;

type RunState = { status: 'idle' } | { status: 'running' } | { status: 'done'; run: RegexRun } | { status: 'error'; message: string };

@Component({
  selector: 'app-regex-studio',
  imports: [ToolPageComponent, CodeEditorComponent, FileDropComponent],
  templateUrl: './regex-studio.component.html',
  styleUrl: './regex-studio.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegexStudioComponent {
  readonly i18n = inject(I18nService);
  private readonly notifier = inject(ToolNotifier);
  readonly t = toolPairs(T);
  readonly c = toolsText();
  readonly doc = DOC;
  readonly presets = PRESETS;
  readonly allFlags = SUPPORTED_FLAGS;
  readonly timeoutMs = REGEX_TIMEOUT_MS;
  readonly maxMatches = REGEX_MAX_MATCHES;
  readonly textLimit = REGEX_TEXT_LIMIT;
  readonly mainLimit = MAIN_THREAD_LIMIT;

  readonly pattern = signal(PRESETS[0].pattern);
  readonly flags = signal<ReadonlySet<RegexFlag>>(new Set(['g', 'i']));
  readonly text = signal(PRESETS[0].sample);
  readonly replaceOn = signal(false);
  readonly replacement = signal('[e-mail]');
  readonly live = signal(true);
  readonly preset = signal<RegexPreset | null>(PRESETS[0]);
  readonly state = signal<RunState>({ status: 'idle' });
  readonly noWorker = typeof Worker === 'undefined';

  private readonly task = new WorkerTask<Omit<RegexRequest, 'id'>, RegexResponse>(() => new Worker(new URL('./regex.worker', import.meta.url), { type: 'module' }));
  private timer: ReturnType<typeof setTimeout> | null = null;

  readonly flagString = computed(() => SUPPORTED_FLAGS.filter((f) => this.flags().has(f)).join(''));
  readonly compiled = computed(() => compileRegex(this.pattern(), this.flagString()));
  readonly warnings = computed(() => {
    const w = regexWarnings(this.pattern());
    if (this.text().length > 200_000) w.push('long-text');
    return w;
  });
  readonly run = computed(() => {
    const s = this.state();
    return s.status === 'done' ? s.run : null;
  });
  readonly segs = computed(() => {
    const r = this.run();
    return r ? segments(this.text(), r.matches) : [];
  });

  constructor() {
    // Reexecuta (com pequena espera) quando padrão, flags, texto ou substituição mudam
    effect(() => {
      this.pattern();
      this.flagString();
      this.text();
      this.replacement();
      this.replaceOn();
      if (untracked(this.live)) untracked(() => this.schedule());
    });
    inject(DestroyRef).onDestroy(() => {
      if (this.timer) clearTimeout(this.timer);
      this.task.dispose();
    });
  }

  private schedule(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.execute(), 180);
  }

  async execute(): Promise<void> {
    const t = this.t();
    const compiled = this.compiled();
    if (!compiled.ok) {
      this.task.cancel();
      this.state.set({ status: 'error', message: fill(t.invalid, { msg: compiled.message }) });
      return;
    }
    const text = this.text();
    if (text.length > REGEX_TEXT_LIMIT) {
      this.state.set({ status: 'error', message: fill(t.tooLong, { n: REGEX_TEXT_LIMIT.toLocaleString(this.i18n.lang()) }) });
      return;
    }
    const replacement = this.replaceOn() ? this.replacement() : null;
    if (this.noWorker) {
      if (text.length > MAIN_THREAD_LIMIT) {
        this.state.set({ status: 'error', message: fill(t.noWorker, { n: MAIN_THREAD_LIMIT }) });
        return;
      }
      try {
        this.state.set({ status: 'done', run: runRegex(this.pattern(), this.flagString(), text, replacement) });
      } catch (e) {
        this.state.set({ status: 'error', message: fill(t.invalid, { msg: String(e) }) });
      }
      return;
    }
    this.state.set({ status: 'running' });
    try {
      const res = await this.task.run({ pattern: this.pattern(), flags: this.flagString(), text, replacement }, REGEX_TIMEOUT_MS);
      this.state.set(res.ok ? { status: 'done', run: res.run } : { status: 'error', message: fill(t.invalid, { msg: res.message }) });
    } catch (e) {
      const kind = e instanceof WorkerTaskError ? e.kind : 'crashed';
      if (kind === 'cancelled' && this.timer) return; // substituída por uma execução mais nova
      this.state.set({ status: 'error', message: kind === 'timeout' ? fill(t.timeout, { ms: REGEX_TIMEOUT_MS }) : kind === 'cancelled' ? t.cancelled : String(e) });
    }
  }

  cancel(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.task.cancel();
    this.state.set({ status: 'error', message: this.t().cancelled });
  }

  toggleFlag(f: RegexFlag): void {
    const next = new Set(this.flags());
    if (next.has(f)) next.delete(f);
    else {
      next.add(f);
      if (f === 'u') next.delete('v');
      if (f === 'v') next.delete('u');
    }
    this.flags.set(next);
  }

  usePreset(p: RegexPreset): void {
    this.preset.set(p);
    this.pattern.set(p.pattern);
    this.flags.set(new Set(p.flags.split('') as RegexFlag[]));
    this.text.set(p.sample);
  }

  onPattern(v: string): void {
    this.pattern.set(v);
    const p = this.preset();
    if (p && p.pattern !== v) this.preset.set(null);
  }

  escapeLiteral(): void {
    this.pattern.set(escapeRegex(this.pattern()));
  }

  async importFiles(files: File[]): Promise<void> {
    const f = files[0];
    try {
      const text = await readText(f);
      this.text.set(text.slice(0, REGEX_TEXT_LIMIT));
      this.notifier.info(this.c().fileRead(f.name, formatBytes(f.size, this.i18n.lang())));
    } catch {
      this.notifier.error(this.c().fileError(f.name));
    }
  }

  literal(): string {
    return `/${this.pattern().replace(/(?<!\\)\//g, '\\/')}/${this.flagString()}`;
  }

  copy(text: string): void {
    void this.notifier.copy(text);
  }

  exportJson(): void {
    const r = this.run();
    if (!r) return;
    const data = r.matches.map((m) => ({ index: m.index, start: m.start, end: m.end, value: m.value, groups: m.groups.map((g) => ({ index: g.index, name: g.name, value: g.value, start: g.start, end: g.end })) }));
    this.notifier.download(JSON.stringify({ pattern: this.pattern(), flags: this.flagString(), count: data.length, matches: data }, null, 2), 'regex-matches.json', 'application/json');
  }

  exportCsv(): void {
    const r = this.run();
    if (!r) return;
    const cell = (v: string | number | null) => {
      const s = v === null ? '' : String(v);
      // evita fórmulas ao abrir em planilhas (=, +, -, @)
      const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
      return /[",\n\r;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
    };
    const maxGroups = r.groupCount;
    const header = ['index', 'start', 'end', 'value', ...Array.from({ length: maxGroups }, (_, i) => `group${i + 1}`)];
    const lines = r.matches.map((m) => [m.index, m.start, m.end, m.value, ...m.groups.map((g) => g.value)].map(cell).join(','));
    this.notifier.download([header.join(','), ...lines].join('\r\n'), 'regex-matches.csv', 'text/csv');
  }

  val(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }

  checked(e: Event): boolean {
    return (e.target as HTMLInputElement).checked;
  }

  ms(n: number): string {
    return `${n.toLocaleString(this.i18n.lang(), { maximumFractionDigits: 2 })} ms`;
  }
}
