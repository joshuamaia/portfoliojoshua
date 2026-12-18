import { ExecOutcome, ResultSet, TableInfo, Verdict } from './sql.engine';

/** Mensagens thread principal → worker */
export type SqlRequest =
  | { id: number; type: 'init' }
  | { id: number; type: 'exec'; sql: string }
  | { id: number; type: 'reset' }
  /** Executa SQL num banco recém-criado (resultado esperado dos desafios) */
  | { id: number; type: 'preview'; sql: string }
  /** Compara o SQL do usuário com a solução, ambos num banco intacto */
  | { id: number; type: 'check'; sql: string; solution: string; ordered: boolean };

/** Mensagens worker → thread principal */
export type SqlResponse =
  | { id: number; type: 'ready'; schema: TableInfo[]; ms: number }
  | { id: number; type: 'result'; outcome: ExecOutcome; schema: TableInfo[] }
  | { id: number; type: 'preview'; set: ResultSet | null }
  | { id: number; type: 'checked'; verdict: Verdict; expected: ResultSet | null }
  | { id: number; type: 'error'; message: string };

export type SqlRequestBody = SqlRequest extends infer R ? (R extends { id: number } ? Omit<R, 'id'> : never) : never;
