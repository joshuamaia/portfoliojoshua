import { decode, encode } from 'gpt-tokenizer/encoding/cl100k_base';
import { groupPieces } from './token-pieces';
import { TOKENIZER, TokenizeResult, TokenizerRequest, TokenizerResponse } from './tokenizer.model';

// #region snippet:tokenize
/** Tokens especiais (<|endoftext|> etc.) digitados pelo usuário são tratados como texto comum */
const options = { disallowedSpecial: new Set<string>() };

export function tokenize(text: string): TokenizeResult {
  const ids = encode(text, options);
  return { ids, pieces: groupPieces(ids, (group) => decode(group)) };
}

export const countTokens = (texts: readonly string[]): number[] => texts.map((t) => encode(t, options).length);
// #endregion

function check(text: string): void {
  if (typeof text !== 'string') throw new Error('invalid-input');
  if (text.length > TOKENIZER.maxChars) throw new Error('too-long');
}

/** Atende uma requisição (no worker ou, sem suporte a Worker, na própria página) */
export function handle(request: TokenizerRequest): TokenizerResponse {
  try {
    if (request.op === 'tokenize') {
      check(request.text);
      return { id: request.id, ok: true, result: tokenize(request.text) };
    }
    if (!Array.isArray(request.texts) || request.texts.length > 500) throw new Error('invalid-input');
    request.texts.forEach(check);
    return { id: request.id, ok: true, result: countTokens(request.texts) };
  } catch (e) {
    return { id: request.id, ok: false, error: e instanceof Error ? e.message : 'error' };
  }
}
