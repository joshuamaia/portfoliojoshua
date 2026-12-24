/**
 * Codificações binárias e de texto sem dependências: UTF-8, Base64 (RFC 4648 §4), Base64URL (§5),
 * hexadecimal e URL encoding. Decodificadores estritos: entrada inválida gera erro, nunca lixo.
 */

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const B64URL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export class DecodeError extends Error {
  constructor(
    readonly code: 'base64' | 'hex' | 'utf8' | 'url',
    readonly position = -1,
  ) {
    super(code);
  }
}

export const utf8 = (s: string): Uint8Array => new TextEncoder().encode(s);

/** UTF-8 estrito (sequências inválidas geram erro) */
export function fromUtf8(bytes: Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new DecodeError('utf8');
  }
}

function encode64(bytes: Uint8Array, alphabet: string, pad: boolean): string {
  let out = '';
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out += alphabet[n >> 18] + alphabet[(n >> 12) & 63] + alphabet[(n >> 6) & 63] + alphabet[n & 63];
  }
  const rest = bytes.length - i;
  if (rest === 1) {
    const n = bytes[i] << 16;
    out += alphabet[n >> 18] + alphabet[(n >> 12) & 63] + (pad ? '==' : '');
  } else if (rest === 2) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8);
    out += alphabet[n >> 18] + alphabet[(n >> 12) & 63] + alphabet[(n >> 6) & 63] + (pad ? '=' : '');
  }
  return out;
}

function decode64(text: string, alphabet: string, padding: 'required' | 'optional' | 'forbidden'): Uint8Array {
  const s = text.replace(/[\r\n\t ]+/g, '');
  const firstPad = s.indexOf('=');
  const body = firstPad < 0 ? s : s.slice(0, firstPad);
  const pad = firstPad < 0 ? '' : s.slice(firstPad);
  if (!/^={0,2}$/.test(pad)) throw new DecodeError('base64', firstPad);
  if (padding === 'forbidden' && pad) throw new DecodeError('base64', firstPad);
  if (padding === 'required' && (body.length + pad.length) % 4 !== 0) throw new DecodeError('base64', s.length);
  if (pad && (body.length + pad.length) % 4 !== 0) throw new DecodeError('base64', s.length);
  if (body.length % 4 === 1) throw new DecodeError('base64', s.length);
  const out = new Uint8Array(Math.floor((body.length * 3) / 4));
  let o = 0;
  let acc = 0;
  let bits = 0;
  for (let i = 0; i < body.length; i++) {
    const v = alphabet.indexOf(body[i]);
    if (v < 0) throw new DecodeError('base64', i);
    acc = (acc << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[o++] = (acc >> bits) & 0xff;
    }
  }
  // bits que sobram precisam ser zero (forma canônica)
  if (bits > 0 && (acc & ((1 << bits) - 1)) !== 0) throw new DecodeError('base64', body.length - 1);
  return out.subarray(0, o);
}

export const toBase64 = (b: Uint8Array) => encode64(b, B64, true);
export const toBase64Url = (b: Uint8Array) => encode64(b, B64URL, false);
export const fromBase64 = (s: string) => decode64(s, B64, 'optional');
/** JWS/JWT usam Base64URL sem padding (RFC 7515 §2) */
export const fromBase64Url = (s: string, strict = false) => decode64(s, B64URL, strict ? 'forbidden' : 'optional');

export function toHex(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += b.toString(16).padStart(2, '0');
  return s;
}

/** Aceita espaços, dois-pontos e prefixo 0x entre os pares */
export function fromHex(text: string): Uint8Array {
  const s = text.replace(/^0x/i, '').replace(/[\s:]/g, '');
  if (s.length % 2) throw new DecodeError('hex', s.length);
  const out = new Uint8Array(s.length / 2);
  for (let i = 0; i < out.length; i++) {
    const pair = s.slice(i * 2, i * 2 + 2);
    if (!/^[0-9a-f]{2}$/i.test(pair)) throw new DecodeError('hex', i * 2);
    out[i] = parseInt(pair, 16);
  }
  return out;
}

export function urlEncode(s: string, mode: 'component' | 'form' = 'component'): string {
  const e = encodeURIComponent(s);
  return mode === 'form' ? e.replace(/%20/g, '+') : e;
}

export function urlDecode(s: string, mode: 'component' | 'form' = 'component'): string {
  try {
    return decodeURIComponent(mode === 'form' ? s.replace(/\+/g, ' ') : s);
  } catch {
    const bad = s.search(/%(?![0-9a-f]{2})/i);
    throw new DecodeError('url', bad);
  }
}

/** Comparação de bytes em tempo independente do conteúdo (mesmo tamanho) */
export function equalBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/** Interpreta um hash digitado: hexadecimal ou Base64/Base64URL */
export function parseDigest(text: string): Uint8Array | null {
  const s = text.trim();
  if (!s) return null;
  if (/^(?:0x)?[0-9a-f\s:]+$/i.test(s) && s.replace(/^0x|[\s:]/gi, '').length % 2 === 0) {
    try {
      return fromHex(s);
    } catch {
      /* tenta Base64 */
    }
  }
  try {
    return /[-_]/.test(s) ? fromBase64Url(s) : fromBase64(s);
  } catch {
    return null;
  }
}
