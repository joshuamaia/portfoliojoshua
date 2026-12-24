import { JsonValue } from './json';

/** Geração de INSERTs a partir de registros, com escape de identificadores e literais por dialeto */

export type SqlDialect = 'postgres' | 'mysql' | 'sqlserver' | 'oracle' | 'sqlite';

export const SQL_DIALECTS: SqlDialect[] = ['postgres', 'mysql', 'sqlserver', 'oracle', 'sqlite'];

export const DIALECT_NAMES: Record<SqlDialect, string> = { postgres: 'PostgreSQL', mysql: 'MySQL', sqlserver: 'SQL Server', oracle: 'Oracle', sqlite: 'SQLite' };

export interface SqlInsertOptions {
  dialect: SqlDialect;
  table: string;
  /** Linhas por INSERT (1 = um comando por linha) */
  batch: number;
  /** Gera CREATE TABLE com tipos inferidos */
  createTable: boolean;
}

export function quoteIdent(name: string, d: SqlDialect): string {
  const parts = name.split('.').filter(Boolean);
  const q = (p: string) => {
    if (d === 'mysql') return '`' + p.replace(/`/g, '``') + '`';
    if (d === 'sqlserver') return '[' + p.replace(/]/g, ']]') + ']';
    return '"' + p.replace(/"/g, '""') + '"';
  };
  return (parts.length ? parts : ['t']).map(q).join('.');
}

export function sqlLiteral(v: JsonValue | undefined, d: SqlDialect): string {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'boolean') return d === 'postgres' ? (v ? 'TRUE' : 'FALSE') : v ? '1' : '0';
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'NULL';
  const s = typeof v === 'object' ? JSON.stringify(v) : v;
  // MySQL trata \ como escape em literais por padrão
  const body = (d === 'mysql' ? s.replace(/\\/g, '\\\\') : s).replace(/'/g, "''").replace(/\u0000/g, '');
  return (d === 'sqlserver' && /[^\x00-\x7f]/.test(body) ? 'N' : '') + `'${body}'`;
}

type ColType = 'int' | 'decimal' | 'bool' | 'text' | 'json';

function colType(values: (JsonValue | undefined)[]): ColType {
  let t: ColType | null = null;
  for (const v of values) {
    if (v === null || v === undefined) continue;
    const k: ColType = typeof v === 'boolean' ? 'bool' : typeof v === 'number' ? (Number.isInteger(v) ? 'int' : 'decimal') : typeof v === 'object' ? 'json' : 'text';
    if (!t) t = k;
    else if (t !== k) t = (t === 'int' && k === 'decimal') || (t === 'decimal' && k === 'int') ? 'decimal' : 'text';
  }
  return t ?? 'text';
}

const TYPE_NAMES: Record<SqlDialect, Record<ColType, string>> = {
  postgres: { int: 'BIGINT', decimal: 'NUMERIC', bool: 'BOOLEAN', text: 'TEXT', json: 'JSONB' },
  mysql: { int: 'BIGINT', decimal: 'DECIMAL(18,6)', bool: 'TINYINT(1)', text: 'TEXT', json: 'JSON' },
  sqlserver: { int: 'BIGINT', decimal: 'DECIMAL(18,6)', bool: 'BIT', text: 'NVARCHAR(MAX)', json: 'NVARCHAR(MAX)' },
  oracle: { int: 'NUMBER(19)', decimal: 'NUMBER', bool: 'NUMBER(1)', text: 'VARCHAR2(4000)', json: 'CLOB' },
  sqlite: { int: 'INTEGER', decimal: 'REAL', bool: 'INTEGER', text: 'TEXT', json: 'TEXT' },
};

export function recordsToSql(records: Record<string, JsonValue>[], o: SqlInsertOptions): string {
  const cols: string[] = [];
  const seen = new Set<string>();
  for (const r of records) for (const k of Object.keys(r)) if (!seen.has(k)) {
    seen.add(k);
    cols.push(k);
  }
  const d = o.dialect;
  const table = quoteIdent(o.table || 'data', d);
  const out: string[] = [];
  if (o.createTable && cols.length) {
    const defs = cols.map((c) => `  ${quoteIdent(c, d)} ${TYPE_NAMES[d][colType(records.map((r) => r[c]))]}`);
    out.push(`CREATE TABLE ${table} (\n${defs.join(',\n')}\n);`);
  }
  if (!records.length || !cols.length) return out.join('\n\n') + (out.length ? '\n' : '');
  const head = `INSERT INTO ${table} (${cols.map((c) => quoteIdent(c, d)).join(', ')})`;
  const tuple = (r: Record<string, JsonValue>) => `(${cols.map((c) => sqlLiteral(r[c], d)).join(', ')})`;
  const batch = Math.max(1, Math.floor(o.batch) || 1);
  const stmts: string[] = [];
  if (d === 'oracle' && batch > 1) {
    // Oracle (anterior ao 23c) não aceita VALUES com várias linhas: INSERT ALL
    for (let i = 0; i < records.length; i += batch) {
      const rows = records.slice(i, i + batch).map((r) => `  INTO ${table} (${cols.map((c) => quoteIdent(c, d)).join(', ')}) VALUES ${tuple(r)}`);
      stmts.push(`INSERT ALL\n${rows.join('\n')}\nSELECT 1 FROM DUAL;`);
    }
  } else {
    // SQL Server limita VALUES a 1000 linhas por comando
    const size = d === 'sqlserver' ? Math.min(batch, 1000) : batch;
    for (let i = 0; i < records.length; i += size) {
      const rows = records.slice(i, i + size).map(tuple);
      stmts.push(rows.length === 1 ? `${head} VALUES ${rows[0]};` : `${head} VALUES\n  ${rows.join(',\n  ')};`);
    }
  }
  out.push(stmts.join('\n'));
  return out.join('\n\n') + '\n';
}

// ---------- Leitura de INSERTs (SQL → dados) ----------

export type SqlParseErrorCode = 'expected-insert' | 'expected-values' | 'expected' | 'unterminated-string' | 'unsupported-expression' | 'column-count' | 'empty';

export type SqlParse =
  | { ok: true; tables: { name: string; columns: string[]; records: Record<string, JsonValue>[] }[]; statements: number; defaults: number }
  | { ok: false; code: SqlParseErrorCode; line: number; column: number; found: string; expected?: string };

type Tok = { k: 'ident' | 'qident' | 'str' | 'num' | 'punct'; v: string; at: number };

class SqlSyntax extends Error {
  constructor(
    readonly code: SqlParseErrorCode,
    readonly at: number,
    readonly found = '',
    readonly expected?: string,
  ) {
    super(code);
  }
}

function tokenize(src: string, backslash: boolean): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) i++;
    else if (c === '-' && src[i + 1] === '-') while (i < src.length && src[i] !== '\n') i++;
    else if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end < 0 ? src.length : end + 2;
    } else if (c === "'" || ((c === 'N' || c === 'n') && src[i + 1] === "'")) {
      const at = i;
      i += c === "'" ? 1 : 2;
      let s = '';
      for (;;) {
        if (i >= src.length) throw new SqlSyntax('unterminated-string', at);
        const ch = src[i];
        if (backslash && ch === '\\' && i + 1 < src.length) {
          const n = src[i + 1];
          s += n === 'n' ? '\n' : n === 't' ? '\t' : n === 'r' ? '\r' : n === '0' ? '\0' : n;
          i += 2;
        } else if (ch === "'") {
          if (src[i + 1] === "'") {
            s += "'";
            i += 2;
          } else {
            i++;
            break;
          }
        } else {
          s += ch;
          i++;
        }
      }
      out.push({ k: 'str', v: s, at });
    } else if (c === '"' || c === '`' || c === '[') {
      const close = c === '[' ? ']' : c;
      const at = i;
      i++;
      let s = '';
      for (;;) {
        if (i >= src.length) throw new SqlSyntax('unterminated-string', at);
        if (src[i] === close) {
          if (src[i + 1] === close) {
            s += close;
            i += 2;
            continue;
          }
          i++;
          break;
        }
        s += src[i++];
      }
      out.push({ k: 'qident', v: s, at });
    } else if (/[0-9]/.test(c) || ((c === '-' || c === '+' || c === '.') && /[0-9.]/.test(src[i + 1] ?? ''))) {
      const m = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/.exec(src.slice(i, i + 64));
      const v = m ? m[0] : c;
      out.push({ k: 'num', v, at: i });
      i += v.length;
    } else if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_][\w$]*/.exec(src.slice(i, i + 256))!;
      out.push({ k: 'ident', v: m[0], at: i });
      i += m[0].length;
    } else {
      out.push({ k: 'punct', v: c, at: i });
      i++;
    }
  }
  return out;
}

function lineCol(src: string, at: number): { line: number; column: number } {
  const before = src.slice(0, at);
  const line = before.split('\n').length;
  return { line, column: at - before.lastIndexOf('\n') };
}

/**
 * Lê comandos INSERT (com ou sem lista de colunas, várias linhas em VALUES, INSERT ALL do Oracle).
 * Só literais são aceitos: texto, números, NULL, TRUE/FALSE e DEFAULT (vira null). Funções e
 * expressões são recusadas: nada é executado.
 */
export function parseSqlInserts(src: string): SqlParse {
  if (!src.trim()) return { ok: false, code: 'empty', line: 1, column: 1, found: '' };
  // Identificadores com crase indicam MySQL, onde \ é escape em literais
  const backslash = /`[^`]*`/.test(src);
  try {
    const toks = tokenize(src, backslash);
    let p = 0;
    const peek = () => toks[p];
    const isWord = (t: Tok | undefined, w: string) => !!t && t.k === 'ident' && t.v.toUpperCase() === w;
    const expectPunct = (v: string) => {
      const t = toks[p];
      if (!t || t.k !== 'punct' || t.v !== v) throw new SqlSyntax('expected', t ? t.at : src.length, t?.v ?? '', v);
      p++;
    };
    const ident = (): string => {
      const t = toks[p];
      if (!t || (t.k !== 'ident' && t.k !== 'qident')) throw new SqlSyntax('expected', t ? t.at : src.length, t?.v ?? '', 'identifier');
      p++;
      return t.v;
    };
    const qualified = (): string => {
      const parts = [ident()];
      while (peek()?.k === 'punct' && peek().v === '.') {
        p++;
        parts.push(ident());
      }
      return parts.join('.');
    };
    let defaults = 0;
    const literal = (): JsonValue => {
      const t = toks[p];
      if (!t) throw new SqlSyntax('expected', src.length, '', 'value');
      if (t.k === 'str') {
        p++;
        return t.v;
      }
      if (t.k === 'num') {
        p++;
        const n = Number(t.v);
        return Number.isFinite(n) && Math.abs(n) <= Number.MAX_SAFE_INTEGER ? n : t.v;
      }
      if (t.k === 'ident') {
        const w = t.v.toUpperCase();
        const next = toks[p + 1];
        if (!(next?.k === 'punct' && next.v === '(')) {
          if (w === 'NULL') return p++, null;
          if (w === 'TRUE') return p++, true;
          if (w === 'FALSE') return p++, false;
          if (w === 'DEFAULT') return p++, defaults++, null;
        }
      }
      throw new SqlSyntax('unsupported-expression', t.at, t.v);
    };
    const tuple = (): JsonValue[] => {
      expectPunct('(');
      const vals: JsonValue[] = [];
      if (!(peek()?.k === 'punct' && peek().v === ')'))
        for (;;) {
          vals.push(literal());
          if (peek()?.k === 'punct' && peek().v === ',') p++;
          else break;
        }
      expectPunct(')');
      return vals;
    };
    const columnList = (): string[] | null => {
      if (!(peek()?.k === 'punct' && peek().v === '(')) return null;
      p++;
      const cols = [ident()];
      while (peek()?.k === 'punct' && peek().v === ',') {
        p++;
        cols.push(ident());
      }
      expectPunct(')');
      return cols;
    };
    const tables = new Map<string, { name: string; columns: string[]; records: Record<string, JsonValue>[] }>();
    const add = (table: string, cols: string[] | null, vals: JsonValue[], at: number) => {
      let t = tables.get(table);
      const names = cols ?? (t?.columns.length === vals.length ? t.columns : vals.map((_, i) => `column${i + 1}`));
      if (names.length !== vals.length) throw new SqlSyntax('column-count', at, String(vals.length), String(names.length));
      if (!t) tables.set(table, (t = { name: table, columns: [], records: [] }));
      for (const n of names) if (!t.columns.includes(n)) t.columns.push(n);
      const rec: Record<string, JsonValue> = {};
      names.forEach((n, i) => Object.defineProperty(rec, n, { value: vals[i], enumerable: true, writable: true, configurable: true }));
      t.records.push(rec);
    };
    let statements = 0;
    while (p < toks.length) {
      if (peek().k === 'punct' && peek().v === ';') {
        p++;
        continue;
      }
      if (!isWord(peek(), 'INSERT')) throw new SqlSyntax('expected-insert', peek().at, peek().v);
      p++;
      statements++;
      if (isWord(peek(), 'ALL')) {
        p++;
        while (isWord(peek(), 'INTO')) {
          p++;
          const table = qualified();
          const cols = columnList();
          if (!isWord(peek(), 'VALUES')) throw new SqlSyntax('expected-values', peek()?.at ?? src.length, peek()?.v ?? '');
          p++;
          const at = peek()?.at ?? src.length;
          add(table, cols, tuple(), at);
        }
        // SELECT 1 FROM DUAL (ou equivalente) encerra o INSERT ALL
        while (p < toks.length && !(peek().k === 'punct' && peek().v === ';')) p++;
        continue;
      }
      if (isWord(peek(), 'INTO')) p++;
      const table = qualified();
      const cols = columnList();
      if (!isWord(peek(), 'VALUES')) throw new SqlSyntax('expected-values', peek()?.at ?? src.length, peek()?.v ?? '');
      p++;
      for (;;) {
        const at = peek()?.at ?? src.length;
        add(table, cols, tuple(), at);
        if (peek()?.k === 'punct' && peek().v === ',') p++;
        else break;
      }
      if (p < toks.length && !(peek().k === 'punct' && peek().v === ';')) throw new SqlSyntax('expected', peek().at, peek().v, ';');
    }
    return { ok: true, tables: [...tables.values()], statements, defaults };
  } catch (e) {
    if (!(e instanceof SqlSyntax)) throw e;
    return { ok: false, code: e.code, ...lineCol(src, e.at), found: e.found, expected: e.expected };
  }
}
