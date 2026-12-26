import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { JsonDiff, JsonValue, containerPaths, diffJson, formatJson, jsonStats, minifyJson, parseJson, ancestors, searchJson, sortKeys, treeRows } from '../../core/json';
import { JsonPathError, PathMatch, queryJsonPath } from '../../core/jsonpath';
import { schemaMessage, validateSchema } from '../../core/json-schema';
import { CodegenOptions, DEFAULT_CODEGEN, ambiguities, inferShape, intDecimalPaths, shapeToSchema, toJavaClasses, toJavaRecords, toTypeScript } from '../../core/infer';
import { CodeEditorComponent } from '../../../shared/editor/code-editor.component';
import { FileDropComponent } from '../../shared/file-drop.component';
import { formatBytes, readText } from '../../shared/file-io';
import { ToolNotifier } from '../../shared/tool-notifier.service';
import { ToolPageComponent } from '../../shared/tool-page.component';
import { SelectValueDirective } from '../../shared/select-value.directive';
import { fill, toolPairs } from '../../shared/tool-text';
import { toolsText } from '../../tools-strings';
import { DOC, ERRORS, EXAMPLES, PATH_EXAMPLES, SCHEMA_EXAMPLE, T } from './json-studio.content';
import { settledText } from '../../../shared/editor/settled';

type Tab = 'editor' | 'tree' | 'path' | 'schema' | 'compare' | 'code';
type CodeTarget = 'ts' | 'java-class' | 'java-record' | 'schema';

interface SchemaView {
  parseError?: string;
  valid?: boolean;
  errors?: { path: string; keyword: string; msg: string }[];
  unsupported?: string[];
}

interface DiffView {
  error?: string;
  rows?: JsonDiff[];
}

@Component({
  selector: 'app-json-studio',
  imports: [SelectValueDirective, ToolPageComponent, CodeEditorComponent, FileDropComponent],
  templateUrl: './json-studio.component.html',
  styleUrl: './json-studio.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JsonStudioComponent {
  readonly i18n = inject(I18nService);
  private readonly notifier = inject(ToolNotifier);
  readonly t = toolPairs(T);
  readonly c = toolsText();
  readonly doc = DOC;
  readonly examples = EXAMPLES;
  readonly pathExamples = PATH_EXAMPLES;
  readonly tabs: Tab[] = ['editor', 'tree', 'path', 'schema', 'compare', 'code'];

  readonly tab = signal<Tab>('editor');
  readonly text = signal(EXAMPLES[0].text);
  readonly indent = signal<'2' | '4' | 'tab'>('2');

  /** Texto usado pela análise: imediato em documentos comuns, após uma pausa em documentos grandes */
  private readonly analyzed = settledText(this.text);
  readonly parsed = computed(() => parseJson(this.analyzed()));
  readonly value = computed<JsonValue | undefined>(() => {
    const p = this.parsed();
    return p.ok ? p.value : undefined;
  });
  readonly error = computed(() => {
    const p = this.parsed();
    if (p.ok) return null;
    const msg = fill(this.i18n.t(ERRORS[p.error.code]), { found: p.error.found.split('\n')[0] });
    return { ...p.error, msg, where: fill(this.t().errorAt, { line: p.error.line, col: p.error.column }) };
  });
  readonly warnings = computed(() => {
    const p = this.parsed();
    return p.ok ? p.warnings.map((w) => fill(this.t().duplicateKey, { key: w.key, path: w.path, line: w.line })) : [];
  });
  readonly stats = computed(() => {
    const v = this.value();
    return v === undefined ? null : jsonStats(v, this.analyzed());
  });

  size(bytes: number): string {
    return formatBytes(bytes, this.i18n.lang());
  }

  // ----- Editor -----
  private indentValue(): number | '\t' {
    return this.indent() === 'tab' ? '\t' : Number(this.indent());
  }

  /** Ações explícitas usam sempre o texto atual, nunca uma análise ainda atrasada (documentos grandes) */
  private currentValue(): JsonValue | undefined {
    if (this.analyzed() === this.text()) return this.value();
    const p = parseJson(this.text());
    return p.ok ? p.value : undefined;
  }

  format(): void {
    const v = this.currentValue();
    if (v !== undefined) this.text.set(formatJson(v, this.indentValue()));
  }

  minify(): void {
    const v = this.currentValue();
    if (v !== undefined) this.text.set(minifyJson(v));
  }

  sort(): void {
    const v = this.currentValue();
    if (v !== undefined) this.text.set(formatJson(sortKeys(v, true, this.i18n.lang()), this.indentValue()));
  }

  loadExample(id: string): void {
    const ex = EXAMPLES.find((e) => e.id === id);
    if (ex) this.text.set(ex.text);
    this.expanded.set(new Set(['$']));
  }

  clear(): void {
    this.text.set('');
    this.notifier.info(this.c().cleared);
  }

  async importFiles(files: File[]): Promise<void> {
    const f = files[0];
    try {
      this.text.set(await readText(f));
      this.expanded.set(new Set(['$']));
      this.notifier.info(this.c().fileRead(f.name, this.size(f.size)));
    } catch {
      this.notifier.error(this.c().fileError(f.name));
    }
  }

  copy(text: string): void {
    void this.notifier.copy(text);
  }

  download(text: string, name: string, mime = 'application/json'): void {
    this.notifier.download(text, name, mime);
  }

  // ----- Árvore -----
  readonly expanded = signal<ReadonlySet<string>>(new Set(['$']));
  readonly treeLimit = 3000;
  readonly tree = computed(() => {
    const v = this.value();
    return v === undefined ? null : treeRows(v, this.expanded(), this.treeLimit);
  });
  readonly treeQuery = signal('');
  readonly searchKeys = signal(true);
  readonly searchValues = signal(true);
  readonly hits = computed(() => {
    const v = this.value();
    return v === undefined ? [] : searchJson(v, this.treeQuery().trim(), { keys: this.searchKeys(), values: this.searchValues() }, 200);
  });
  readonly focused = signal<string | null>(null);

  toggle(path: string): void {
    const next = new Set(this.expanded());
    if (next.has(path)) next.delete(path);
    else next.add(path);
    this.expanded.set(next);
  }

  expandAll(depth = Infinity): void {
    const v = this.value();
    if (v !== undefined) this.expanded.set(new Set(containerPaths(v, depth)));
  }

  collapseAll(): void {
    this.expanded.set(new Set());
  }

  reveal(path: string): void {
    const next = new Set(this.expanded());
    for (const a of ancestors(path)) next.add(a);
    this.expanded.set(next);
    this.focused.set(path);
    // Leva o foco à linha revelada depois que a árvore é redesenhada
    setTimeout(() => document.getElementById(this.rowId(path))?.focus());
  }

  rowId(path: string): string {
    let h = 0;
    for (let i = 0; i < path.length; i++) h = (h * 31 + path.charCodeAt(i)) | 0;
    return `js-row-${(h >>> 0).toString(36)}`;
  }

  // ----- JSONPath -----
  readonly pathExpr = signal('$.items[*].sku');
  readonly pathResult = computed<{ ok: true; matches: PathMatch[] } | { ok: false; msg: string } | null>(() => {
    const v = this.value();
    const expr = this.pathExpr().trim();
    if (v === undefined || !expr) return null;
    try {
      return { ok: true, matches: queryJsonPath(v, expr) };
    } catch (e) {
      if (e instanceof JsonPathError) return { ok: false, msg: fill(this.t().pathError, { at: e.at, msg: e.message }) };
      return { ok: false, msg: String(e) };
    }
  });

  show(v: JsonValue): string {
    const s = JSON.stringify(v);
    return s.length > 300 ? `${s.slice(0, 299)}…` : s;
  }

  pathResultsJson(): string {
    const r = this.pathResult();
    return r && r.ok ? JSON.stringify(r.matches.map((m) => m.value), null, 2) : '[]';
  }

  // ----- Schema -----
  readonly schemaText = signal(SCHEMA_EXAMPLE);
  readonly draft = signal<'2020-12' | '07'>('2020-12');
  readonly schemaChecked = signal(false);
  readonly schemaResult = computed<SchemaView | null>(() => {
    if (!this.schemaChecked()) return null;
    const v = this.value();
    if (v === undefined) return null;
    const sp = parseJson(this.schemaText());
    if (!sp.ok) return { parseError: fill(this.t().schemaParse, { msg: fill(this.i18n.t(ERRORS[sp.error.code]), { found: sp.error.found }) + ` (${sp.error.line}:${sp.error.column})` }) };
    const schema = sp.value;
    if (typeof schema !== 'boolean' && (schema === null || typeof schema !== 'object' || Array.isArray(schema))) return { parseError: fill(this.t().schemaParse, { msg: 'object/boolean' }) };
    const r = validateSchema(schema as boolean | Record<string, JsonValue>, v);
    return { valid: r.valid, errors: r.errors.map((e) => ({ path: e.path, keyword: e.keyword, msg: schemaMessage(e, this.i18n.lang()) })), unsupported: r.unsupported };
  });
  readonly inferredFrom = signal(false);
  readonly schemaAmbiguities = signal<string[]>([]);

  validateNow(): void {
    this.schemaChecked.set(false);
    this.schemaChecked.set(true);
  }

  generateSchema(): void {
    const v = this.currentValue();
    if (v === undefined) return;
    const samples = Array.isArray(v) ? v : [v];
    const shape = inferShape(samples);
    const schema = Array.isArray(v) ? { $schema: shapeToSchema(shape, this.draft())['$schema'], type: 'array', items: shapeToSchema(shape, this.draft(), false) } : shapeToSchema(shape, this.draft());
    this.schemaText.set(JSON.stringify(schema, null, 2));
    this.inferredFrom.set(true);
    this.schemaAmbiguities.set(this.describeAmbiguities(v));
    this.schemaChecked.set(false);
  }

  private describeAmbiguities(v: JsonValue): string[] {
    const samples = Array.isArray(v) ? v : [v];
    const amb = this.t().amb;
    const list = ambiguities(inferShape(samples), Array.isArray(v) ? '$[*]' : '$').map((a) => `${a.path}: ${amb[a.code]}`);
    for (const p of intDecimalPaths(samples)) list.push(`${Array.isArray(v) ? p.replace(/^\$/, '$[*]') : p}: ${amb['int-and-decimal']}`);
    return list.slice(0, 50);
  }

  // ----- Comparação -----
  readonly bText = signal(EXAMPLES[0].text.replace('"PAID"', '"SHIPPED"').replace('"quantity": 2', '"quantity": 3').replace('"coupon": null', '"coupon": "WELCOME10"'));
  readonly compared = signal(false);
  readonly diff = computed<DiffView | null>(() => {
    if (!this.compared()) return null;
    const a = this.value();
    if (a === undefined) return null;
    const b = parseJson(this.bText());
    if (!b.ok) return { error: fill(this.t().compareB, { msg: `${fill(this.i18n.t(ERRORS[b.error.code]), { found: b.error.found })} (${b.error.line}:${b.error.column})` }) };
    return { rows: diffJson(a, b.value) };
  });

  compareNow(): void {
    this.compared.set(false);
    this.compared.set(true);
  }

  copyEditorToB(): void {
    this.bText.set(this.text());
  }

  // ----- Geração de código -----
  readonly target = signal<CodeTarget>('ts');
  readonly opts = signal<CodegenOptions>({ ...DEFAULT_CODEGEN });
  readonly generated = computed(() => {
    const v = this.value();
    if (v === undefined) return null;
    const o = this.opts();
    const shape = inferShape(Array.isArray(v) ? v : [v]);
    const s = Array.isArray(v) ? { kind: 'array' as const, items: shape, nullable: false } : shape;
    switch (this.target()) {
      case 'ts':
        return { code: toTypeScript(s, o), lang: 'typescript' as const, file: `${o.rootName || 'root'}.ts`, mime: 'text/typescript' };
      case 'java-class':
        return { code: toJavaClasses(s, o), lang: 'java' as const, file: `${o.rootName || 'Root'}.java`, mime: 'text/x-java' };
      case 'java-record':
        return { code: toJavaRecords(s, o), lang: 'java' as const, file: `${o.rootName || 'Root'}.java`, mime: 'text/x-java' };
      default:
        return { code: JSON.stringify(Array.isArray(v) ? { type: 'array', items: shapeToSchema(shape, this.draft(), false) } : shapeToSchema(shape, this.draft()), null, 2), lang: 'json' as const, file: 'schema.json', mime: 'application/json' };
    }
  });
  readonly codeAmbiguities = computed(() => {
    const v = this.value();
    return v === undefined ? [] : this.describeAmbiguities(v);
  });

  setOpt<K extends keyof CodegenOptions>(key: K, value: CodegenOptions[K]): void {
    this.opts.update((o) => ({ ...o, [key]: value }));
  }

  /** Nome de identificador: só letras, números e _ (evita gerar código inválido) */
  setName(key: 'rootName' | 'javaPackage', raw: string): void {
    const clean = key === 'rootName' ? raw.replace(/[^\w]/g, '').slice(0, 60) : raw.replace(/[^\w.]/g, '').slice(0, 120);
    this.setOpt(key, clean);
  }

  checked(e: Event): boolean {
    return (e.target as HTMLInputElement).checked;
  }

  val(e: Event): string {
    return (e.target as HTMLInputElement | HTMLSelectElement).value;
  }

  onTabKey(e: KeyboardEvent): void {
    const i = this.tabs.indexOf(this.tab());
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % this.tabs.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + this.tabs.length) % this.tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = this.tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    this.tab.set(this.tabs[next]);
    document.getElementById(`js-tab-${this.tabs[next]}`)?.focus();
  }

  tabLabel(tab: Tab): string {
    const t = this.t();
    return { editor: t.tabEditor, tree: t.tabTree, path: t.tabPath, schema: t.tabSchema, compare: t.tabCompare, code: t.tabCode }[tab];
  }
}
