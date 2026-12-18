import type { Database, SqlJsStatic, SqlValue } from 'sql.js';
import { SCHEMA_SQL, seedSql } from './sql.seed';

/** Valor de célula transferível ao componente (BLOBs viram um rótulo) */
export type Cell = number | string | null;

export interface ResultSet {
  columns: string[];
  rows: Cell[][];
  /** Linhas produzidas pela instrução (contadas até ROW_SCAN_CAP) */
  total: number;
  /** true quando nem todas as linhas foram enviadas à tela */
  truncated: boolean;
}

export interface ExecOutcome {
  sets: ResultSet[];
  /** Linhas inseridas, atualizadas ou removidas pelo script inteiro */
  changes: number;
  statements: number;
  ms: number;
}

export interface ColumnInfo {
  name: string;
  type: string;
  pk: boolean;
  notNull: boolean;
}
export interface ForeignKey {
  from: string;
  table: string;
  to: string;
}
export interface TableInfo {
  name: string;
  rows: number;
  columns: ColumnInfo[];
  foreignKeys: ForeignKey[];
}

/** Linhas enviadas por conjunto de resultados (o resto é apenas contado) */
export const MAX_ROWS = 500;
/** Até onde as linhas são contadas antes de parar a leitura */
export const ROW_SCAN_CAP = 100_000;
/** Tamanho máximo do SQL aceito pelo editor */
export const MAX_SQL_LENGTH = 20_000;

/** Banco novo com o esquema e os dados fictícios */
export function createDatabase(SQL: SqlJsStatic): Database {
  const db = new SQL.Database();
  db.exec(SCHEMA_SQL);
  db.exec(seedSql());
  return db;
}

const cell = (v: SqlValue): Cell => (v instanceof Uint8Array ? `<BLOB ${v.length} bytes>` : v);

// #region snippet:execute
/**
 * Executa cada instrução do texto em sequência, lendo as linhas uma a uma: só as primeiras
 * MAX_ROWS vão para a tela e a contagem para em ROW_SCAN_CAP, para que um SELECT enorme não
 * esgote a memória. Uma consulta que nunca termina é interrompida de fora: o componente encerra
 * o worker (terminate) após o tempo limite e cria outro.
 */
export function execute(db: Database, sql: string, now: () => number = () => performance.now()): ExecOutcome {
  if (sql.length > MAX_SQL_LENGTH) throw new Error(`SQL maior que ${MAX_SQL_LENGTH} caracteres`);
  const start = now();
  const sets: ResultSet[] = [];
  let statements = 0;
  const totalChanges = () => Number(db.exec('SELECT total_changes()')[0].values[0][0]);
  const before = totalChanges();
  for (const stmt of db.iterateStatements(sql)) {
    statements++;
    try {
      const columns = stmt.getColumnNames();
      const rows: Cell[][] = [];
      let total = 0;
      while (total < ROW_SCAN_CAP && stmt.step()) {
        if (rows.length < MAX_ROWS) rows.push(stmt.get().map(cell));
        total++;
      }
      if (columns.length) sets.push({ columns, rows, total, truncated: total > rows.length });
    } finally {
      stmt.free();
    }
  }
  // total_changes() conta só INSERT/UPDATE/DELETE (DDL não altera o contador)
  return { sets, changes: totalChanges() - before, statements, ms: now() - start };
}
// #endregion

/** Tabelas do usuário com colunas, chaves e contagem de linhas */
export function readSchema(db: Database): TableInfo[] {
  const names = db.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name");
  const list = names.length ? names[0].values.map((r) => String(r[0])) : [];
  return list.map((name) => {
    const quoted = `"${name.replace(/"/g, '""')}"`;
    const info = db.exec(`PRAGMA table_info(${quoted})`)[0]?.values ?? [];
    const fks = db.exec(`PRAGMA foreign_key_list(${quoted})`)[0]?.values ?? [];
    const rows = Number(db.exec(`SELECT COUNT(*) FROM ${quoted}`)[0]?.values[0][0] ?? 0);
    return {
      name,
      rows,
      // table_info: cid, name, type, notnull, dflt_value, pk
      columns: info.map((c) => ({ name: String(c[1]), type: String(c[2] || 'ANY'), notNull: c[3] === 1, pk: Number(c[5]) > 0 })),
      // foreign_key_list: id, seq, table, from, to, ...
      foreignKeys: fks.map((f) => ({ table: String(f[2]), from: String(f[3]), to: String(f[4] ?? 'id') })),
    };
  });
}

// #region snippet:compare
export type Verdict = { ok: true } | { ok: false; reason: 'noResult' | 'columns' | 'rows' | 'values' | 'order'; expected?: number; got?: number };

/** Normaliza para comparação: números com 2 casas (evita falsos negativos de ponto flutuante) */
const norm = (v: Cell): string => (typeof v === 'number' ? (Math.round(v * 100) / 100).toFixed(2) : v === null ? '∅' : `s:${v}`);
const key = (row: Cell[]) => row.map(norm).join('\u241f');

/**
 * Compara o último conjunto de resultados do usuário com o da solução. Nomes de colunas não
 * importam (aliases livres); quantidade de colunas, linhas e valores sim. A ordem só é exigida
 * quando o enunciado pede ORDER BY.
 */
export function compareResults(got: ResultSet | undefined, expected: ResultSet, ordered: boolean): Verdict {
  if (!got) return { ok: false, reason: 'noResult' };
  if (got.columns.length !== expected.columns.length) return { ok: false, reason: 'columns', expected: expected.columns.length, got: got.columns.length };
  if (got.total !== expected.total) return { ok: false, reason: 'rows', expected: expected.total, got: got.total };
  const a = got.rows.map(key);
  const b = expected.rows.map(key);
  const sorted = (xs: string[]) => [...xs].sort();
  if (sorted(a).join('\n') !== sorted(b).join('\n')) return { ok: false, reason: 'values' };
  if (ordered && a.join('\n') !== b.join('\n')) return { ok: false, reason: 'order' };
  return { ok: true };
}
// #endregion
