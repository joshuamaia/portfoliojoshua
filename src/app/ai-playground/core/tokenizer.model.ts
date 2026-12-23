import { L } from '../../i18n/i18n';
import { TokenPiece } from './token-pieces';

/** Vocabulários BPE disponíveis localmente (gpt-tokenizer, MIT); cada um é um chunk carregado só quando usado */
export type EncodingId = 'cl100k_base' | 'o200k_base' | 'p50k_base' | 'r50k_base';

export interface EncodingInfo {
  id: EncodingId;
  /** Família de modelos que usa este vocabulário */
  models: L;
  /** Tamanho aproximado do vocabulário embutido no site (MB, sem compressão) */
  sizeMb: number;
}

export const ENCODINGS: readonly EncodingInfo[] = [
  { id: 'cl100k_base', models: { pt: 'GPT-4, GPT-3.5 Turbo, text-embedding-3', en: 'GPT-4, GPT-3.5 Turbo, text-embedding-3' }, sizeMb: 1.2 },
  { id: 'o200k_base', models: { pt: 'GPT-4o, GPT-4.1 e modelos da série o', en: 'GPT-4o, GPT-4.1 and o-series models' }, sizeMb: 2.4 },
  { id: 'p50k_base', models: { pt: 'Codex, text-davinci-002 e 003', en: 'Codex, text-davinci-002 and 003' }, sizeMb: 0.6 },
  { id: 'r50k_base', models: { pt: 'GPT-3 (davinci); mesmo vocabulário do GPT-2', en: 'GPT-3 (davinci); same vocabulary as GPT-2' }, sizeMb: 0.6 },
];

/** Tokenizador padrão do AI Playground */
export const TOKENIZER = {
  name: 'cl100k_base',
  library: 'gpt-tokenizer',
  /** Tokens comuns do vocabulário BPE (sem os especiais) */
  vocabularySize: 100256,
  /** Limite de entrada por requisição (validação) */
  maxChars: 20000,
} as const;

export type TokenizerRequest =
  | { id: number; op: 'tokenize'; text: string; encoding?: EncodingId }
  | { id: number; op: 'count'; texts: string[]; encoding?: EncodingId }
  | { id: number; op: 'info'; encoding: EncodingId };

export interface TokenizeResult {
  ids: number[];
  pieces: TokenPiece[];
}

export type TokenizerResponse =
  | { id: number; ok: true; result: TokenizeResult | number[] | number }
  | { id: number; ok: false; error: string };
