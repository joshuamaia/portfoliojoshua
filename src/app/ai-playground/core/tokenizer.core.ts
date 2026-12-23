import { groupPieces } from './token-pieces';
import { EncodingId, TOKENIZER, TokenizeResult, TokenizerRequest, TokenizerResponse } from './tokenizer.model';

interface Encoding {
  encode(text: string, options?: { disallowedSpecial?: Set<string> }): number[];
  decode(ids: Iterable<number>): string;
  vocabularySize: number;
}

/** Cada vocabulário é um import dinâmico (chunk próprio), carregado uma vez e guardado na memória */
const LOADERS: Record<EncodingId, () => Promise<Encoding>> = {
  cl100k_base: () => import('gpt-tokenizer/encoding/cl100k_base'),
  o200k_base: () => import('gpt-tokenizer/encoding/o200k_base'),
  p50k_base: () => import('gpt-tokenizer/encoding/p50k_base'),
  r50k_base: () => import('gpt-tokenizer/encoding/r50k_base'),
};
const loaded = new Map<EncodingId, Promise<Encoding>>();

export function loadEncoding(id: EncodingId = 'cl100k_base'): Promise<Encoding> {
  if (!(id in LOADERS)) return Promise.reject(new Error('unknown-encoding'));
  let p = loaded.get(id);
  if (!p) {
    p = LOADERS[id]();
    loaded.set(id, p);
    p.catch(() => loaded.delete(id));
  }
  return p;
}

// #region snippet:tokenize
/** Tokens especiais (<|endoftext|> etc.) digitados pelo usuário são tratados como texto comum */
const options = { disallowedSpecial: new Set<string>() };

export function tokenizeWith(enc: Encoding, text: string): TokenizeResult {
  const ids = enc.encode(text, options);
  return { ids, pieces: groupPieces(ids, (group) => enc.decode(group)) };
}

export async function tokenize(text: string, encoding: EncodingId = 'cl100k_base'): Promise<TokenizeResult> {
  return tokenizeWith(await loadEncoding(encoding), text);
}

export async function countTokens(texts: readonly string[], encoding: EncodingId = 'cl100k_base'): Promise<number[]> {
  const enc = await loadEncoding(encoding);
  return texts.map((t) => enc.encode(t, options).length);
}
// #endregion

function check(text: string): void {
  if (typeof text !== 'string') throw new Error('invalid-input');
  if (text.length > TOKENIZER.maxChars) throw new Error('too-long');
}

/** Atende uma requisição (no worker ou, sem suporte a Worker, na própria página) */
export async function handle(request: TokenizerRequest): Promise<TokenizerResponse> {
  try {
    if (request.op === 'tokenize') {
      check(request.text);
      return { id: request.id, ok: true, result: await tokenize(request.text, request.encoding) };
    }
    if (request.op === 'info') return { id: request.id, ok: true, result: (await loadEncoding(request.encoding)).vocabularySize };
    if (!Array.isArray(request.texts) || request.texts.length > 500) throw new Error('invalid-input');
    request.texts.forEach(check);
    return { id: request.id, ok: true, result: await countTokens(request.texts, request.encoding) };
  } catch (e) {
    return { id: request.id, ok: false, error: e instanceof Error ? e.message : 'error' };
  }
}
