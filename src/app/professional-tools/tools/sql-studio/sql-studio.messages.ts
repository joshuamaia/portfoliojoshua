import { PlanRow } from '../../core/sql-analysis';
import { ColumnAffinity, ExecOutcome, SchemaInfo } from './sql-studio.engine';

export type DbSource = { kind: 'empty' } | { kind: 'script'; sql: string } | { kind: 'bytes'; bytes: Uint8Array };

/** Mensagens SQL Studio → worker */
export type SqlStudioRequest =
  | { id: number; type: 'open'; source: DbSource; /** URL absoluta do sql-wasm (resolvida pela página, respeita o <base href>) */ wasmUrl: string }
  | { id: number; type: 'exec'; sql: string }
  | { id: number; type: 'explain'; statements: string[] }
  | { id: number; type: 'import-csv'; table: string; columns: string[]; rows: string[][]; replace: boolean; decimal: '.' | ',' }
  | { id: number; type: 'export' };

export type PlanResult = { rows: PlanRow[] } | { skipped: true } | { error: string };

/** Mensagens worker → SQL Studio */
export type SqlStudioResponse =
  | { id: number; ok: true; type: 'opened'; schema: SchemaInfo; ms: number; version: string }
  | { id: number; ok: true; type: 'exec'; outcome: ExecOutcome; schema: SchemaInfo; snapshot: Uint8Array | null }
  | { id: number; ok: true; type: 'explain'; plans: PlanResult[] }
  | { id: number; ok: true; type: 'imported'; rows: number; types: ColumnAffinity[]; schema: SchemaInfo; snapshot: Uint8Array | null }
  | { id: number; ok: true; type: 'export'; bytes: Uint8Array }
  | { id: number; ok: false; message: string };

export type SqlStudioJob = SqlStudioRequest extends infer R ? (R extends { id: number } ? Omit<R, 'id'> : never) : never;
