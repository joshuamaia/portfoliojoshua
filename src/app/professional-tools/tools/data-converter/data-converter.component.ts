import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { ConvertOptions, ConvertResult, DATA_FORMATS, DEFAULT_CONVERT, DataFormat, ParseFailure, TextEncodingChoice, convert, decodeBytes, detectFormat } from '../../core/convert';
import { CsvDelimiter } from '../../core/csv';
import { EditorLanguage } from '../../../shared/editor/highlight';
import { JsonValue, utf8Length } from '../../core/json';
import { DIALECT_NAMES, SQL_DIALECTS, SqlDialect } from '../../core/sql-insert';
import { CodeEditorComponent } from '../../../shared/editor/code-editor.component';
import { FileDropComponent } from '../../shared/file-drop.component';
import { TEXT_FILE_LIMIT, formatBytes, readBytes } from '../../shared/file-io';
import { ToolNotifier } from '../../shared/tool-notifier.service';
import { ToolPageComponent } from '../../shared/tool-page.component';
import { SelectValueDirective } from '../../shared/select-value.directive';
import { fill, toolPairs } from '../../shared/tool-text';
import { toolsText } from '../../tools-strings';
import { ERRORS as JSON_ERRORS } from '../json-studio/json-studio.content';
import { CSV_ERRORS, DOC, EXAMPLES, FORMAT_EXT, FORMAT_NAMES, SQL_ERRORS, T, WARNINGS, XML_ERRORS } from './data-converter.content';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';
import { settledText } from '../../../shared/editor/settled';

const LANG: Record<DataFormat, EditorLanguage> = { json: 'json', yaml: 'yaml', xml: 'xml', csv: 'text', sql: 'sql' };

@Component({
  selector: 'app-data-converter',
  imports: [NumberValueDirective, SelectValueDirective, ToolPageComponent, CodeEditorComponent, FileDropComponent],
  templateUrl: './data-converter.component.html',
  styleUrl: './data-converter.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataConverterComponent {
  readonly i18n = inject(I18nService);
  private readonly notifier = inject(ToolNotifier);
  readonly t = toolPairs(T);
  readonly c = toolsText();
  readonly doc = DOC;
  readonly examples = EXAMPLES;
  readonly formats = DATA_FORMATS;
  readonly names = FORMAT_NAMES;
  readonly dialects = SQL_DIALECTS;
  readonly dialectNames = DIALECT_NAMES;
  readonly lang = LANG;

  readonly text = signal(EXAMPLES[0].text);
  readonly from = signal<DataFormat | 'auto'>('auto');
  readonly to = signal<DataFormat>(EXAMPLES[0].to);
  readonly opts = signal<ConvertOptions>(structuredClone(DEFAULT_CONVERT));
  readonly encoding = signal<TextEncodingChoice>('auto');
  readonly live = signal(true);
  readonly result = signal<ConvertResult | null>(null);
  readonly output = signal('');
  readonly busy = signal(false);
  readonly tooLarge = signal(false);

  /** A detecção faz parse completo: em textos grandes, só depois de uma pausa na digitação */
  private readonly analyzed = settledText(this.text);
  readonly detected = computed(() => detectFormat(this.analyzed()));
  readonly source = computed<DataFormat | null>(() => (this.from() === 'auto' ? this.detected() : (this.from() as DataFormat)));

  private seq = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    effect(() => {
      // dependências: entrada, formatos e opções
      const text = this.text();
      const src = this.source();
      const to = this.to();
      const o = this.opts();
      if (!untracked(this.live)) return;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => void this.run(text, src, to, o), text.length > 200_000 ? 600 : 200);
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  convertNow(): void {
    clearTimeout(this.timer);
    void this.run(this.text(), this.source(), this.to(), this.opts());
  }

  private async run(text: string, src: DataFormat | null, to: DataFormat, o: ConvertOptions): Promise<void> {
    const id = ++this.seq;
    this.tooLarge.set(utf8Length(text) > TEXT_FILE_LIMIT);
    if (!src || !text.trim() || this.tooLarge()) {
      this.result.set(null);
      this.output.set('');
      return;
    }
    this.busy.set(true);
    try {
      const r = await convert(text, src, to, o);
      if (id !== this.seq) return;
      this.result.set(r);
      this.output.set(r.ok ? r.output : '');
    } finally {
      if (id === this.seq) this.busy.set(false);
    }
  }

  // ----- Mensagens -----
  readonly failure = computed(() => {
    const r = this.result();
    return r && !r.ok ? this.failureText(r.failure) : null;
  });

  private failureText(f: ParseFailure): { title: string; where: string | null; msg: string } {
    const t = this.t();
    const tr = (x: { pt: string; en: string }) => this.i18n.t(x);
    const title = fill(t.errorTitle, { f: FORMAT_NAMES[f.format] });
    const at = (line?: number, col?: number) => (line ? fill(t.errorAt, { line, col: col ?? 1 }) : null);
    switch (f.format) {
      case 'json':
        return { title, where: at(f.error.line, f.error.column), msg: fill(tr(JSON_ERRORS[f.error.code]), { found: f.error.found.split('\n')[0] }) };
      case 'yaml':
        return { title, where: at(f.line, f.column), msg: f.message };
      case 'xml':
        return { title, where: null, msg: fill(tr(XML_ERRORS[f.code]), { msg: f.message }) };
      case 'csv':
        return { title, where: null, msg: t.empty };
      case 'sql':
        return { title, where: at(f.line, f.column), msg: fill(tr(SQL_ERRORS[f.code]), { found: f.found, expected: f.expected ?? '' }) };
    }
  }

  readonly warnings = computed(() => {
    const r = this.result();
    if (!r || !r.ok) return [];
    return r.warnings.map((w) => {
      const base = this.i18n.t(WARNINGS[w.code]);
      if (w.code === 'csv-errors') {
        const e = w.first;
        const detail = fill(this.i18n.t(CSV_ERRORS[e.code]), { found: e.found ?? '', expected: e.expected ?? '' });
        return fill(base, { n: w.n, line: e.line, detail });
      }
      const params: Record<string, string | number> = {};
      for (const [k, v] of Object.entries(w)) if (k !== 'code' && (typeof v === 'string' || typeof v === 'number')) params[k] = v;
      return fill(base, params);
    });
  });

  readonly ok = computed(() => {
    const r = this.result();
    return r && r.ok ? r : null;
  });

  size(n: number): string {
    return formatBytes(n, this.i18n.lang());
  }

  ms(n: number): string {
    return `${n < 10 ? n.toFixed(1) : Math.round(n)} ms`;
  }

  cell(v: JsonValue): string {
    if (v === null) return '';
    return typeof v === 'object' ? JSON.stringify(v) : String(v);
  }

  // ----- Ações -----
  setFrom(v: string): void {
    this.from.set(v === 'auto' ? 'auto' : (v as DataFormat));
  }

  setTo(v: string): void {
    this.to.set(v as DataFormat);
  }

  loadExample(id: string): void {
    const ex = EXAMPLES.find((e) => e.id === id);
    if (!ex) return;
    this.text.set(ex.text);
    this.from.set('auto');
    this.to.set(ex.to);
    if (ex.id === 'csv-json') this.patch('csvIn', { decimal: ',' });
    else this.patch('csvIn', { decimal: '.' });
  }

  /** Resultado vira entrada; o destino passa a ser a origem (ida e volta) */
  swap(): void {
    const r = this.ok();
    const src = this.source();
    if (!r || !src) return;
    this.text.set(this.output());
    this.from.set(this.to());
    this.to.set(src);
  }

  clear(): void {
    this.text.set('');
    this.notifier.info(this.c().cleared);
  }

  async importFiles(files: File[]): Promise<void> {
    const f = files[0];
    try {
      const { text, encoding } = decodeBytes(await readBytes(f), this.encoding());
      this.text.set(text);
      const ext = f.name.split('.').pop()?.toLowerCase();
      const byExt: Record<string, DataFormat> = { json: 'json', yaml: 'yaml', yml: 'yaml', xml: 'xml', csv: 'csv', tsv: 'csv', sql: 'sql' };
      this.from.set(ext && byExt[ext] ? byExt[ext] : 'auto');
      this.notifier.info(`${this.c().fileRead(f.name, this.size(f.size))} ${fill(this.t().readAs, { enc: encoding.toUpperCase() })}`);
    } catch {
      this.notifier.error(this.c().fileError(f.name));
    }
  }

  copy(): void {
    void this.notifier.copy(this.output());
  }

  download(): void {
    const f = FORMAT_EXT[this.to()];
    this.notifier.download(this.output(), `converted.${f.ext}`, f.mime);
  }

  // ----- Opções -----
  patch<K extends keyof ConvertOptions>(key: K, value: Partial<ConvertOptions[K]>): void {
    this.opts.update((o) => ({ ...o, [key]: { ...o[key], ...value } }));
  }

  setJsonIndent(v: string): void {
    this.patch('json', { indent: v === 'tab' ? '\t' : Number(v) });
  }

  setDelimiter(which: 'in' | 'out', v: string): void {
    const d = (v === 'tab' ? '\t' : v) as CsvDelimiter | 'auto';
    if (which === 'in') this.patch('csvIn', { delimiter: d });
    else this.patch('csvOut', { delimiter: d === 'auto' ? ',' : d });
  }

  delimValue(d: string): string {
    return d === '\t' ? 'tab' : d;
  }

  setDialect(v: string): void {
    this.patch('sql', { dialect: v as SqlDialect });
  }

  setColumns(v: string): void {
    this.patch('sql', { columns: v ? v.split(',') : [] });
  }

  setBatch(v: string): void {
    const n = Math.max(1, Math.min(10_000, Math.floor(Number(v)) || 1));
    this.patch('sql', { batch: n });
  }

  limit(): string {
    return this.size(TEXT_FILE_LIMIT);
  }

  val(e: Event): string {
    return (e.target as HTMLInputElement | HTMLSelectElement).value;
  }

  checked(e: Event): boolean {
    return (e.target as HTMLInputElement).checked;
  }
}
