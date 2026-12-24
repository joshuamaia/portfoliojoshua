import { JsonValue } from './json';

/**
 * CSV (RFC 4180 com extensões comuns): delimitador configurável ou detectado, aspas com escape por
 * duplicação, quebras de linha dentro de campos, cabeçalho opcional, inferência de tipos com separador
 * decimal escolhido e proteção contra fórmulas ao exportar para planilhas (CSV injection).
 */

export type CsvDelimiter = ',' | ';' | '\t' | '|';
export type DecimalSeparator = '.' | ',';

export interface CsvParseOptions {
  delimiter: CsvDelimiter | 'auto';
  quote: '"' | "'";
  header: boolean;
  trim: boolean;
  /** Campos vazios viram null (true) ou string vazia (false) */
  emptyAsNull: boolean;
  /** Converte números e booleanos */
  inferTypes: boolean;
  decimal: DecimalSeparator;
}

export const DEFAULT_CSV_PARSE: CsvParseOptions = { delimiter: 'auto', quote: '"', header: true, trim: true, emptyAsNull: true, inferTypes: true, decimal: '.' };

export interface CsvParseError {
  line: number;
  code: 'unclosed-quote' | 'column-count' | 'too-many-rows';
  expected?: number;
  found?: number;
}

export interface CsvTable {
  headers: string[];
  rows: string[][];
  delimiter: CsvDelimiter;
  errors: CsvParseError[];
}

export const CSV_MAX_ROWS = 200_000;

/** Delimitador mais consistente nas primeiras linhas (fora de aspas) */
export function detectDelimiter(text: string, quote = '"'): CsvDelimiter {
  const sample = text.slice(0, 20_000);
  const candidates: CsvDelimiter[] = [',', ';', '\t', '|'];
  let best: CsvDelimiter = ',';
  let bestScore = -1;
  for (const d of candidates) {
    const counts: number[] = [];
    let inQ = false;
    let n = 0;
    for (const ch of sample) {
      if (ch === quote) inQ = !inQ;
      else if (!inQ && ch === d) n++;
      else if (!inQ && ch === '\n') {
        counts.push(n);
        n = 0;
        if (counts.length >= 10) break;
      }
    }
    if (n) counts.push(n);
    const nonZero = counts.filter((c) => c > 0);
    if (!nonZero.length) continue;
    const consistent = nonZero.filter((c) => c === nonZero[0]).length / counts.length;
    const score = consistent * 100 + Math.min(nonZero[0], 50);
    if (score > bestScore) {
      bestScore = score;
      best = d;
    }
  }
  return best;
}

export function parseCsv(text: string, opts: Partial<CsvParseOptions> = {}): CsvTable {
  const o = { ...DEFAULT_CSV_PARSE, ...opts };
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const delimiter = o.delimiter === 'auto' ? detectDelimiter(src, o.quote) : o.delimiter;
  const records: string[][] = [];
  const errors: CsvParseError[] = [];
  let field = '';
  let row: string[] = [];
  let inQuotes = false;
  let line = 1;
  let rowLine = 1;
  let quotedField = false;
  const endField = () => {
    row.push(o.trim && !quotedField ? field.trim() : field);
    field = '';
    quotedField = false;
  };
  const endRow = () => {
    endField();
    // linha totalmente vazia é ignorada
    if (!(row.length === 1 && row[0] === '')) records.push(row);
    row = [];
  };
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === o.quote) {
        if (src[i + 1] === o.quote) {
          field += o.quote;
          i++;
        } else inQuotes = false;
      } else {
        if (ch === '\n') line++;
        field += ch;
      }
      continue;
    }
    if (ch === o.quote && field.trim() === '') {
      inQuotes = true;
      quotedField = true;
      field = '';
    } else if (ch === delimiter) endField();
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      endRow();
      line++;
      rowLine = line;
      if (records.length > CSV_MAX_ROWS) {
        errors.push({ line, code: 'too-many-rows' });
        break;
      }
    } else field += ch;
  }
  if (inQuotes) errors.push({ line: rowLine, code: 'unclosed-quote' });
  if (field !== '' || row.length) endRow();

  let headers: string[];
  let rows: string[][];
  if (o.header && records.length) {
    headers = dedupeHeaders(records[0]);
    rows = records.slice(1);
  } else {
    const width = records.reduce((m, r) => Math.max(m, r.length), 0);
    headers = Array.from({ length: width }, (_, i) => `column${i + 1}`);
    rows = records;
  }
  rows.forEach((r, i) => {
    if (r.length !== headers.length && errors.length < 50) errors.push({ line: i + (o.header ? 2 : 1), code: 'column-count', expected: headers.length, found: r.length });
  });
  return { headers, rows, delimiter, errors };
}

/** Cabeçalhos vazios ou repetidos recebem nomes únicos */
export function dedupeHeaders(raw: string[]): string[] {
  const seen = new Map<string, number>();
  return raw.map((h, i) => {
    const base = h || `column${i + 1}`;
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return n ? `${base}_${n + 1}` : base;
  });
}

/** Converte um texto de célula no tipo mais provável */
export function inferCell(v: string, o: Pick<CsvParseOptions, 'emptyAsNull' | 'inferTypes' | 'decimal'>): JsonValue {
  if (v === '') return o.emptyAsNull ? null : '';
  if (!o.inferTypes) return v;
  const low = v.toLowerCase();
  if (low === 'true') return true;
  if (low === 'false') return false;
  if (low === 'null') return null;
  // números: sem zeros à esquerda (preserva CEP, códigos), com o separador decimal escolhido
  const re = o.decimal === ',' ? /^-?(?:0|[1-9]\d{0,2}(?:\.\d{3})+|[1-9]\d*)(?:,\d+)?$/ : /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
  if (re.test(v)) {
    const n = Number(o.decimal === ',' ? v.replace(/\./g, '').replace(',', '.') : v);
    if (Number.isFinite(n) && Math.abs(n) <= Number.MAX_SAFE_INTEGER) return n;
  }
  return v;
}

export function tableToRecords(t: CsvTable, o: Partial<CsvParseOptions> = {}): Record<string, JsonValue>[] {
  const opts = { ...DEFAULT_CSV_PARSE, ...o };
  return t.rows.map((r) => {
    const rec: Record<string, JsonValue> = {};
    t.headers.forEach((h, i) => Object.defineProperty(rec, h, { value: inferCell(r[i] ?? '', opts), enumerable: true, writable: true, configurable: true }));
    return rec;
  });
}

/** Achata objetos aninhados em chaves com ponto; arrays viram JSON (perda de estrutura documentada) */
export function flatten(value: JsonValue, prefix = '', out: Record<string, JsonValue> = {}): Record<string, JsonValue> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const keys = Object.keys(value);
    if (!keys.length && prefix) out[prefix] = '{}';
    for (const k of keys) flatten(value[k], prefix ? `${prefix}.${k}` : k, out);
  } else if (Array.isArray(value)) {
    out[prefix || 'value'] = JSON.stringify(value);
  } else out[prefix || 'value'] = value;
  return out;
}

export interface CsvWriteOptions {
  delimiter: CsvDelimiter;
  header: boolean;
  /** Sempre entre aspas (true) ou só quando necessário */
  quoteAll: boolean;
  newline: '\n' | '\r\n';
  /** Prefixa com ' células que começam com = + - @ (evita execução de fórmulas em planilhas) */
  formulaGuard: boolean;
  decimal: DecimalSeparator;
  nullAs: string;
}

export const DEFAULT_CSV_WRITE: CsvWriteOptions = { delimiter: ',', header: true, quoteAll: false, newline: '\r\n', formulaGuard: true, decimal: '.', nullAs: '' };

export function csvCell(v: JsonValue | undefined, o: CsvWriteOptions): string {
  let s: string;
  if (v === null || v === undefined) s = o.nullAs;
  else if (typeof v === 'number') s = o.decimal === ',' ? String(v).replace('.', ',') : String(v);
  else if (typeof v === 'object') s = JSON.stringify(v);
  else s = String(v);
  if (o.formulaGuard && typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  const needs = o.quoteAll || s.includes(o.delimiter) || /["\r\n]/.test(s) || /^\s|\s$/.test(s);
  return needs ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Registros → CSV; as colunas são a união das chaves (na ordem em que aparecem) após achatar */
export function recordsToCsv(records: JsonValue[], opts: Partial<CsvWriteOptions> = {}): { text: string; columns: string[]; flattened: boolean } {
  const o = { ...DEFAULT_CSV_WRITE, ...opts };
  const flat = records.map((r) => flatten(r));
  const flattened = records.some((r) => r !== null && typeof r === 'object' && Object.values(r as object).some((v) => v !== null && typeof v === 'object'));
  const columns: string[] = [];
  const seen = new Set<string>();
  for (const r of flat) for (const k of Object.keys(r)) if (!seen.has(k)) {
    seen.add(k);
    columns.push(k);
  }
  const lines: string[] = [];
  if (o.header) lines.push(columns.map((c) => csvCell(c, { ...o, formulaGuard: o.formulaGuard })).join(o.delimiter));
  for (const r of flat) lines.push(columns.map((c) => csvCell(r[c], o)).join(o.delimiter));
  return { text: lines.join(o.newline), columns, flattened };
}
