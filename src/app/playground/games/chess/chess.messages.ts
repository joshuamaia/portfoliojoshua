import { CompareMode, CompareRow, CompareVariant } from './chess.analysis';
import { MoveAnalysis } from './chess.game';
import { IterationInfo, SearchOptions, SearchResult } from './chess.search';

/** Mensagens tipadas entre a interface e o Web Worker do motor. Toda requisição carrega um id. */
export type EngineRequest =
  | { type: 'search'; id: number; fen: string; history: [number, number][]; options: Partial<SearchOptions>; ttMb: number }
  | { type: 'compare'; id: number; fen: string; mode: CompareMode; depth: number; timeMs: number; variants: CompareVariant[] }
  | { type: 'analyze'; id: number; items: { nodeId: number; fenBefore: string; uci: string; history: [number, number][] }[]; options: Partial<SearchOptions> }
  | { type: 'clear'; id: number };

export type EngineResponse =
  | { type: 'progress'; id: number; info: IterationInfo }
  | { type: 'result'; id: number; result: SearchResult }
  | { type: 'compare-row'; id: number; row: CompareRow }
  | { type: 'analysis'; id: number; nodeId: number; analysis: MoveAnalysis | null; index: number; total: number }
  | { type: 'done'; id: number }
  | { type: 'error'; id: number; message: string };
