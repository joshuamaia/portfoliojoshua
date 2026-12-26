import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { JsonValue, parseJson } from '../../core/json';
import { schemaMessage } from '../../core/json-schema';
import {
  Endpoint,
  HTTP_METHODS,
  HttpMethod,
  Issue,
  MockLog,
  MockResponse,
  Obj,
  PARAM_LOCATIONS,
  deref,
  effectiveParams,
  exampleFromSchema,
  isObj,
  jsonMedia,
  listEndpoints,
  operationOf,
  simulate,
  sampleCredential,
  toCurl,
  toFetch,
  toJavaDtos,
  toTypeScriptModels,
  validateOpenApi,
  validatePayload,
} from '../../core/openapi';
import {
  BodyDraft,
  DraftError,
  OperationDraft,
  ParamDraft,
  PropDraft,
  ResponseDraft,
  SECURITY_PRESETS,
  SchemaDraft,
  SecurityPreset,
  addSecurityScheme,
  countRefs,
  emptyProp,
  newOperation,
  readOperation,
  readSchemaDraft,
  removeOperation,
  removeSchema,
  removeSecurityScheme,
  schemaNames,
  securitySchemeNames,
  writeOperation,
  writeSchema,
} from '../../core/openapi-edit';
import { parseYaml, toYaml } from '../../core/yaml';
import { CodeEditorComponent } from '../../../shared/editor/code-editor.component';
import { FileDropComponent } from '../../shared/file-drop.component';
import { ToolNotifier } from '../../shared/tool-notifier.service';
import { ToolPageComponent } from '../../shared/tool-page.component';
import { SelectValueDirective } from '../../shared/select-value.directive';
import { fill, toolPairs } from '../../shared/tool-text';
import { toolsText } from '../../tools-strings';
import { ApiTab, DOC, ISSUES, T } from './api-contract.content';
import { ERRORS as JSON_ERRORS } from '../json-studio/json-studio.content';
import { BROKEN_API, MINIMAL_31, ORDERS_API } from './api-samples';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

type EditorFormat = 'json' | 'yaml';
type CodeOutput = 'ts' | 'java' | 'curl' | 'fetch';
type PayloadTarget = { kind: 'request'; method: HttpMethod; path: string } | { kind: 'response'; method: HttpMethod; path: string; status: string } | { kind: 'schema'; name: string };

interface LogEntry extends MockLog {
  at: string;
  seq: number;
}

const UNDO_MAX = 30;
const epKey = (e: { method: string; path: string }) => `${e.method} ${e.path}`;

@Component({
  selector: 'app-api-contract',
  imports: [NumberValueDirective, SelectValueDirective, ToolPageComponent, CodeEditorComponent, FileDropComponent],
  templateUrl: './api-contract.component.html',
  styleUrl: './api-contract.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApiContractComponent {
  readonly i18n = inject(I18nService);
  private readonly notifier = inject(ToolNotifier);
  readonly t = toolPairs(T);
  readonly c = toolsText();
  readonly doc_ = DOC;
  readonly tabs: ApiTab[] = ['contract', 'endpoints', 'schemas', 'payloads', 'mock', 'code'];
  readonly methods = HTTP_METHODS;
  readonly locations = PARAM_LOCATIONS;
  readonly presets = Object.keys(SECURITY_PRESETS) as SecurityPreset[];
  readonly propTypes: PropDraft['type'][] = ['string', 'integer', 'number', 'boolean', 'array', 'object', 'ref', 'raw'];
  readonly paramTypes: ParamDraft['type'][] = ['string', 'integer', 'number', 'boolean', 'array'];

  readonly tab = signal<ApiTab>('contract');
  readonly format = signal<EditorFormat>('yaml');
  readonly text = signal('');
  /** última versão válida do contrato (as abas trabalham sobre ela) */
  readonly doc = signal<JsonValue>(ORDERS_API);
  readonly parseError = signal<{ text: string; line: number | null } | null>(null);
  readonly parsing = signal(false);
  private undoStack: JsonValue[] = [];
  readonly canUndo = signal(false);
  private parseSeq = 0;
  private parseTimer: ReturnType<typeof setTimeout> | null = null;
  private mockTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    void this.load(ORDERS_API);
    inject(DestroyRef).onDestroy(() => {
      if (this.parseTimer) clearTimeout(this.parseTimer);
      if (this.mockTimer) clearTimeout(this.mockTimer);
    });
  }

  selectTab(t: ApiTab): void {
    this.tab.set(t);
  }

  onTabKey(e: KeyboardEvent): void {
    const i = this.tabs.indexOf(this.tab());
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? this.tabs.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const t = this.tabs[(next + this.tabs.length) % this.tabs.length];
    this.tab.set(t);
    document.getElementById('ac-tab-' + t)?.focus();
  }

  // ================= Contrato =================
  private async serialize(v: JsonValue): Promise<string> {
    return this.format() === 'json' ? JSON.stringify(v, null, 2) + '\n' : await toYaml(v);
  }

  async load(v: JsonValue, keepUndo = false): Promise<void> {
    if (!keepUndo) {
      this.undoStack = [];
      this.canUndo.set(false);
    }
    this.doc.set(structuredClone(v));
    this.parseError.set(null);
    this.text.set(await this.serialize(v));
    this.resetSelections();
  }

  private resetSelections(): void {
    this.opDraft.set(null);
    this.schemaDraft.set(null);
    const eps = this.endpoints();
    if (!eps.some((e) => epKey(e) === this.mockEp())) this.mockEp.set(eps[0] ? epKey(eps[0]) : '');
    this.prepareMock();
  }

  /** Alteração feita pelos formulários: guarda para desfazer e reescreve o texto */
  private async apply(next: JsonValue, message?: string): Promise<void> {
    this.undoStack = [...this.undoStack.slice(-(UNDO_MAX - 1)), this.doc()];
    this.canUndo.set(true);
    this.doc.set(next);
    this.parseError.set(null);
    this.text.set(await this.serialize(next));
    if (message) this.notifier.info(message);
  }

  async undo(): Promise<void> {
    const prev = this.undoStack.pop();
    this.canUndo.set(this.undoStack.length > 0);
    if (prev === undefined) return;
    this.doc.set(prev);
    this.text.set(await this.serialize(prev));
    this.opDraft.set(null);
    this.schemaDraft.set(null);
  }

  example(kind: 'orders' | '31' | 'broken' | 'new'): void {
    const v: JsonValue =
      kind === 'orders' ? ORDERS_API : kind === '31' ? MINIMAL_31 : kind === 'broken' ? BROKEN_API : { openapi: '3.1.0', info: { title: 'Nova API', version: '0.1.0' }, servers: [{ url: 'https://api.example.com' }], paths: {} };
    void this.load(v);
  }

  async setFormat(f: string): Promise<void> {
    this.format.set(f === 'json' ? 'json' : 'yaml');
    // converte a última versão válida (texto com erro não é convertido)
    this.text.set(await this.serialize(this.doc()));
    this.parseError.set(null);
  }

  onText(v: string): void {
    this.text.set(v);
    if (this.parseTimer) clearTimeout(this.parseTimer);
    this.parseTimer = setTimeout(() => void this.parseText(), 300);
  }

  async parseText(): Promise<void> {
    const seq = ++this.parseSeq;
    const text = this.text();
    const t = this.t();
    this.parsing.set(true);
    try {
      let value: JsonValue;
      if (this.format() === 'json' || /^\s*[{[]/.test(text)) {
        const r = parseJson(text);
        if (!r.ok) {
          if (seq === this.parseSeq) this.parseError.set({ text: fill(t.parseError, { fmt: 'JSON', msg: fill(this.i18n.t(JSON_ERRORS[r.error.code]), { found: r.error.found }) }) + fill(t.parseLine, { line: r.error.line, col: r.error.column }), line: r.error.line });
          return;
        }
        value = r.value;
      } else {
        const r = await parseYaml(text);
        if (!r.ok) {
          if (seq === this.parseSeq) this.parseError.set({ text: fill(t.parseError, { fmt: 'YAML', msg: r.message }) + (r.line ? fill(t.parseLine, { line: r.line, col: r.column ?? 1 }) : ''), line: r.line ?? null });
          return;
        }
        value = r.value;
      }
      if (seq !== this.parseSeq) return;
      this.parseError.set(null);
      this.doc.set(value);
      this.resetSelections();
    } finally {
      if (seq === this.parseSeq) this.parsing.set(false);
    }
  }

  readonly validation = computed(() => validateOpenApi(this.doc()));
  readonly counts = computed(() => {
    const is = this.validation().issues;
    return { e: is.filter((i) => i.severity === 'error').length, w: is.filter((i) => i.severity === 'warning').length, i: is.filter((i) => i.severity === 'info').length };
  });

  issueText(i: Issue): string {
    return fill(this.i18n.t(ISSUES[i.code]), i.params ?? {});
  }

  async importFile(files: File[]): Promise<void> {
    const f = files[0];
    if (!f) return;
    const text = await f.text();
    this.format.set(/\.ya?ml$/i.test(f.name) || !/^\s*[{[]/.test(text) ? 'yaml' : 'json');
    this.undoStack = [];
    this.canUndo.set(false);
    this.text.set(text);
    await this.parseText();
    if (!this.parseError()) this.notifier.info(fill(this.t().imported, { name: f.name }));
  }

  async download(fmt: EditorFormat): Promise<void> {
    const v = this.doc();
    const title = isObj(v) && isObj(v['info']) && typeof v['info']['title'] === 'string' ? v['info']['title'] : 'openapi';
    const base = title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'openapi';
    const text = fmt === 'json' ? JSON.stringify(v, null, 2) + '\n' : await toYaml(v);
    this.notifier.download(text, `${base}.${fmt === 'json' ? 'json' : 'yaml'}`, fmt === 'json' ? 'application/json' : 'application/yaml');
  }

  // ================= Endpoints =================
  readonly endpoints = computed(() => listEndpoints(this.doc()));
  readonly search = signal('');
  readonly tagFilter = signal<string | null>(null);
  readonly allTags = computed(() => [...new Set(this.endpoints().flatMap((e) => (e.tags.length ? e.tags : [''])))]);

  readonly filteredEndpoints = computed(() => {
    const q = this.search().trim().toLowerCase();
    const tag = this.tagFilter();
    return this.endpoints().filter(
      (e) => (tag === null || (tag === '' ? !e.tags.length : e.tags.includes(tag))) && (!q || `${e.method} ${e.path} ${e.summary} ${e.operationId ?? ''} ${e.tags.join(' ')}`.toLowerCase().includes(q)),
    );
  });

  readonly groups = computed(() => {
    const out: { tag: string; items: Endpoint[] }[] = [];
    for (const e of this.filteredEndpoints()) {
      for (const tag of e.tags.length ? e.tags : ['']) {
        let g = out.find((x) => x.tag === tag);
        if (!g) out.push((g = { tag, items: [] }));
        g.items.push(e);
      }
    }
    return out;
  });

  readonly opDraft = signal<OperationDraft | null>(null);
  private opOriginal: { method: HttpMethod; path: string } | null = null;
  readonly newMethod = signal<HttpMethod>('get');
  readonly newPath = signal('/recursos/{id}');
  readonly draftError = signal('');

  selectEndpoint(e: Endpoint): void {
    this.opDraft.set(readOperation(this.doc(), e.method, e.path));
    this.opOriginal = { method: e.method, path: e.path };
    this.draftError.set('');
  }

  isSelected(e: Endpoint): boolean {
    const o = this.opOriginal;
    return !!this.opDraft() && !!o && o.method === e.method && o.path === e.path;
  }

  startNewEndpoint(): void {
    this.opDraft.set(newOperation(this.newMethod(), this.newPath().trim() || '/'));
    this.opOriginal = null;
    this.draftError.set('');
  }

  patchOp(patch: Partial<OperationDraft>): void {
    this.opDraft.update((d) => (d ? { ...d, ...patch } : d));
  }

  patchParam(i: number, patch: Partial<ParamDraft>): void {
    this.opDraft.update((d) => (d ? { ...d, params: d.params.map((p, k) => (k === i ? { ...p, ...patch } : p)) } : d));
  }

  addParam(): void {
    this.opDraft.update((d) => (d ? { ...d, params: [...d.params, { name: '', in: 'query', required: false, type: 'string', format: '', description: '', enumValues: '', example: '' }] } : d));
  }

  removeParam(i: number): void {
    this.opDraft.update((d) => (d ? { ...d, params: d.params.filter((_, k) => k !== i) } : d));
  }

  setBodyKind(kind: string, current: BodyDraft): BodyDraft {
    const names = this.schemaNames();
    if (kind === 'ref') return { kind: 'ref', ref: current.kind === 'ref' ? current.ref : (names[0] ?? ''), array: current.kind === 'ref' && current.array };
    if (kind === 'raw') return { kind: 'raw', raw: current.kind === 'raw' ? current.raw : JSON.stringify({ 'application/json': { schema: { type: 'object' } } }, null, 2) };
    return { kind: 'none' };
  }

  patchResponse(i: number, patch: Partial<ResponseDraft>): void {
    this.opDraft.update((d) => (d ? { ...d, responses: d.responses.map((r, k) => (k === i ? { ...r, ...patch } : r)) } : d));
  }

  addResponse(): void {
    this.opDraft.update((d) => (d ? { ...d, responses: [...d.responses, { status: '400', description: 'Requisição inválida', body: { kind: 'none' } }] } : d));
  }

  removeResponse(i: number): void {
    this.opDraft.update((d) => (d ? { ...d, responses: d.responses.filter((_, k) => k !== i) } : d));
  }

  setOpSecurity(v: string): void {
    this.patchOp({ security: v === '__inherit' ? null : v === '__none' ? [] : [v] });
  }

  opSecurityValue(d: OperationDraft): string {
    return d.security === null ? '__inherit' : d.security.length ? d.security[0] : '__none';
  }

  private draftMessage(e: unknown): string {
    return e instanceof DraftError ? fill(this.i18n.t(T.draftErrors[e.code]), { detail: e.detail }) : String(e);
  }

  async saveOperation(): Promise<void> {
    const d = this.opDraft();
    if (!d) return;
    try {
      const next = writeOperation(this.doc(), this.opOriginal, d);
      await this.apply(next, this.t().saved);
      this.opOriginal = { method: d.method, path: d.path.trim() };
      this.draftError.set('');
    } catch (e) {
      this.draftError.set(this.draftMessage(e));
    }
  }

  async removeEndpoint(): Promise<void> {
    const o = this.opOriginal;
    if (!o) {
      this.opDraft.set(null);
      return;
    }
    await this.apply(removeOperation(this.doc(), o.method, o.path), fill(this.t().removed, { ep: `${o.method.toUpperCase()} ${o.path}` }));
    this.opDraft.set(null);
    this.opOriginal = null;
  }

  // ================= Schemas =================
  readonly schemaNames = computed(() => schemaNames(this.doc()));
  readonly schemeNames = computed(() => securitySchemeNames(this.doc()));
  readonly schemaDraft = signal<SchemaDraft | null>(null);
  private schemaOriginal: string | null = null;
  readonly schemaAsJson = signal(false);
  readonly schemaError = signal('');
  readonly globalScheme = signal(true);

  selectSchema(name: string): void {
    const d = readSchemaDraft(this.doc(), name);
    this.schemaDraft.set(d);
    this.schemaOriginal = name;
    this.schemaAsJson.set(!!d && !d.objectLike);
    this.schemaError.set('');
  }

  newSchema(): void {
    let n = 1;
    while (this.schemaNames().includes(`NovoSchema${n}`)) n++;
    this.schemaDraft.set({ name: `NovoSchema${n}`, description: '', props: [{ ...emptyProp('id'), type: 'integer', required: true }], objectLike: true, raw: '{\n  "type": "object"\n}' });
    this.schemaOriginal = null;
    this.schemaAsJson.set(false);
    this.schemaError.set('');
  }

  patchSchema(patch: Partial<SchemaDraft>): void {
    this.schemaDraft.update((d) => (d ? { ...d, ...patch } : d));
  }

  patchProp(i: number, patch: Partial<PropDraft>): void {
    this.schemaDraft.update((d) => (d ? { ...d, props: d.props.map((p, k) => (k === i ? { ...p, ...patch } : p)) } : d));
  }

  setPropType(i: number, type: string): void {
    const names = this.schemaNames();
    this.patchProp(i, { type: type as PropDraft['type'], ref: names[0] ?? '', itemsRef: names[0] ?? '' });
  }

  addProp(): void {
    this.schemaDraft.update((d) => {
      if (!d) return d;
      let n = d.props.length + 1;
      while (d.props.some((p) => p.name === `campo${n}`)) n++;
      return { ...d, props: [...d.props, emptyProp(`campo${n}`)] };
    });
  }

  removeProp(i: number): void {
    this.schemaDraft.update((d) => (d ? { ...d, props: d.props.filter((_, k) => k !== i) } : d));
  }

  toggleSchemaJson(on: boolean): void {
    const d = this.schemaDraft();
    if (on && d && d.objectLike) {
      // leva o estado atual do formulário para o JSON
      try {
        const tmp = writeSchema(this.doc(), this.schemaOriginal, d, false);
        const s = ((tmp['components'] as Obj)['schemas'] as Obj)[d.name];
        this.patchSchema({ raw: JSON.stringify(s, null, 2) });
      } catch (e) {
        this.schemaError.set(this.draftMessage(e));
        return;
      }
    }
    this.schemaAsJson.set(on);
  }

  readonly schemaRefCount = computed(() => (this.schemaOriginal && this.schemaDraft() ? countRefs(this.doc(), `#/components/schemas/${this.schemaOriginal}`) : 0));

  async saveSchema(): Promise<void> {
    const d = this.schemaDraft();
    if (!d) return;
    try {
      const next = writeSchema(this.doc(), this.schemaOriginal, d, this.schemaAsJson());
      await this.apply(next, this.t().saved);
      this.selectSchema(d.name);
    } catch (e) {
      this.schemaError.set(this.draftMessage(e));
    }
  }

  async deleteSchema(): Promise<void> {
    if (!this.schemaOriginal) {
      this.schemaDraft.set(null);
      return;
    }
    await this.apply(removeSchema(this.doc(), this.schemaOriginal), this.t().saved);
    this.schemaDraft.set(null);
    this.schemaOriginal = null;
  }

  async addScheme(p: SecurityPreset): Promise<void> {
    await this.apply(addSecurityScheme(this.doc(), p, this.globalScheme()), this.t().saved);
  }

  async removeScheme(name: string): Promise<void> {
    await this.apply(removeSecurityScheme(this.doc(), name), this.t().saved);
  }

  schemeSummary(name: string): string {
    const d = this.doc();
    const s = isObj(d) && isObj(d['components']) && isObj(d['components']['securitySchemes']) ? deref(d, d['components']['securitySchemes'][name]) : null;
    if (!isObj(s)) return '';
    return [s['type'], s['scheme'], s['in'], s['name'], s['bearerFormat']].filter((x) => typeof x === 'string').join(' · ');
  }

  // ================= Payloads =================
  readonly targets = computed(() => {
    const doc = this.doc();
    const out: { id: string; label: string; target: PayloadTarget }[] = [];
    const t = this.t();
    for (const e of this.endpoints()) {
      const op = operationOf(doc, e.method, e.path);
      if (!op) continue;
      const ep = `${e.method.toUpperCase()} ${e.path}`;
      const rb = deref(doc, op['requestBody']);
      if (isObj(rb) && jsonMedia(rb['content'])?.media['schema'] !== undefined) out.push({ id: `req|${epKey(e)}`, label: fill(t.targetRequest, { ep }), target: { kind: 'request', method: e.method, path: e.path } });
      if (isObj(op['responses']))
        for (const [status, r0] of Object.entries(op['responses'])) {
          const r = deref(doc, r0);
          if (isObj(r) && jsonMedia(r['content'])?.media['schema'] !== undefined) out.push({ id: `res|${status}|${epKey(e)}`, label: fill(t.targetResponse, { status, ep }), target: { kind: 'response', method: e.method, path: e.path, status } });
        }
    }
    for (const name of this.schemaNames()) out.push({ id: `sch|${name}`, label: fill(t.targetSchema, { name }), target: { kind: 'schema', name } });
    return out;
  });

  readonly targetId = signal('');
  readonly payloadSeed = signal('contrato-1');
  readonly payloadOptional = signal(true);
  readonly payload = signal('');
  readonly payloadResult = signal<{ ok: boolean; title: string; problems: { kind: string; path: string; text: string }[] } | null>(null);

  readonly currentTarget = computed(() => this.targets().find((x) => x.id === this.targetId()) ?? this.targets()[0] ?? null);

  private schemaFor(target: PayloadTarget): JsonValue | undefined {
    const doc = this.doc();
    if (target.kind === 'schema') return { $ref: `#/components/schemas/${target.name}` };
    const op = operationOf(doc, target.method, target.path);
    if (!op) return undefined;
    const container = target.kind === 'request' ? deref(doc, op['requestBody']) : isObj(op['responses']) ? deref(doc, op['responses'][target.status]) : undefined;
    return isObj(container) ? jsonMedia(container['content'])?.media['schema'] : undefined;
  }

  generatePayload(): void {
    const tg = this.currentTarget();
    if (!tg) return;
    const ex = exampleFromSchema(this.doc(), this.schemaFor(tg.target), {
      seed: this.payloadSeed(),
      optional: this.payloadOptional(),
      useDeclared: true,
      direction: tg.target.kind === 'request' ? 'request' : tg.target.kind === 'response' ? 'response' : undefined,
    });
    this.payload.set(JSON.stringify(ex, null, 2));
    this.payloadResult.set(null);
  }

  validateCurrentPayload(): void {
    const tg = this.currentTarget();
    if (!tg) return;
    const t = this.t();
    const r = parseJson(this.payload());
    if (!r.ok) {
      this.payloadResult.set({ ok: false, title: fill(t.payloadJson, { msg: `${fill(this.i18n.t(JSON_ERRORS[r.error.code]), { found: r.error.found })} (${r.error.line}:${r.error.column})` }), problems: [] });
      return;
    }
    const v = validatePayload(this.doc(), this.schemaFor(tg.target) ?? true, r.value);
    this.payloadResult.set({
      ok: v.valid,
      title: v.valid ? t.payloadValid : fill(t.payloadInvalid, { n: v.problems.length }),
      problems: v.problems.map((p) => ({ kind: t.problemKinds[p.kind], path: p.path, text: schemaMessage(p.error, this.i18n.lang()) })),
    });
  }

  // ================= Mock =================
  readonly mockEp = signal('');
  readonly mockParams = signal<Record<string, string>>({});
  readonly mockHeaders = signal('');
  readonly mockBody = signal('');
  readonly mockStatus = signal('auto');
  readonly mockLatency = signal(300);
  readonly mockFail = signal(0);
  readonly mockValidate = signal(true);
  readonly mockResponse = signal<MockResponse | null>(null);
  readonly mockBusy = signal(false);
  readonly logs = signal<LogEntry[]>([]);
  private logSeq = 0;

  readonly mockTarget = computed(() => this.endpoints().find((e) => epKey(e) === this.mockEp()) ?? null);
  readonly mockParamList = computed(() => {
    const e = this.mockTarget();
    if (!e) return [];
    const list = effectiveParams(this.doc(), e.method, e.path).map((p) => ({ name: String(p['name']), in: String(p['in']), required: p['required'] === true, key: `${p['in']}:${p['in'] === 'header' ? String(p['name']).toLowerCase() : p['name']}` }));
    // chave de API em query/cookie declarada só no securityScheme
    const cred = sampleCredential(this.doc(), e.method, e.path)?.param;
    if (cred && !list.some((p) => p.key === cred[0])) {
      const [loc, name] = [cred[0].slice(0, cred[0].indexOf(':')), cred[0].slice(cred[0].indexOf(':') + 1)];
      list.push({ name, in: loc, required: true, key: cred[0] });
    }
    return list;
  });
  readonly mockStatuses = computed(() => {
    const e = this.mockTarget();
    const op = e ? operationOf(this.doc(), e.method, e.path) : null;
    return op && isObj(op['responses']) ? Object.keys(op['responses']) : [];
  });

  selectMockEp(key: string): void {
    this.mockEp.set(key);
    this.mockStatus.set('auto');
    this.prepareMock();
  }

  /** Preenche parâmetros, cabeçalho de autenticação e corpo com exemplos do contrato */
  prepareMock(): void {
    const e = this.mockTarget();
    const doc = this.doc();
    if (!e) {
      this.mockParams.set({});
      this.mockBody.set('');
      this.mockHeaders.set('');
      return;
    }
    const params: Record<string, string> = {};
    let i = 0;
    for (const p of effectiveParams(doc, e.method, e.path)) {
      const key = `${p['in']}:${p['in'] === 'header' ? String(p['name']).toLowerCase() : p['name']}`;
      if (p['required'] !== true && p['in'] !== 'path') continue;
      const ex = p['example'] ?? exampleFromSchema(doc, p['schema'], { seed: `mock-${i++}`, optional: false, useDeclared: true });
      params[key] = ex === null || ex === undefined ? '' : typeof ex === 'object' ? JSON.stringify(ex) : String(ex);
    }
    const cred = sampleCredential(doc, e.method, e.path);
    if (cred?.param) params[cred.param[0]] = cred.param[1];
    this.mockParams.set(params);
    const op = operationOf(doc, e.method, e.path);
    this.mockHeaders.set(cred?.header ? `${cred.header[0]}: ${cred.header[1]}` : '');
    const rb = op ? deref(doc, op['requestBody']) : null;
    const schema = isObj(rb) ? jsonMedia(rb['content'])?.media['schema'] : undefined;
    this.mockBody.set(schema !== undefined ? JSON.stringify(exampleFromSchema(doc, schema, { seed: 'mock-body', optional: false, useDeclared: true, direction: 'request' }), null, 2) : '');
  }

  setMockParam(key: string, v: string): void {
    this.mockParams.update((p) => ({ ...p, [key]: v }));
  }

  private headerMap(): Record<string, string> {
    const out: Record<string, string> = {};
    for (const line of this.mockHeaders().split('\n')) {
      const m = /^\s*([^:\s]+)\s*:\s*(.*)$/.exec(line);
      if (m) out[m[1].toLowerCase()] = m[2].trim();
    }
    for (const [k, v] of Object.entries(this.mockParams())) if (k.startsWith('header:') && v) out[k.slice(7)] = v;
    return out;
  }

  readonly mockRequest = computed(() => {
    const e = this.mockTarget();
    return e ? { method: e.method, path: e.path, params: this.mockParams(), headers: this.headerMapSignal(), body: this.mockBody() } : null;
  });

  private readonly headerMapSignal = computed(() => {
    this.mockHeaders();
    this.mockParams();
    return this.headerMap();
  });

  send(): void {
    const req = this.mockRequest();
    if (!req) return;
    this.mockBusy.set(true);
    this.mockResponse.set(null);
    const seed = `mock-${Date.now()}`;
    const delay = Math.min(10_000, Math.max(0, this.mockLatency()));
    this.mockTimer = setTimeout(() => {
      this.mockTimer = null;
      const res = simulate(this.doc(), req, { status: this.mockStatus(), validate: this.mockValidate(), failRate: Math.min(100, Math.max(0, this.mockFail())) / 100, seed, optional: true });
      const now = new Date().toLocaleTimeString(this.i18n.lang());
      this.logs.update((l) => [...res.logs.map((x) => ({ ...x, at: now, seq: ++this.logSeq })), ...l].slice(0, 200));
      this.mockResponse.set(res);
      this.mockBusy.set(false);
    }, delay);
  }

  cancelSend(): void {
    if (this.mockTimer) clearTimeout(this.mockTimer);
    this.mockTimer = null;
    this.mockBusy.set(false);
  }

  logText(l: MockLog): string {
    const tpl = T.logText[l.code];
    return tpl ? fill(this.i18n.t(tpl), l.params ?? {}) : l.code;
  }

  bodyText(b: JsonValue | null): string {
    return b === null ? '' : JSON.stringify(b, null, 2);
  }

  headersList(h: Record<string, string>): string {
    return Object.entries(h)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');
  }

  // ================= Código =================
  readonly codeOutput = signal<CodeOutput>('ts');
  readonly code = computed(() => {
    const doc = this.doc();
    const req = this.mockRequest();
    switch (this.codeOutput()) {
      case 'ts':
        return toTypeScriptModels(doc) || '// components.schemas vazio';
      case 'java':
        return toJavaDtos(doc);
      case 'curl':
        return req ? toCurl(doc, req) : '';
      case 'fetch':
        return req ? toFetch(doc, req) : '';
    }
  });

  setCodeOutput(v: string): void {
    this.codeOutput.set(v as CodeOutput);
  }

  copy(text: string): void {
    void this.notifier.copy(text);
  }

  downloadCode(): void {
    const ext: Record<CodeOutput, string> = { ts: 'models.ts', java: 'Dtos.java', curl: 'request.sh', fetch: 'client.ts' };
    this.notifier.download(this.code(), ext[this.codeOutput()], 'text/plain');
  }

  // ================= util =================
  epLabel(e: { method: string; path: string }): string {
    return `${e.method.toUpperCase()} ${e.path}`;
  }

  key(e: Endpoint): string {
    return epKey(e);
  }

  val(e: Event): string {
    return (e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value;
  }

  checked(e: Event): boolean {
    return (e.target as HTMLInputElement).checked;
  }

  num(e: Event): number {
    return Number((e.target as HTMLInputElement).value);
  }
}
