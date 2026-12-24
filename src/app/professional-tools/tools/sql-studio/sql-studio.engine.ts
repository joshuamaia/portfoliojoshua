import type { Database, SqlValue } from 'sql.js';
import { PlanRow } from '../../core/sql-analysis';

/** Valor de célula transferível (BLOB vira rótulo; inteiros acima de 2^53 perdem precisão no sql.js) */
export type Cell = number | string | null;

export interface StatementResult {
  /** posição da instrução no script (0-based) */
  index: number;
  sql: string;
  columns: string[];
  rows: Cell[][];
  /** linhas produzidas (contadas até ROW_SCAN_CAP) */
  total: number;
  truncated: boolean;
  /** linhas alteradas por esta instrução (INSERT/UPDATE/DELETE) */
  changes: number;
  ms: number;
}

export interface ExecOutcome {
  results: StatementResult[];
  statements: number;
  changes: number;
  ms: number;
  /** true quando o esquema ou os dados mudaram (o cliente guarda uma cópia para recuperar após cancelamento) */
  mutated: boolean;
  /** erro na instrução de índice `at` (as anteriores já foram aplicadas, como no sqlite3) */
  error?: { message: string; at: number; sql: string };
}

export interface ColumnInfo {
  name: string;
  type: string;
  pk: number;
  notNull: boolean;
  default: string | null;
}

export interface ForeignKey {
  from: string;
  table: string;
  to: string;
}

export interface IndexInfo {
  name: string;
  table: string;
  unique: boolean;
  columns: string[];
  /** criado pelo SQLite para PRIMARY KEY/UNIQUE */
  auto: boolean;
}

export interface TableInfo {
  name: string;
  kind: 'table' | 'view';
  rows: number | null;
  columns: ColumnInfo[];
  foreignKeys: ForeignKey[];
}

export interface SchemaInfo {
  tables: TableInfo[];
  indexes: IndexInfo[];
  /** tamanho do banco em bytes (page_count × page_size) */
  bytes: number;
}

/** Linhas enviadas à interface por conjunto de resultados (o restante é só contado) */
export const MAX_RESULT_ROWS = 5000;
export const ROW_SCAN_CAP = 200_000;
export const MAX_SCRIPT_LENGTH = 2_000_000;
/** Contagem de linhas no explorador só até este limite (COUNT em tabela enorme seria lento) */
const COUNT_CAP = 1_000_000;

const cell = (v: SqlValue): Cell => (v instanceof Uint8Array ? `<BLOB ${v.length} bytes>` : v);

const quote = (name: string) => `"${name.replace(/"/g, '""')}"`;

function scalar(db: Database, sql: string): SqlValue {
  return db.exec(sql)[0]?.values[0]?.[0] ?? null;
}

/**
 * Executa o script instrução por instrução. As linhas são lidas uma a uma: só MAX_RESULT_ROWS vão
 * para a interface e a contagem para em ROW_SCAN_CAP. Uma consulta que não termina é interrompida de
 * fora (o cliente encerra o worker), porque o sql.js não expõe o progress handler do SQLite.
 */
export function executeScript(db: Database, sql: string, maxRows = MAX_RESULT_ROWS, now: () => number = () => performance.now()): ExecOutcome {
  if (sql.length > MAX_SCRIPT_LENGTH) throw new Error(`script > ${MAX_SCRIPT_LENGTH} chars`);
  const start = now();
  const results: StatementResult[] = [];
  const version0 = scalar(db, 'PRAGMA schema_version');
  const changes0 = Number(scalar(db, 'SELECT total_changes()'));
  let index = 0;
  let error: ExecOutcome['error'];
  const it = db.iterateStatements(sql);
  for (;;) {
    let stmt;
    try {
      const next = it.next();
      if (next.done) break;
      stmt = next.value;
    } catch (e) {
      error = { message: msg(e), at: index, sql: it.getRemainingSQL().trim().slice(0, 300) };
      break;
    }
    const t0 = now();
    const text = stmt.getSQL();
    const before = Number(scalar(db, 'SELECT total_changes()'));
    try {
      const columns = stmt.getColumnNames();
      const rows: Cell[][] = [];
      let total = 0;
      while (total < ROW_SCAN_CAP && stmt.step()) {
        if (rows.length < maxRows) rows.push(stmt.get().map(cell));
        total++;
      }
      const changes = Number(scalar(db, 'SELECT total_changes()')) - before;
      results.push({ index, sql: text, columns, rows, total, truncated: total > rows.length, changes, ms: now() - t0 });
    } catch (e) {
      error = { message: msg(e), at: index, sql: text.slice(0, 300) };
      stmt.free();
      break;
    }
    stmt.free();
    index++;
  }
  const changes = Number(scalar(db, 'SELECT total_changes()')) - changes0;
  const mutated = changes > 0 || scalar(db, 'PRAGMA schema_version') !== version0;
  return { results, statements: index, changes, ms: now() - start, mutated, error };
}

function msg(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/** Tabelas, views, colunas, chaves e índices do banco */
export function readSchema(db: Database): SchemaInfo {
  const objs = db.exec("SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY type, name")[0]?.values ?? [];
  const tables: TableInfo[] = objs.map(([name, type]) => {
    const n = String(name);
    const q = quote(n);
    // table_xinfo: cid, name, type, notnull, dflt_value, pk, hidden
    const info = db.exec(`PRAGMA table_info(${q})`)[0]?.values ?? [];
    const fks = db.exec(`PRAGMA foreign_key_list(${q})`)[0]?.values ?? [];
    let rows: number | null = null;
    if (type === 'table') {
      try {
        rows = Number(scalar(db, `SELECT COUNT(*) FROM (SELECT 1 FROM ${q} LIMIT ${COUNT_CAP})`));
      } catch {
        rows = null; // tabela virtual sem módulo, por exemplo
      }
    }
    return {
      name: n,
      kind: type === 'view' ? 'view' : 'table',
      rows,
      columns: info.map((c) => ({ name: String(c[1]), type: String(c[2] || ''), notNull: c[3] === 1, default: c[4] === null ? null : String(c[4]), pk: Number(c[5]) })),
      foreignKeys: fks.map((f) => ({ table: String(f[2]), from: String(f[3]), to: f[4] === null ? '(PK)' : String(f[4]) })),
    };
  });
  const indexes: IndexInfo[] = [];
  for (const t of tables.filter((x) => x.kind === 'table')) {
    // index_list: seq, name, unique, origin (c = CREATE INDEX, u = UNIQUE, pk), partial
    for (const ix of db.exec(`PRAGMA index_list(${quote(t.name)})`)[0]?.values ?? []) {
      const name = String(ix[1]);
      const cols = (db.exec(`PRAGMA index_info(${quote(name)})`)[0]?.values ?? []).map((c) => (c[2] === null ? '(expr)' : String(c[2])));
      indexes.push({ name, table: t.name, unique: ix[2] === 1, columns: cols, auto: ix[3] !== 'c' });
    }
  }
  const bytes = Number(scalar(db, 'PRAGMA page_count')) * Number(scalar(db, 'PRAGMA page_size'));
  return { tables, indexes, bytes };
}

/**
 * EXPLAIN QUERY PLAN de uma instrução, sem executá-la. Só faz sentido para SELECT, INSERT,
 * UPDATE, DELETE e WITH; outras instruções devolvem null.
 */
export function explain(db: Database, sql: string): PlanRow[] | null {
  const head = sql.replace(/^(?:\s|--[^\n]*\n|\/\*[\s\S]*?\*\/)+/, '').slice(0, 10).toUpperCase();
  if (!/^(SELECT|INSERT|UPDATE|DELETE|WITH|REPLACE|VALUES)/.test(head)) return null;
  const res = db.exec(`EXPLAIN QUERY PLAN ${sql.replace(/;\s*$/, '')}`)[0];
  // colunas: id, parent, notused, detail
  return (res?.values ?? []).map((r) => ({ id: Number(r[0]), parent: Number(r[1]), detail: String(r[3]) }));
}

export type ColumnAffinity = 'INTEGER' | 'REAL' | 'TEXT';

/** Afinidade de uma coluna importada de CSV pelos valores (vazios não decidem) */
export function inferAffinity(values: string[], decimal: '.' | ',' = '.'): ColumnAffinity {
  let kind: ColumnAffinity | null = null;
  for (const v of values) {
    if (v === '') continue;
    // zeros à esquerda (CEP, códigos) continuam texto
    const isInt = /^-?(?:0|[1-9]\d{0,14})$/.test(v);
    const isReal = !isInt && (decimal === ',' ? /^-?(?:0|[1-9]\d*),\d+$/ : /^-?(?:0|[1-9]\d*)\.\d+$/).test(v);
    if (isInt) kind = kind === 'REAL' ? 'REAL' : kind === 'TEXT' ? 'TEXT' : 'INTEGER';
    else if (isReal) kind = kind === 'TEXT' ? 'TEXT' : 'REAL';
    else return 'TEXT';
  }
  return kind ?? 'TEXT';
}

/** Cria (ou substitui) uma tabela com os dados de um CSV já lido, usando instrução preparada */
export function importTable(db: Database, table: string, columns: string[], rows: string[][], replace: boolean, decimal: '.' | ',' = '.'): { rows: number; types: ColumnAffinity[] } {
  const types = columns.map((_, i) => inferAffinity(rows.map((r) => r[i] ?? ''), decimal));
  const q = quote(table);
  db.exec('BEGIN');
  try {
    if (replace) db.exec(`DROP TABLE IF EXISTS ${q}`);
    db.exec(`CREATE TABLE ${q} (${columns.map((c, i) => `${quote(c)} ${types[i]}`).join(', ')})`);
    const stmt = db.prepare(`INSERT INTO ${q} VALUES (${columns.map(() => '?').join(', ')})`);
    try {
      for (const r of rows) {
        stmt.run(
          columns.map((_, i) => {
            const v = r[i] ?? '';
            if (v === '') return null;
            return types[i] === 'TEXT' ? v : Number(decimal === ',' ? v.replace(',', '.') : v);
          }),
        );
      }
    } finally {
      stmt.free();
    }
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  return { rows: rows.length, types };
}

/** Confere o cabeçalho de 16 bytes de um arquivo SQLite 3 */
export function isSqliteFile(bytes: Uint8Array): boolean {
  const magic = 'SQLite format 3\u0000';
  if (bytes.length < 100) return false;
  for (let i = 0; i < magic.length; i++) if (bytes[i] !== magic.charCodeAt(i)) return false;
  return true;
}
