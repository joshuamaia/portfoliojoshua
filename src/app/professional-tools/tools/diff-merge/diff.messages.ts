import { DiffOptions, LineDiffResult, Merge3Result, TokenDiff } from '../../core/diff';

/** Mensagens entre o Diff & Merge Studio e o worker de comparação */
export type DiffRequest =
  | { id: number; type: 'lines'; a: string; b: string; opts: DiffOptions; budgetMs: number }
  | { id: number; type: 'tokens'; a: string; b: string; mode: 'word' | 'char'; opts: DiffOptions; budgetMs: number }
  | { id: number; type: 'merge3'; base: string; a: string; b: string; opts: DiffOptions; budgetMs: number };

export type DiffResponse =
  | { id: number; ok: true; type: 'lines'; result: LineDiffResult; ms: number }
  | { id: number; ok: true; type: 'tokens'; result: TokenDiff; ms: number }
  | { id: number; ok: true; type: 'merge3'; result: Merge3Result; ms: number }
  | { id: number; ok: false; error: 'timeout' | 'failed'; message?: string };

/** Corpo de uma requisição (sem id), distribuído sobre a união */
export type DiffJob = DiffRequest extends infer R ? (R extends unknown ? Omit<R, 'id'> : never) : never;
