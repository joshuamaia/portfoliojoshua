import initSqlJs, { Database, SqlJsStatic } from 'sql.js';
import { executeScript, explain, importTable, readSchema } from './sql-studio.engine';
import { PlanResult, SqlStudioRequest, SqlStudioResponse } from './sql-studio.messages';

/**
 * Worker do SQL Studio: carrega o SQLite (WebAssembly servido pelo próprio site, em assets/sqljs) só
 * quando a ferramenta é aberta e mantém um único banco em memória. Depois de cada alteração devolve
 * uma cópia binária do banco, para que o cliente o restaure se a próxima consulta for cancelada
 * (cancelar = encerrar este worker).
 */
let SQL: SqlJsStatic | null = null;
let db: Database | null = null;

/** Acima deste tamanho a cópia de segurança não é feita (o cancelamento volta ao banco carregado) */
const SNAPSHOT_LIMIT = 64 * 1024 * 1024;

async function engine(wasmUrl: string): Promise<SqlJsStatic> {
  // só aceita o wasm da própria origem
  const url = new URL(wasmUrl, self.location.href);
  if (url.origin !== self.location.origin) throw new Error('wasm fora da origem');
  SQL ??= await initSqlJs({ locateFile: () => url.href });
  return SQL;
}

function current(): Database {
  if (!db) throw new Error('database not open');
  return db;
}

function snapshot(d: Database): Uint8Array | null {
  const size = Number(d.exec('PRAGMA page_count')[0].values[0][0]) * Number(d.exec('PRAGMA page_size')[0].values[0][0]);
  if (size > SNAPSHOT_LIMIT) return null;
  const bytes = d.export();
  // export() reabre a conexão: pragmas por conexão precisam ser reaplicados
  d.exec('PRAGMA foreign_keys = ON;');
  return bytes;
}

async function handle(req: SqlStudioRequest): Promise<{ res: SqlStudioResponse; transfer: Transferable[] }> {
  const t0 = performance.now();
  switch (req.type) {
    case 'open': {
      const S = await engine(req.wasmUrl);
      db?.close();
      db = req.source.kind === 'bytes' ? new S.Database(req.source.bytes) : new S.Database();
      db.exec('PRAGMA foreign_keys = ON;');
      if (req.source.kind === 'script') db.exec(req.source.sql);
      // valida o arquivo importado antes de declarar sucesso
      const schema = readSchema(db);
      const version = String(db.exec('SELECT sqlite_version()')[0].values[0][0]);
      return { res: { id: req.id, ok: true, type: 'opened', schema, ms: performance.now() - t0, version }, transfer: [] };
    }
    case 'exec': {
      const d = current();
      const outcome = executeScript(d, req.sql);
      const snap = outcome.mutated ? snapshot(d) : null;
      return { res: { id: req.id, ok: true, type: 'exec', outcome, schema: readSchema(d), snapshot: snap }, transfer: snap ? [snap.buffer] : [] };
    }
    case 'explain': {
      const d = current();
      const plans: PlanResult[] = req.statements.map((s) => {
        try {
          const rows = explain(d, s);
          return rows ? { rows } : { skipped: true };
        } catch (e) {
          return { error: e instanceof Error ? e.message : String(e) };
        }
      });
      return { res: { id: req.id, ok: true, type: 'explain', plans }, transfer: [] };
    }
    case 'import-csv': {
      const d = current();
      const r = importTable(d, req.table, req.columns, req.rows, req.replace, req.decimal);
      const snap = snapshot(d);
      return { res: { id: req.id, ok: true, type: 'imported', rows: r.rows, types: r.types, schema: readSchema(d), snapshot: snap }, transfer: snap ? [snap.buffer] : [] };
    }
    case 'export': {
      const bytes = current().export();
      current().exec('PRAGMA foreign_keys = ON;');
      return { res: { id: req.id, ok: true, type: 'export', bytes }, transfer: [bytes.buffer] };
    }
  }
}

addEventListener('message', ({ data }: MessageEvent<SqlStudioRequest>) => {
  handle(data).then(
    ({ res, transfer }) => postMessage(res, transfer),
    (e: unknown) => postMessage({ id: data.id, ok: false, message: e instanceof Error ? e.message : String(e) } satisfies SqlStudioResponse),
  );
});
