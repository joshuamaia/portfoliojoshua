import { CsvParseError, CsvParseOptions, CsvWriteOptions, DEFAULT_CSV_PARSE, DEFAULT_CSV_WRITE, flatten, parseCsv, recordsToCsv, tableToRecords } from './csv';
import { JsonErrorInfo, JsonValue, formatJson, parseJson, utf8Length } from './json';
import { SqlDialect, SqlParseErrorCode, parseSqlInserts, recordsToSql } from './sql-insert';
import { DEFAULT_XML_READ, DEFAULT_XML_WRITE, JsonToXmlOptions, XmlToJsonOptions, jsonToXml, parseXml, xmlName } from './xml';
import { YamlTypes, parseYaml, toYaml } from './yaml';

/**
 * Conversão entre JSON, YAML, XML, CSV e SQL INSERT. Todo formato é lido para um valor JSON
 * intermediário e depois serializado; avisos descrevem o que se perde no caminho.
 */

export type DataFormat = 'json' | 'yaml' | 'xml' | 'csv' | 'sql';
export const DATA_FORMATS: DataFormat[] = ['json', 'yaml', 'xml', 'csv', 'sql'];

export interface ConvertOptions {
  json: { indent: number | '\t' };
  yaml: { indent: number; types: YamlTypes };
  csvIn: CsvParseOptions;
  csvOut: CsvWriteOptions;
  xmlIn: XmlToJsonOptions;
  xmlOut: JsonToXmlOptions;
  sql: {
    dialect: SqlDialect;
    table: string;
    /** Nomes das colunas na saída, na ordem (vazio = nomes originais) */
    columns: string[];
    batch: number;
    createTable: boolean;
    /** Texto vazio vira NULL */
    emptyAsNull: boolean;
  };
}

export const DEFAULT_CONVERT: ConvertOptions = {
  json: { indent: 2 },
  yaml: { indent: 2, types: 'core' },
  csvIn: { ...DEFAULT_CSV_PARSE },
  csvOut: { ...DEFAULT_CSV_WRITE },
  xmlIn: { ...DEFAULT_XML_READ },
  xmlOut: { ...DEFAULT_XML_WRITE },
  sql: { dialect: 'postgres', table: 'dados', columns: [], batch: 100, createTable: false, emptyAsNull: false },
};

export type ConvertWarning =
  | { code: 'flattened' }
  | { code: 'arrays-as-json' }
  | { code: 'unwrapped'; key: string }
  | { code: 'wrapped-scalar' }
  | { code: 'mixed-columns'; n: number }
  | { code: 'csv-errors'; n: number; first: CsvParseError }
  | { code: 'csv-text' }
  | { code: 'xml-text' }
  | { code: 'xml-structure' }
  | { code: 'xml-renamed'; names: string }
  | { code: 'yaml-multi'; n: number }
  | { code: 'yaml-warning'; text: string }
  | { code: 'sql-tables'; n: number }
  | { code: 'sql-defaults'; n: number }
  | { code: 'sql-types' }
  | { code: 'columns-ignored'; n: number };

export type ParseFailure =
  | { format: 'json'; error: JsonErrorInfo }
  | { format: 'yaml'; message: string; line?: number; column?: number }
  | { format: 'xml'; code: 'doctype' | 'syntax' | 'empty'; message: string }
  | { format: 'csv'; code: 'empty' }
  | { format: 'sql'; code: SqlParseErrorCode; line: number; column: number; found: string; expected?: string };

export interface ConvertStats {
  inBytes: number;
  outBytes: number;
  records: number | null;
  columns: number | null;
  ms: number;
}

export type ConvertResult = { ok: true; output: string; value: JsonValue; warnings: ConvertWarning[]; stats: ConvertStats; table: { columns: string[]; rows: JsonValue[][] } | null } | { ok: false; failure: ParseFailure };

/** Formato provável do texto (null se vazio) */
export function detectFormat(text: string): DataFormat | null {
  const s = text.replace(/^\ufeff/, '').trimStart();
  if (!s) return null;
  if (s[0] === '<') return 'xml';
  if (/^(?:--[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)*INSERT\s+(?:INTO|ALL)\b/i.test(s)) return 'sql';
  if (s[0] === '{' || s[0] === '[') {
    if (parseJson(s).ok) return 'json';
    // "[a, b]" e "{a: 1}" também são YAML válidos (fluxo)
    return /^\[\s*\{|^\{\s*"/.test(s) ? 'json' : 'yaml';
  }
  const lines = s.split(/\r?\n/, 12).filter((l) => l.trim());
  const yamlish = lines.filter((l) => /^\s*(?:- |[\w"' -]+:\s|[\w"' -]+:$|---|#)/.test(l)).length;
  for (const d of [',', ';', '\t', '|']) {
    const counts = lines.map((l) => l.split(d).length - 1);
    if (counts[0] > 0 && counts.every((c) => c === counts[0]) && yamlish < lines.length) return 'csv';
  }
  return 'yaml';
}

interface Parsed {
  value: JsonValue;
  warnings: ConvertWarning[];
  /** Colunas na ordem original (formatos tabulares) */
  columns?: string[];
}

async function read(text: string, from: DataFormat, o: ConvertOptions): Promise<Parsed | ParseFailure> {
  const warnings: ConvertWarning[] = [];
  switch (from) {
    case 'json': {
      const r = parseJson(text);
      return r.ok ? { value: r.value, warnings } : { format: 'json', error: r.error };
    }
    case 'yaml': {
      const r = await parseYaml(text, o.yaml.types);
      if (!r.ok) return { format: 'yaml', message: r.message, line: r.line, column: r.column };
      if (r.documents > 1) warnings.push({ code: 'yaml-multi', n: r.documents });
      for (const w of r.warnings.slice(0, 5)) warnings.push({ code: 'yaml-warning', text: w });
      return { value: r.value, warnings };
    }
    case 'xml': {
      const r = parseXml(text, o.xmlIn);
      if (!r.ok) return { format: 'xml', code: r.code, message: r.message };
      if (!o.xmlIn.inferTypes) warnings.push({ code: 'xml-text' });
      return { value: r.value, warnings };
    }
    case 'csv': {
      if (!text.trim()) return { format: 'csv', code: 'empty' };
      const t = parseCsv(text, o.csvIn);
      if (t.errors.length) warnings.push({ code: 'csv-errors', n: t.errors.length, first: t.errors[0] });
      if (!o.csvIn.inferTypes) warnings.push({ code: 'csv-text' });
      return { value: tableToRecords(t, o.csvIn), warnings, columns: t.headers };
    }
    case 'sql': {
      const r = parseSqlInserts(text);
      if (!r.ok) return { format: 'sql', code: r.code, line: r.line, column: r.column, found: r.found, expected: r.expected };
      if (r.defaults) warnings.push({ code: 'sql-defaults', n: r.defaults });
      if (r.tables.length > 1) {
        warnings.push({ code: 'sql-tables', n: r.tables.length });
        const value: Record<string, JsonValue> = {};
        for (const t of r.tables) Object.defineProperty(value, t.name, { value: t.records, enumerable: true, writable: true, configurable: true });
        return { value, warnings };
      }
      return { value: r.tables[0]?.records ?? [], warnings, columns: r.tables[0]?.columns };
    }
  }
}

const isObj = (v: JsonValue): v is Record<string, JsonValue> => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Valor → lista de registros para formatos tabulares */
export function toRecords(value: JsonValue, warnings: ConvertWarning[]): Record<string, JsonValue>[] {
  let list: JsonValue[];
  if (Array.isArray(value)) list = value;
  else if (isObj(value)) {
    const keys = Object.keys(value);
    // { "pedidos": [ ... ] } ou XML { raiz: { item: [ ... ] } }: usa a primeira lista encontrada
    const inner = keys.length === 1 ? value[keys[0]] : undefined;
    if (inner !== undefined && Array.isArray(inner)) {
      list = inner;
      warnings.push({ code: 'unwrapped', key: keys[0] });
    } else if (inner !== undefined && isObj(inner) && Object.keys(inner).length === 1 && Array.isArray(Object.values(inner)[0])) {
      const k2 = Object.keys(inner)[0];
      list = inner[k2] as JsonValue[];
      warnings.push({ code: 'unwrapped', key: `${keys[0]}.${k2}` });
    } else list = [value];
  } else {
    list = [value];
  }
  let scalars = false;
  const recs = list.map((item) => {
    if (isObj(item)) return item;
    scalars = true;
    return { value: item };
  });
  if (scalars) warnings.push({ code: 'wrapped-scalar' });
  return recs;
}

function nestedKinds(recs: Record<string, JsonValue>[]): { objects: boolean; arrays: boolean } {
  let objects = false;
  let arrays = false;
  const walk = (v: JsonValue) => {
    if (Array.isArray(v)) arrays = true;
    else if (isObj(v)) {
      objects = true;
      for (const x of Object.values(v)) walk(x);
    }
  };
  for (const r of recs) for (const x of Object.values(r)) walk(x);
  return { objects, arrays };
}

function columnsOf(recs: Record<string, JsonValue>[]): string[] {
  const seen = new Set<string>();
  for (const r of recs) for (const k of Object.keys(r)) seen.add(k);
  return [...seen];
}

/** Aplica nomes de coluna informados (posição a posição) */
function renameColumns(recs: Record<string, JsonValue>[], names: string[], warnings: ConvertWarning[]): Record<string, JsonValue>[] {
  const wanted = names.map((n) => n.trim()).filter(Boolean);
  if (!wanted.length) return recs;
  const cols = columnsOf(recs);
  if (wanted.length > cols.length) warnings.push({ code: 'columns-ignored', n: wanted.length - cols.length });
  const map = new Map(cols.map((c, i) => [c, wanted[i] ?? c]));
  return recs.map((r) => {
    const out: Record<string, JsonValue> = {};
    for (const [k, v] of Object.entries(r)) Object.defineProperty(out, map.get(k) ?? k, { value: v, enumerable: true, writable: true, configurable: true });
    return out;
  });
}

function xmlRenamed(value: JsonValue, o: JsonToXmlOptions): string[] {
  const out = new Set<string>();
  const walk = (v: JsonValue) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (isObj(v))
      for (const [k, x] of Object.entries(v)) {
        const raw = k.startsWith(o.attributePrefix) && o.attributePrefix ? k.slice(o.attributePrefix.length) : k;
        if (k !== o.textKey && xmlName(raw) !== raw && out.size < 6) out.add(raw);
        walk(x);
      }
  };
  walk(value);
  return [...out];
}

async function write(p: Parsed, to: DataFormat, o: ConvertOptions, warnings: ConvertWarning[]): Promise<{ output: string; records: number | null; columns: string[] | null }> {
  const value = p.value;
  switch (to) {
    case 'json':
      return { output: formatJson(value, o.json.indent) + '\n', records: Array.isArray(value) ? value.length : null, columns: null };
    case 'yaml':
      return { output: await toYaml(value, o.yaml.indent), records: Array.isArray(value) ? value.length : null, columns: null };
    case 'xml': {
      const renamed = xmlRenamed(value, o.xmlOut);
      if (renamed.length) warnings.push({ code: 'xml-renamed', names: renamed.join(', ') });
      warnings.push({ code: 'xml-structure' });
      return { output: jsonToXml(value, o.xmlOut), records: Array.isArray(value) ? value.length : null, columns: null };
    }
    case 'csv': {
      const recs = toRecords(value, warnings);
      const kinds = nestedKinds(recs);
      if (kinds.objects) warnings.push({ code: 'flattened' });
      if (kinds.arrays) warnings.push({ code: 'arrays-as-json' });
      const r = recordsToCsv(recs, o.csvOut);
      const partial = recs.filter((x) => Object.keys(flatten(x)).length < r.columns.length).length;
      if (partial) warnings.push({ code: 'mixed-columns', n: partial });
      return { output: r.text + (r.text ? o.csvOut.newline : ''), records: recs.length, columns: r.columns };
    }
    case 'sql': {
      let recs = toRecords(value, warnings);
      const kinds = nestedKinds(recs);
      if (kinds.objects || kinds.arrays) warnings.push({ code: 'arrays-as-json' });
      if (o.sql.emptyAsNull) recs = recs.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v === '' ? null : v])));
      recs = renameColumns(recs, o.sql.columns, warnings);
      if (o.sql.createTable) warnings.push({ code: 'sql-types' });
      const output = recordsToSql(recs, { dialect: o.sql.dialect, table: o.sql.table, batch: o.sql.batch, createTable: o.sql.createTable });
      return { output, records: recs.length, columns: columnsOf(recs) };
    }
  }
}

export const PREVIEW_ROWS = 100;

export async function convert(text: string, from: DataFormat, to: DataFormat, o: ConvertOptions = DEFAULT_CONVERT): Promise<ConvertResult> {
  const t0 = performance.now();
  const parsed = await read(text, from, o);
  if ('format' in parsed) return { ok: false, failure: parsed };
  const warnings = [...parsed.warnings];
  const w = await write(parsed, to, o, warnings);
  const cols = w.columns ?? parsed.columns ?? null;
  let table: { columns: string[]; rows: JsonValue[][] } | null = null;
  if (to === 'csv' || to === 'sql' || from === 'csv' || from === 'sql') {
    const recs = toRecords(parsed.value, []);
    const columns = to === 'csv' || to === 'sql' ? (w.columns ?? columnsOf(recs)) : (parsed.columns ?? columnsOf(recs));
    const flatRecs = to === 'csv' ? recs.map((r) => flattenShallow(r)) : recs;
    table = { columns, rows: flatRecs.slice(0, PREVIEW_ROWS).map((r) => columns.map((c) => r[c] ?? null)) };
  }
  return {
    ok: true,
    output: w.output,
    value: parsed.value,
    warnings: dedupe(warnings),
    table,
    stats: { inBytes: utf8Length(text), outBytes: utf8Length(w.output), records: w.records, columns: cols ? cols.length : null, ms: performance.now() - t0 },
  };
}

function flattenShallow(r: Record<string, JsonValue>, prefix = '', out: Record<string, JsonValue> = {}): Record<string, JsonValue> {
  for (const [k, v] of Object.entries(r)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (isObj(v) && Object.keys(v).length) flattenShallow(v, key, out);
    else out[key] = Array.isArray(v) ? JSON.stringify(v) : v;
  }
  return out;
}

function dedupe(ws: ConvertWarning[]): ConvertWarning[] {
  const seen = new Set<string>();
  return ws.filter((w) => {
    const k = JSON.stringify(w);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** Decodifica bytes de arquivo; "auto" tenta UTF-8 estrito e cai para Windows-1252 */
export type TextEncodingChoice = 'auto' | 'utf-8' | 'windows-1252' | 'iso-8859-1' | 'utf-16le';

export function decodeBytes(bytes: Uint8Array, enc: TextEncodingChoice): { text: string; encoding: string } {
  if (enc === 'auto') {
    if (bytes[0] === 0xff && bytes[1] === 0xfe) return { text: new TextDecoder('utf-16le').decode(bytes), encoding: 'utf-16le' };
    try {
      return { text: new TextDecoder('utf-8', { fatal: true }).decode(bytes), encoding: 'utf-8' };
    } catch {
      return { text: new TextDecoder('windows-1252').decode(bytes), encoding: 'windows-1252' };
    }
  }
  return { text: new TextDecoder(enc).decode(bytes), encoding: enc };
}
