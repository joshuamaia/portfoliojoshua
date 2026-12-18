/// <reference lib="webworker" />
import initSqlJs, { Database, SqlJsStatic } from 'sql.js';
import { compareResults, createDatabase, execute, readSchema } from './sql.engine';
import { SqlRequest, SqlResponse } from './sql.messages';

// #region snippet:worker
/**
 * Worker do SQL Playground: carrega o SQLite (WebAssembly, servido pelo próprio site) só quando o
 * laboratório é aberto e mantém o banco em memória. Uma cópia binária do banco intacto permite
 * restaurar o estado e validar desafios sem depender do que o usuário alterou.
 */
let SQL: SqlJsStatic | null = null;
let pristine: Uint8Array | null = null;
let db: Database | null = null;

async function ensure(): Promise<{ SQL: SqlJsStatic; db: Database; pristine: Uint8Array }> {
  if (!SQL) {
    SQL = await initSqlJs({ locateFile: () => new URL('assets/sqljs/sql-wasm-browser.wasm', self.location.href).href });
    const seed = createDatabase(SQL);
    pristine = seed.export();
    seed.close();
  }
  db ??= new SQL.Database(pristine);
  db.exec('PRAGMA foreign_keys = ON;');
  return { SQL, db, pristine: pristine! };
}

function fresh(SQL: SqlJsStatic, bytes: Uint8Array): Database {
  const copy = new SQL.Database(bytes);
  copy.exec('PRAGMA foreign_keys = ON;');
  return copy;
}

async function handle(req: SqlRequest): Promise<SqlResponse> {
  const t0 = performance.now();
  const ctx = await ensure();
  switch (req.type) {
    case 'init':
      return { id: req.id, type: 'ready', schema: readSchema(ctx.db), ms: performance.now() - t0 };
    case 'reset':
      ctx.db.close();
      db = null;
      return { id: req.id, type: 'ready', schema: readSchema((await ensure()).db), ms: performance.now() - t0 };
    case 'exec': {
      try {
        const outcome = execute(ctx.db, req.sql);
        return { id: req.id, type: 'result', outcome, schema: readSchema(ctx.db) };
      } catch (e) {
        // Instruções anteriores ao erro já foram aplicadas (como no sqlite3); o esquema pode ter mudado
        return { id: req.id, type: 'error', message: e instanceof Error ? e.message : String(e) };
      }
    }
    case 'preview': {
      const copy = fresh(ctx.SQL, ctx.pristine);
      try {
        return { id: req.id, type: 'preview', set: execute(copy, req.sql).sets.at(-1) ?? null };
      } finally {
        copy.close();
      }
    }
    case 'check': {
      const mine = fresh(ctx.SQL, ctx.pristine);
      const theirs = fresh(ctx.SQL, ctx.pristine);
      try {
        const expected = execute(theirs, req.solution).sets.at(-1) ?? null;
        const got = execute(mine, req.sql).sets.at(-1);
        if (!expected) throw new Error('solution without result');
        return { id: req.id, type: 'checked', verdict: compareResults(got, expected, req.ordered), expected };
      } finally {
        mine.close();
        theirs.close();
      }
    }
  }
}

addEventListener('message', ({ data }: MessageEvent<SqlRequest>) => {
  handle(data).then(
    (res) => postMessage(res),
    (e: unknown) => postMessage({ id: data.id, type: 'error', message: e instanceof Error ? e.message : String(e) } satisfies SqlResponse),
  );
});
// #endregion
