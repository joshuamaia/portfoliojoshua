import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { recordsToCsv } from '../../core/csv';
import { JsonValue } from '../../core/json';
import { randomSeed } from '../../core/random';
import { DIALECT_NAMES, SQL_DIALECTS, SqlDialect, recordsToSql } from '../../core/sql-insert';
import { DataSchema, EntityDef, EntityResult, FIELD_TYPES, FieldDef, FieldType, GenerateResult, SchemaIssue, checkIntegrity, planSchema } from '../../core/test-data';
import { jsonToXml } from '../../core/xml';
import { toYaml } from '../../core/yaml';
import { formatBytes } from '../../shared/file-io';
import { ToolNotifier } from '../../shared/tool-notifier.service';
import { ToolPageComponent } from '../../shared/tool-page.component';
import { SelectValueDirective } from '../../shared/select-value.directive';
import { fill, toolPairs } from '../../shared/tool-text';
import { WorkerTask, WorkerTaskError } from '../../shared/worker-task';
import { toolsText } from '../../tools-strings';
import { GenerateRequest, GenerateResponse } from './test-data.messages';
import { DOC, ISSUES, T, TEMPLATES, TYPE_NAMES } from './test-data.content';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

type ExportFormat = 'json' | 'csv' | 'sql' | 'yaml' | 'xml';
const PREVIEW_ROWS = 10;
const EXPORT_PREVIEW_RECORDS = 20;

@Component({
  selector: 'app-test-data-factory',
  imports: [NumberValueDirective, SelectValueDirective, ToolPageComponent],
  templateUrl: './test-data-factory.component.html',
  styleUrl: './test-data-factory.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestDataFactoryComponent {
  readonly i18n = inject(I18nService);
  private readonly notifier = inject(ToolNotifier);
  readonly t = toolPairs(T);
  readonly c = toolsText();
  readonly doc = DOC;
  readonly templates = TEMPLATES;
  readonly types = FIELD_TYPES;
  readonly typeNames = TYPE_NAMES;
  readonly dialects = SQL_DIALECTS;
  readonly dialectNames = DIALECT_NAMES;
  readonly formats: ExportFormat[] = ['json', 'csv', 'sql', 'yaml', 'xml'];

  private readonly task = new WorkerTask<Omit<GenerateRequest, 'id'>, GenerateResponse>(() => new Worker(new URL('./test-data.worker', import.meta.url), { type: 'module' }));

  readonly schema = signal<DataSchema>(structuredClone(TEMPLATES[0].schema));
  readonly seed = signal('demo-2026');
  readonly selected = signal(0);
  readonly busy = signal(false);
  readonly progress = signal(0);
  readonly message = signal<{ kind: 'ok' | 'error'; text: string } | null>(null);
  readonly result = signal<(GenerateResult & { ok: true }) | null>(null);
  readonly previewEntity = signal(0);

  readonly exportFormat = signal<ExportFormat>('json');
  readonly exportEntity = signal(0);
  readonly dialect = signal<SqlDialect>('postgres');
  readonly createTable = signal(true);
  readonly exportPreview = signal('');

  constructor() {
    inject(DestroyRef).onDestroy(() => this.task.dispose());
  }

  // ----- Validação -----
  readonly issues = computed(() => planSchema(this.schema()).issues.map((i) => this.issueText(i)));

  private issueText(i: SchemaIssue): string {
    const params: Record<string, string | number> = {};
    for (const [k, v] of Object.entries(i)) if (k !== 'code') params[k] = v as string | number;
    return fill(this.i18n.t(ISSUES[i.code]), params);
  }

  /** Campos que podem ser alvo de relacionamento ("entidade.campo") */
  readonly refTargets = computed(() => this.schema().entities.flatMap((e) => e.fields.filter((f) => f.type !== 'ref').map((f) => `${e.name}.${f.name}`)));

  // ----- Edição do schema -----
  private updateEntity(index: number, fn: (e: EntityDef) => EntityDef): void {
    this.schema.update((s) => ({ ...s, entities: s.entities.map((e, i) => (i === index ? fn(e) : e)) }));
  }

  updateField(ei: number, fi: number, patch: Partial<FieldDef>): void {
    this.updateEntity(ei, (e) => ({ ...e, fields: e.fields.map((f, i) => (i === fi ? { ...f, ...patch } : f)) }));
  }

  renameEntity(ei: number, name: string): void {
    const old = this.schema().entities[ei].name;
    const clean = name.trim();
    this.schema.update((s) => ({
      ...s,
      entities: s.entities.map((e, i) => ({
        ...(i === ei ? { ...e, name: clean } : e),
        // referências acompanham a renomeação
        fields: (i === ei ? e.fields : e.fields).map((f) => (f.type === 'ref' && f.ref?.startsWith(old + '.') ? { ...f, ref: clean + f.ref.slice(old.length) } : f)),
      })),
    }));
  }

  renameField(ei: number, fi: number, name: string): void {
    const ent = this.schema().entities[ei].name;
    const old = this.schema().entities[ei].fields[fi].name;
    const clean = name.trim();
    this.updateField(ei, fi, { name: clean });
    this.schema.update((s) => ({
      ...s,
      entities: s.entities.map((e) => ({ ...e, fields: e.fields.map((f) => (f.type === 'ref' && f.ref === `${ent}.${old}` ? { ...f, ref: `${ent}.${clean}` } : f)) })),
    }));
  }

  setType(ei: number, fi: number, type: string): void {
    const patch: Partial<FieldDef> = { type: type as FieldType, values: undefined, value: undefined, ref: undefined, min: undefined, max: undefined };
    if (type === 'enum') patch.values = ['A', 'B', 'C'];
    if (type === 'code') patch.value = 'ID-#####';
    if (type === 'ref') patch.ref = this.refTargets().find((r) => !r.startsWith(this.schema().entities[ei].name + '.'));
    this.updateField(ei, fi, patch);
  }

  setCount(ei: number, v: string): void {
    const n = Math.floor(Number(v));
    this.updateEntity(ei, (e) => ({ ...e, count: Number.isFinite(n) ? n : 0 }));
  }

  setPercent(ei: number, fi: number, key: 'nullProb' | 'optionalProb', v: string): void {
    const n = Math.min(100, Math.max(0, Number(v) || 0));
    this.updateField(ei, fi, { [key]: n / 100 });
  }

  setValues(ei: number, fi: number, v: string): void {
    const values = v.split(',').map((x) => x.trim()).filter((x) => x !== '');
    this.updateField(ei, fi, { values: values.length ? values : undefined });
  }

  addField(ei: number): void {
    const e = this.schema().entities[ei];
    let n = e.fields.length + 1;
    while (e.fields.some((f) => f.name === `campo_${n}`)) n++;
    this.updateEntity(ei, (x) => ({ ...x, fields: [...x.fields, { name: `campo_${n}`, type: 'text' }] }));
  }

  removeField(ei: number, fi: number): void {
    this.updateEntity(ei, (e) => ({ ...e, fields: e.fields.filter((_, i) => i !== fi) }));
  }

  moveField(ei: number, fi: number, delta: number): void {
    this.updateEntity(ei, (e) => {
      const to = fi + delta;
      if (to < 0 || to >= e.fields.length) return e;
      const fields = [...e.fields];
      [fields[fi], fields[to]] = [fields[to], fields[fi]];
      return { ...e, fields };
    });
  }

  addEntity(): void {
    const s = this.schema();
    let n = s.entities.length + 1;
    while (s.entities.some((e) => e.name === `entidade_${n}`)) n++;
    this.schema.set({ ...s, entities: [...s.entities, { name: `entidade_${n}`, count: 10, fields: [{ name: 'id', type: 'sequence' }] }] });
    this.selected.set(s.entities.length);
  }

  removeEntity(ei: number): void {
    this.schema.update((s) => ({ ...s, entities: s.entities.filter((_, i) => i !== ei) }));
    this.selected.set(Math.max(0, Math.min(this.selected(), this.schema().entities.length - 1)));
  }

  loadTemplate(id: string): void {
    const tpl = TEMPLATES.find((x) => x.id === id);
    if (!tpl) return;
    this.schema.set(structuredClone(tpl.schema));
    this.selected.set(0);
    this.result.set(null);
    this.message.set(null);
  }

  setLocale(v: string): void {
    this.schema.update((s) => ({ ...s, locale: v === 'en' ? 'en' : 'pt-BR' }));
  }

  newSeed(): void {
    this.seed.set(randomSeed());
  }

  // ----- Geração -----
  async generateNow(): Promise<void> {
    if (this.issues().length) return;
    const t = this.t();
    this.busy.set(true);
    this.progress.set(0);
    this.message.set(null);
    try {
      const res = await this.task.run({ schema: this.schema(), seed: this.seed() }, 120_000, [], (p) => this.progress.set(p));
      if (!res.ok) {
        this.message.set({ kind: 'error', text: fill(t.failed, { msg: res.message }) });
        return;
      }
      const r = res.result;
      if (!r.ok) {
        const u = r.uniqueFailed;
        this.message.set({ kind: 'error', text: u ? fill(t.uniqueFailed, { entity: u.entity, field: u.field, at: u.at + 1 }) : r.issues.map((i) => this.issueText(i)).join(' ') });
        return;
      }
      this.result.set(r);
      this.previewEntity.set(0);
      this.exportEntity.set(0);
      const n = r.entities.reduce((s, e) => s + e.records.length, 0);
      this.message.set({ kind: 'ok', text: fill(t.done, { n: n.toLocaleString(this.i18n.lang()), ms: `${Math.round(r.ms)} ms` }) });
      void this.refreshExportPreview();
    } catch (e) {
      const kind = e instanceof WorkerTaskError ? e.kind : 'crashed';
      this.message.set({ kind: 'error', text: kind === 'cancelled' ? t.cancelled : fill(t.failed, { msg: kind }) });
    } finally {
      if (!this.task.busy) this.busy.set(false);
    }
  }

  cancel(): void {
    this.task.cancel();
  }

  // ----- Resultado -----
  readonly previewData = computed(() => {
    const r = this.result();
    const e = r?.entities[this.previewEntity()];
    if (!e) return null;
    const columns = this.schema().entities.find((x) => x.name === e.name)?.fields.map((f) => f.name) ?? Object.keys(e.records[0] ?? {});
    return { entity: e, columns, rows: e.records.slice(0, PREVIEW_ROWS) };
  });

  readonly integrity = computed(() => {
    const r = this.result();
    return r ? checkIntegrity(this.schema(), r.entities) : [];
  });

  cell(r: Record<string, JsonValue>, col: string): string {
    if (!Object.prototype.hasOwnProperty.call(r, col)) return '—';
    const v = r[col];
    return v === null ? 'null' : typeof v === 'object' ? JSON.stringify(v) : String(v);
  }

  // ----- Exportação -----
  private async build(entities: EntityResult[]): Promise<string> {
    const fmt = this.exportFormat();
    const value: Record<string, JsonValue> = {};
    for (const e of entities) value[e.name] = e.records;
    const single = entities.length === 1 ? (entities[0].records as JsonValue) : value;
    switch (fmt) {
      case 'json':
        return JSON.stringify(single, null, 2) + '\n';
      case 'yaml':
        return toYaml(single);
      case 'xml':
        return jsonToXml({ dataset: value }, { itemName: 'item' });
      case 'csv': {
        const e = entities[Math.min(this.exportEntity(), entities.length - 1)];
        return e ? recordsToCsv(e.records).text + '\r\n' : '';
      }
      case 'sql': {
        // pais antes dos filhos, para respeitar chaves estrangeiras
        const order = planSchema(this.schema()).order.map((x) => x.name);
        const byName = new Map(entities.map((e) => [e.name, e]));
        return order
          .map((n) => byName.get(n))
          .filter((e): e is EntityResult => !!e && e.records.length > 0)
          .map((e) => recordsToSql(e.records, { dialect: this.dialect(), table: e.name, batch: 500, createTable: this.createTable() }))
          .join('\n');
      }
    }
  }

  async refreshExportPreview(): Promise<void> {
    const r = this.result();
    if (!r) return this.exportPreview.set('');
    const slice = r.entities.map((e) => ({ ...e, records: e.records.slice(0, EXPORT_PREVIEW_RECORDS) }));
    const text = await this.build(slice);
    this.exportPreview.set(text.length > 4096 ? text.slice(0, 4096) + '\n…' : text);
  }

  async download(): Promise<void> {
    const r = this.result();
    if (!r) return;
    const text = await this.build(r.entities);
    const mime: Record<ExportFormat, string> = { json: 'application/json', csv: 'text/csv', sql: 'application/sql', yaml: 'application/yaml', xml: 'application/xml' };
    const base = this.exportFormat() === 'csv' ? (r.entities[this.exportEntity()]?.name ?? 'dados') : 'dados-ficticios';
    this.notifier.download(text, `${base}.${this.exportFormat()}`, mime[this.exportFormat()]);
    this.notifier.info(`${this.c().download}: ${formatBytes(new Blob([text]).size, this.i18n.lang())}`);
  }

  async copy(): Promise<void> {
    const r = this.result();
    if (r) await this.notifier.copy(await this.build(r.entities));
  }

  setExport(fmt: string): void {
    this.exportFormat.set(fmt as ExportFormat);
    void this.refreshExportPreview();
  }

  pct(n: number): number {
    return Math.round(n * 100);
  }

  val(e: Event): string {
    return (e.target as HTMLInputElement | HTMLSelectElement).value;
  }

  checked(e: Event): boolean {
    return (e.target as HTMLInputElement).checked;
  }
}
