import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { isArrayOf, isBoolean, isOneOf, isRecord } from '../../../engineering-playground/shared/lab-storage.service';
import { utf8Length } from '../../core/json';
import { BUILTIN_TYPES, CustomRule, PRIVACY_TEXT_LIMIT, MAX_DETECTIONS, PiiType, PrivacyState, Replacement, STRATEGIES, Strategy, StructuredItem, countByType, newState, parsePropertyList } from '../../core/privacy';
import { PRIVACY_FORMATS, PrivacyFormat, StructureWarning, extract, formatFromName } from '../../core/privacy-structure';
import { randomSeed } from '../../core/random';
import { regexWarnings } from '../../core/regex';
import { EditorLanguage } from '../../../shared/editor/highlight';
import { CodeEditorComponent } from '../../../shared/editor/code-editor.component';
import { FileDropComponent } from '../../shared/file-drop.component';
import { formatBytes, readText } from '../../shared/file-io';
import { ToolNotifier } from '../../shared/tool-notifier.service';
import { ToolPageComponent } from '../../shared/tool-page.component';
import { SelectValueDirective } from '../../shared/select-value.directive';
import { ToolPrefsService } from '../../shared/tool-prefs.service';
import { fill, toolPairs } from '../../shared/tool-text';
import { WorkerTask, WorkerTaskError } from '../../shared/worker-task';
import { toolsText } from '../../tools-strings';
import { DOC, EXAMPLES, PrivacyTab, T } from './data-privacy.content';
import { ItemDetection, PrivacyJob, PrivacyResponse } from './data-privacy.messages';

const BUDGET_MS = 15_000;
const HIGHLIGHT_CHARS = 200_000;
const TABLE_ROWS = 500;
const MAX_RULES = 20;
/** Tipos com estratégia configurável na tabela (custom e property aparecem quando usados) */
const CONFIG_TYPES: PiiType[] = [...BUILTIN_TYPES, 'custom', 'property'];

const DEFAULT_STRATEGIES: Record<PiiType, Strategy> = {
  cpf: 'partial',
  cnpj: 'partial',
  email: 'partial',
  phone: 'partial',
  cep: 'partial',
  ipv4: 'partial',
  ipv6: 'partial',
  card: 'partial',
  uuid: 'pseudonym',
  date: 'keep',
  jwt: 'full',
  secret: 'full',
  custom: 'pseudonym',
  property: 'pseudonym',
};

const isRule = (v: unknown): v is CustomRule => isRecord(v) && typeof v['name'] === 'string' && typeof v['pattern'] === 'string' && typeof v['ignoreCase'] === 'boolean' && v['pattern'].length <= 500 && v['name'].length <= 60;

interface Analysis {
  format: PrivacyFormat;
  items: StructuredItem[];
  output: string;
  detections: ItemDetection[];
  replacements: Replacement[];
  warnings: StructureWarning[];
  truncated: boolean;
  ms: number;
  /** texto analisado (para o destaque) */
  source: string;
}

export interface Segment {
  text: string;
  type: PiiType | null;
  title?: string;
}

function randomKey(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(32));
}

@Component({
  selector: 'app-data-privacy',
  imports: [SelectValueDirective, ToolPageComponent, CodeEditorComponent, FileDropComponent],
  templateUrl: './data-privacy.component.html',
  styleUrl: './data-privacy.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataPrivacyComponent {
  readonly i18n = inject(I18nService);
  private readonly notifier = inject(ToolNotifier);
  private readonly prefs = inject(ToolPrefsService);
  readonly t = toolPairs(T);
  readonly c = toolsText();
  readonly doc = DOC;
  readonly examples = EXAMPLES;
  readonly tabs: PrivacyTab[] = ['analyze', 'compare', 'rules', 'report'];
  readonly formats = PRIVACY_FORMATS;
  readonly strategyList = STRATEGIES;
  readonly maxText = PRIVACY_TEXT_LIMIT;

  private readonly task = new WorkerTask<PrivacyJob, PrivacyResponse>(() => new Worker(new URL('./data-privacy.worker', import.meta.url), { type: 'module' }));

  readonly tab = signal<PrivacyTab>('analyze');
  readonly text = signal(EXAMPLES[0].text);
  readonly format = signal<PrivacyFormat>(EXAMPLES[0].format);
  readonly properties = signal(EXAMPLES[0].properties);
  readonly live = signal(this.prefs.readOption('data-privacy', 'live', isBoolean, true));
  readonly enabled = signal<Set<PiiType>>(new Set(this.prefs.readOption('data-privacy', 'types', isArrayOf(isOneOf(BUILTIN_TYPES), 20), BUILTIN_TYPES)));
  readonly strategies = signal<Record<PiiType, Strategy>>(this.readStrategies());
  readonly keepRules = signal(this.prefs.readOption('data-privacy', 'keepRules', isBoolean, false));
  readonly rules = signal<CustomRule[]>(this.keepRules() ? this.prefs.readOption('data-privacy', 'rules', isArrayOf(isRule, MAX_RULES), []) : []);
  readonly showOriginals = signal(false);

  readonly busy = signal(false);
  readonly error = signal<string | null>(null);
  readonly result = signal<Analysis | null>(null);

  /** Estado da sessão: só em memória */
  private state: PrivacyState = newState(randomSeed());
  private hmacKey = randomKey();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private seq = 0;

  constructor() {
    effect(() => {
      const job = this.jobInputs();
      if (!untracked(this.live)) return;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => void this.analyze(job), 400);
    });
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.timer);
      this.task.dispose();
    });
  }

  private readStrategies(): Record<PiiType, Strategy> {
    const saved = this.prefs.readOption('data-privacy', 'strategies', isRecord, {});
    const out = { ...DEFAULT_STRATEGIES };
    for (const k of CONFIG_TYPES) {
      const v = saved[k];
      if (typeof v === 'string' && (STRATEGIES as string[]).includes(v)) out[k] = v as Strategy;
    }
    return out;
  }

  selectTab(t: PrivacyTab): void {
    this.tab.set(t);
  }

  onTabKey(e: KeyboardEvent): void {
    const i = this.tabs.indexOf(this.tab());
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? this.tabs.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const t = this.tabs[(next + this.tabs.length) % this.tabs.length];
    this.tab.set(t);
    document.getElementById('dp-tab-' + t)?.focus();
  }

  // ----- entradas -----
  readonly sizeError = computed(() => (utf8Length(this.text()) > PRIVACY_TEXT_LIMIT ? fill(this.t().tooLarge, { max: formatBytes(PRIVACY_TEXT_LIMIT, this.i18n.lang()) }) : null));

  private readonly jobInputs = computed(() => ({
    text: this.text(),
    format: this.format(),
    properties: this.format() === 'text' ? [] : parsePropertyList(this.properties()),
    types: [...this.enabled(), ...(this.rules().some((r) => r.pattern) ? (['custom'] as PiiType[]) : [])],
    custom: this.rules().filter((r) => r.pattern),
    strategies: this.strategies(),
  }));

  readonly ruleRisks = computed(() => this.rules().map((r) => (r.pattern ? regexWarnings(r.pattern).some((w) => w !== 'long-text') : false)));

  setText(v: string): void {
    this.text.set(v);
  }

  setFormat(v: string): void {
    if ((PRIVACY_FORMATS as string[]).includes(v)) this.format.set(v as PrivacyFormat);
  }

  setLive(on: boolean): void {
    this.live.set(on);
    this.prefs.writeOption('data-privacy', 'live', on);
    if (on) void this.analyze();
  }

  loadExample(id: string): void {
    const ex = EXAMPLES.find((e) => e.id === id);
    if (!ex) return;
    this.format.set(ex.format);
    this.properties.set(ex.properties);
    this.text.set(ex.text);
    if (!this.live()) void this.analyze();
  }

  async importFile(files: File[]): Promise<void> {
    const f = files[0];
    if (!f) return;
    try {
      const text = await readText(f);
      this.format.set(formatFromName(f.name));
      this.text.set(text);
      this.notifier.info(this.c().fileRead(f.name, formatBytes(f.size, this.i18n.lang())));
      if (!this.live()) void this.analyze();
    } catch {
      this.notifier.error(this.c().fileError(f.name));
    }
  }

  toggleType(type: PiiType, on: boolean): void {
    this.enabled.update((s) => {
      const n = new Set(s);
      if (on) n.add(type);
      else n.delete(type);
      return n;
    });
    this.prefs.writeOption('data-privacy', 'types', [...this.enabled()]);
  }

  setStrategy(type: PiiType, v: string): void {
    if (!(STRATEGIES as string[]).includes(v)) return;
    this.strategies.update((s) => ({ ...s, [type]: v as Strategy }));
    this.prefs.writeOption('data-privacy', 'strategies', this.strategies());
  }

  setAllStrategies(v: string): void {
    if (!(STRATEGIES as string[]).includes(v)) return;
    this.strategies.set(Object.fromEntries(CONFIG_TYPES.map((k) => [k, v])) as Record<PiiType, Strategy>);
    this.prefs.writeOption('data-privacy', 'strategies', this.strategies());
  }

  // ----- análise -----
  async analyze(inputs = this.jobInputs()): Promise<void> {
    clearTimeout(this.timer);
    const t = this.t();
    if (this.sizeError()) {
      this.error.set(this.sizeError());
      return;
    }
    if (!inputs.text.trim()) {
      this.task.cancel();
      this.result.set(null);
      this.error.set(null);
      this.busy.set(false);
      return;
    }
    const seq = ++this.seq;
    const ex = await extract(inputs.text, inputs.format);
    if (seq !== this.seq) return;
    if (!ex.ok) {
      this.result.set(null);
      this.error.set(fill(t.parseError, { fmt: inputs.format.toUpperCase(), msg: ex.message }) + (ex.line ? fill(t.parseLine, { line: ex.line }) : ''));
      return;
    }
    this.busy.set(true);
    this.error.set(null);
    try {
      const res = await this.task.run({ items: ex.items, properties: inputs.properties, types: inputs.types, custom: inputs.custom, strategies: inputs.strategies, state: this.state, hmacKey: this.hmacKey }, BUDGET_MS);
      if (seq !== this.seq) return;
      if (!res.ok) {
        this.result.set(null);
        this.error.set(res.code === 'custom-rule' ? fill(t.ruleError, { n: res.index + 1, msg: res.message === 'empty-match' ? t.ruleEmptyMatch : res.message }) : t.failed);
        return;
      }
      this.state = res.state;
      const built = await ex.rebuild(res.outputs);
      if (seq !== this.seq) return;
      this.result.set({ format: inputs.format, items: ex.items, output: built.text, detections: res.detections, replacements: res.replacements, warnings: built.warnings, truncated: res.truncated, ms: res.ms, source: inputs.text });
    } catch (e) {
      if (seq !== this.seq) return;
      const kind = e instanceof WorkerTaskError ? e.kind : 'crashed';
      this.result.set(null);
      this.error.set(kind === 'timeout' ? fill(t.timeout, { s: BUDGET_MS / 1000 }) : kind === 'cancelled' ? t.cancelled : t.failed);
    } finally {
      if (seq === this.seq) this.busy.set(false);
    }
  }

  cancel(): void {
    this.seq++;
    this.task.cancel();
    this.busy.set(false);
    this.error.set(this.t().cancelled);
  }

  /** Apaga conteúdo, resultados, mapa de substituições e chave HMAC */
  clearSession(): void {
    this.seq++;
    clearTimeout(this.timer);
    this.task.dispose();
    this.text.set('');
    this.properties.set('');
    this.result.set(null);
    this.error.set(null);
    this.busy.set(false);
    this.showOriginals.set(false);
    this.state = newState(randomSeed());
    this.hmacKey = randomKey();
    if (!this.keepRules()) this.rules.set([]);
    this.notifier.info(this.t().cleared);
  }

  // ----- resultados -----
  readonly counts = computed(() => countByType(this.result()?.detections ?? []));
  readonly configRows = computed(() => {
    const counts = this.counts();
    const props = this.format() !== 'text' && parsePropertyList(this.properties()).length > 0;
    const custom = this.rules().some((r) => r.pattern);
    return CONFIG_TYPES.filter((k) => BUILTIN_TYPES.includes(k) || (k === 'custom' && custom) || (k === 'property' && props)).map((type) => ({
      type,
      builtin: BUILTIN_TYPES.includes(type),
      count: counts[type] ?? 0,
    }));
  });
  readonly total = computed(() => this.result()?.detections.length ?? 0);
  readonly usesHash = computed(() => Object.values(this.strategies()).includes('hash'));

  /** Trechos para o destaque (só no modo texto) */
  readonly segments = computed<Segment[] | null>(() => {
    const r = this.result();
    if (!r || r.format !== 'text') return null;
    const text = r.source.slice(0, HIGHLIGHT_CHARS);
    const out: Segment[] = [];
    let last = 0;
    for (const d of r.detections) {
      if (d.start >= text.length) break;
      if (d.start > last) out.push({ text: text.slice(last, d.start), type: null });
      out.push({ text: text.slice(d.start, Math.min(d.end, text.length)), type: d.type, title: this.typeLabel(d.type, d.rule) });
      last = d.end;
    }
    if (last < text.length) out.push({ text: text.slice(last), type: null });
    return out;
  });
  readonly highlightCut = computed(() => (this.result()?.source.length ?? 0) > HIGHLIGHT_CHARS);
  readonly highlightLimit = HIGHLIGHT_CHARS;

  /** Linhas da tabela de ocorrências (limitadas) */
  readonly rows = computed(() => {
    const r = this.result();
    if (!r) return [];
    const byPos = new Map(r.replacements.map((x) => [`${x.item}:${x.start}`, x.replacement]));
    const lineStarts: number[] = [];
    if (r.format === 'text') {
      lineStarts.push(0);
      for (let i = 0; i < r.source.length; i++) if (r.source.charCodeAt(i) === 10) lineStarts.push(i + 1);
    }
    const lineOf = (pos: number) => {
      let lo = 0;
      let hi = lineStarts.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (lineStarts[mid] <= pos) lo = mid;
        else hi = mid - 1;
      }
      return lo + 1;
    };
    const lang = this.i18n.lang();
    return r.detections.slice(0, TABLE_ROWS).map((d) => {
      const item = r.items[d.item];
      const original = item.text.slice(d.start, d.end);
      return {
        key: `${d.item}:${d.start}`,
        location: r.format === 'text' ? (lang === 'en' ? `line ${lineOf(d.start)}` : `linha ${lineOf(d.start)}`) : item.path,
        type: d.type,
        label: this.typeLabel(d.type, d.rule),
        unchecked: !!d.unchecked,
        original: original.length > 120 ? original.slice(0, 117) + '…' : original,
        replacement: byPos.get(`${d.item}:${d.start}`) ?? original,
      };
    });
  });
  readonly tableLimit = TABLE_ROWS;

  typeLabel(type: PiiType, rule?: string): string {
    const t = this.t();
    const base = t.typeNames[type];
    if (type === 'secret' && rule) return `${base} · ${t.secretKinds[rule] ?? rule}`;
    if ((type === 'custom' || type === 'property') && rule) return `${base} · ${rule}`;
    return base;
  }

  summary(): string {
    const r = this.result();
    return r ? fill(this.t().summary, { n: r.detections.length.toLocaleString(this.i18n.lang()), ms: Math.max(1, Math.round(r.ms)) }) : '';
  }

  truncatedText(): string {
    return fill(this.t().truncated, { n: MAX_DETECTIONS.toLocaleString(this.i18n.lang()) });
  }

  tableLimitText(): string {
    return fill(this.t().tableLimit, { n: TABLE_ROWS, total: this.total().toLocaleString(this.i18n.lang()) });
  }

  private ext(): string {
    const f = this.result()?.format ?? 'text';
    return f === 'text' ? 'txt' : f;
  }

  copyResult(): void {
    const r = this.result();
    if (r) void this.notifier.copy(r.output);
  }

  downloadResult(): void {
    const r = this.result();
    if (r) this.notifier.download(r.output, `conteudo-tratado.${this.ext()}`, 'text/plain');
  }

  // ----- regras personalizadas -----
  addRule(): void {
    if (this.rules().length >= MAX_RULES) return;
    this.rules.update((r) => [...r, { name: '', pattern: '', ignoreCase: false }]);
    this.saveRules();
  }

  patchRule(i: number, patch: Partial<CustomRule>): void {
    this.rules.update((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
    this.saveRules();
  }

  removeRule(i: number): void {
    this.rules.update((r) => r.filter((_, j) => j !== i));
    this.saveRules();
  }

  setKeepRules(on: boolean): void {
    this.keepRules.set(on);
    this.prefs.writeOption('data-privacy', 'keepRules', on);
    if (on) this.saveRules();
    else this.prefs.removeOption('data-privacy', 'rules');
  }

  private saveRules(): void {
    if (this.keepRules()) this.prefs.writeOption('data-privacy', 'rules', this.rules());
  }

  // ----- relatório (sem valores originais) -----
  readonly report = computed(() => {
    const r = this.result();
    if (!r) return null;
    const counts = this.counts();
    const strategies = this.strategies();
    const types = (Object.keys(counts) as PiiType[]).map((type) => ({ type, count: counts[type] ?? 0, strategy: strategies[type] }));
    return {
      generatedAt: new Date().toISOString(),
      tool: 'Data Privacy Studio',
      format: r.format,
      inputBytes: utf8Length(r.source),
      outputBytes: utf8Length(r.output),
      occurrences: r.detections.length,
      replaced: r.replacements.length,
      truncated: r.truncated,
      types,
      propertiesTreatedEntirely: r.format === 'text' ? [] : parsePropertyList(this.properties()),
      customRules: this.rules()
        .filter((x) => x.pattern)
        .map((x) => x.name || '(sem nome)'),
      warnings: r.warnings,
      limitations: DOC.limitations.map((x) => this.i18n.t(x)),
    };
  });

  reportMarkdown(): string {
    const rep = this.report();
    if (!rep) return '';
    const t = this.t();
    const en = this.i18n.lang() === 'en';
    const lines = [
      `# ${en ? 'Data Privacy Studio report' : 'Relatório do Data Privacy Studio'}`,
      '',
      `- ${en ? 'Generated at' : 'Gerado em'}: ${rep.generatedAt}`,
      `- ${t.format}: ${t.formats[rep.format]}`,
      `- ${en ? 'Input' : 'Entrada'}: ${formatBytes(rep.inputBytes, this.i18n.lang())} · ${en ? 'output' : 'saída'}: ${formatBytes(rep.outputBytes, this.i18n.lang())}`,
      `- ${t.occurrences}: ${rep.occurrences} (${en ? 'replaced' : 'substituídas'}: ${rep.replaced})${rep.truncated ? ` — ${this.truncatedText()}` : ''}`,
      '',
      `| ${t.type} | ${t.count} | ${t.strategy} |`,
      '|---|---:|---|',
      ...rep.types.map((x) => `| ${t.typeNames[x.type]} | ${x.count} | ${t.strategies[x.strategy]} |`),
      '',
    ];
    if (rep.propertiesTreatedEntirely.length) lines.push(`${t.properties}: ${rep.propertiesTreatedEntirely.join(', ')}`, '');
    if (rep.customRules.length) lines.push(`${t.rulesTitle}: ${rep.customRules.join(', ')}`, '');
    if (rep.warnings.length) lines.push(`## ${en ? 'Warnings' : 'Avisos'}`, '', ...rep.warnings.map((w) => `- ${t.warnings[w]}`), '');
    lines.push(`## ${en ? 'Limitations' : 'Limitações'}`, '', `- ${t.disclaimer}`, ...rep.limitations.map((x) => `- ${x}`), '');
    lines.push(en ? '_The original values are not included in this report._' : '_Os valores originais não fazem parte deste relatório._', '');
    return lines.join('\n');
  }

  downloadReport(kind: 'md' | 'json'): void {
    const rep = this.report();
    if (!rep) return;
    if (kind === 'json') this.notifier.download(JSON.stringify(rep, null, 2), 'relatorio-privacidade.json', 'application/json');
    else this.notifier.download(this.reportMarkdown(), 'relatorio-privacidade.md', 'text/markdown');
  }

  // ----- utilitários de template -----
  lang(f: PrivacyFormat): EditorLanguage {
    return f === 'json' || f === 'yaml' || f === 'xml' ? f : 'text';
  }

  val(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }

  checked(e: Event): boolean {
    return (e.target as HTMLInputElement).checked;
  }
}
