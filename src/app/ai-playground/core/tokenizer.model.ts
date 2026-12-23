import { TokenPiece } from './token-pieces';

/** Tokenizador usado em todo o AI Playground */
export const TOKENIZER = {
  name: 'cl100k_base',
  library: 'gpt-tokenizer',
  /** Tokens comuns do vocabulário BPE (sem os especiais) */
  vocabularySize: 100256,
  /** Limite de entrada por requisição (validação) */
  maxChars: 20000,
} as const;

export type TokenizerRequest = { id: number; op: 'tokenize'; text: string } | { id: number; op: 'count'; texts: string[] };

export interface TokenizeResult {
  ids: number[];
  pieces: TokenPiece[];
}

export type TokenizerResponse =
  | { id: number; ok: true; result: TokenizeResult | number[] }
  | { id: number; ok: false; error: string };
