import { DecodeError, fromBase64, fromBase64Url, fromUtf8, toBase64, toBase64Url, utf8 } from './encoding';

/**
 * JWT/JWS compacto (RFC 7519 / RFC 7515): decodificação, inspeção de claims e verificação de
 * assinatura com a Web Crypto API. Decodificar NÃO verifica nada; a verificação só acontece com uma
 * chave fornecida e com o algoritmo dentro da lista permitida. "none" nunca é aceito.
 */

export type JwtAlg = 'HS256' | 'HS384' | 'HS512' | 'RS256' | 'RS384' | 'RS512' | 'PS256' | 'PS384' | 'PS512' | 'ES256' | 'ES384' | 'ES512';
export const JWT_ALGS: JwtAlg[] = ['HS256', 'HS384', 'HS512', 'RS256', 'RS384', 'RS512', 'PS256', 'PS384', 'PS512', 'ES256', 'ES384', 'ES512'];

export type JwtDecodeError =
  | { code: 'empty' }
  | { code: 'jwe' }
  | { code: 'parts'; found: number }
  | { code: 'base64'; part: 'header' | 'payload' | 'signature' }
  | { code: 'json'; part: 'header' | 'payload'; message: string }
  | { code: 'not-object'; part: 'header' | 'payload' }
  | { code: 'no-alg' };

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  headerJson: string;
  payloadJson: string;
  signature: Uint8Array;
  /** "header.payload" exatamente como recebido (o que é assinado) */
  signingInput: string;
  alg: string;
}

export type DecodeResult = { ok: true; jwt: DecodedJwt } | { ok: false; error: JwtDecodeError };

export function decodeJwt(raw: string): DecodeResult {
  const token = raw.trim().replace(/^Bearer\s+/i, '');
  if (!token) return { ok: false, error: { code: 'empty' } };
  const parts = token.split('.');
  if (parts.length === 5) return { ok: false, error: { code: 'jwe' } };
  if (parts.length !== 3) return { ok: false, error: { code: 'parts', found: parts.length } };
  const names = ['header', 'payload'] as const;
  const json: Record<string, unknown>[] = [];
  const texts: string[] = [];
  for (let i = 0; i < 2; i++) {
    let text: string;
    try {
      text = fromUtf8(fromBase64Url(parts[i], true));
    } catch {
      return { ok: false, error: { code: 'base64', part: names[i] } };
    }
    let value: unknown;
    try {
      value = JSON.parse(text);
    } catch (e) {
      return { ok: false, error: { code: 'json', part: names[i], message: e instanceof Error ? e.message : String(e) } };
    }
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return { ok: false, error: { code: 'not-object', part: names[i] } };
    json.push(value as Record<string, unknown>);
    texts.push(text);
  }
  let signature: Uint8Array;
  try {
    signature = fromBase64Url(parts[2], true);
  } catch {
    return { ok: false, error: { code: 'base64', part: 'signature' } };
  }
  const alg = json[0]['alg'];
  if (typeof alg !== 'string' || !alg) return { ok: false, error: { code: 'no-alg' } };
  return {
    ok: true,
    jwt: {
      header: json[0],
      payload: json[1],
      headerJson: JSON.stringify(json[0], null, 2),
      payloadJson: JSON.stringify(json[1], null, 2),
      signature,
      signingInput: `${parts[0]}.${parts[1]}`,
      alg,
    },
  };
}

// ---------- Claims ----------

export type ClaimStatus = 'ok' | 'expired' | 'not-yet' | 'future-iat' | 'mismatch' | 'invalid' | 'missing' | 'info';

export interface ClaimCheck {
  claim: string;
  status: ClaimStatus;
  /** data legível para claims de tempo (NumericDate em segundos) */
  date?: Date;
  /** segundos até (positivo) ou desde (negativo) o instante */
  delta?: number;
  expected?: string;
  value: unknown;
}

export interface ClaimCriteria {
  now: number;
  /** tolerância de relógio em segundos */
  leeway: number;
  issuer?: string;
  audience?: string;
}

const isNumericDate = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export function checkClaims(payload: Record<string, unknown>, c: ClaimCriteria): ClaimCheck[] {
  const out: ClaimCheck[] = [];
  const nowS = c.now / 1000;
  const time = (claim: 'exp' | 'nbf' | 'iat') => {
    if (!(claim in payload)) {
      if (claim === 'exp') out.push({ claim, status: 'missing', value: undefined });
      return;
    }
    const v = payload[claim];
    if (!isNumericDate(v)) {
      out.push({ claim, status: 'invalid', value: v });
      return;
    }
    const delta = v - nowS;
    let status: ClaimStatus = 'ok';
    if (claim === 'exp' && nowS >= v + c.leeway) status = 'expired';
    if (claim === 'nbf' && nowS + c.leeway < v) status = 'not-yet';
    if (claim === 'iat' && v > nowS + c.leeway) status = 'future-iat';
    out.push({ claim, status, date: new Date(v * 1000), delta, value: v });
  };
  time('exp');
  time('nbf');
  time('iat');
  const iss = payload['iss'];
  if (c.issuer) out.push({ claim: 'iss', status: iss === undefined ? 'missing' : iss === c.issuer ? 'ok' : 'mismatch', expected: c.issuer, value: iss });
  else if (iss !== undefined) out.push({ claim: 'iss', status: typeof iss === 'string' ? 'info' : 'invalid', value: iss });
  const aud = payload['aud'];
  const auds = typeof aud === 'string' ? [aud] : Array.isArray(aud) && aud.every((a) => typeof a === 'string') ? (aud as string[]) : null;
  if (c.audience) out.push({ claim: 'aud', status: aud === undefined ? 'missing' : !auds ? 'invalid' : auds.includes(c.audience) ? 'ok' : 'mismatch', expected: c.audience, value: aud });
  else if (aud !== undefined) out.push({ claim: 'aud', status: auds ? 'info' : 'invalid', value: aud });
  for (const k of ['sub', 'jti']) if (k in payload) out.push({ claim: k, status: typeof payload[k] === 'string' ? 'info' : 'invalid', value: payload[k] });
  return out;
}

// ---------- Chaves ----------

export type KeyInputError = 'empty' | 'pem-unsupported' | 'pem-invalid' | 'jwk-invalid' | 'key-type' | 'import' | 'weak-secret';

export type SecretEncoding = 'utf8' | 'base64url' | 'base64' | 'hex';

interface AlgSpec {
  family: 'HS' | 'RS' | 'PS' | 'ES';
  hash: 'SHA-256' | 'SHA-384' | 'SHA-512';
  curve?: 'P-256' | 'P-384' | 'P-521';
  /** tamanho da assinatura ECDSA (r||s) em bytes */
  sigLen?: number;
}

export function algSpec(alg: JwtAlg): AlgSpec {
  const bits = alg.slice(2) as '256' | '384' | '512';
  const hash = `SHA-${bits}` as AlgSpec['hash'];
  const family = alg.slice(0, 2) as AlgSpec['family'];
  if (family === 'ES') return { family, hash, curve: bits === '256' ? 'P-256' : bits === '384' ? 'P-384' : 'P-521', sigLen: bits === '256' ? 64 : bits === '384' ? 96 : 132 };
  return { family, hash };
}

function importParams(s: AlgSpec): RsaHashedImportParams | EcKeyImportParams | HmacImportParams {
  if (s.family === 'HS') return { name: 'HMAC', hash: s.hash };
  if (s.family === 'ES') return { name: 'ECDSA', namedCurve: s.curve! };
  return { name: s.family === 'RS' ? 'RSASSA-PKCS1-v1_5' : 'RSA-PSS', hash: s.hash };
}

function signParams(s: AlgSpec): AlgorithmIdentifier | RsaPssParams | EcdsaParams {
  if (s.family === 'HS') return { name: 'HMAC' };
  if (s.family === 'ES') return { name: 'ECDSA', hash: s.hash };
  if (s.family === 'PS') return { name: 'RSA-PSS', saltLength: Number(s.hash.slice(4)) / 8 };
  return { name: 'RSASSA-PKCS1-v1_5' };
}

export class KeyError extends Error {
  constructor(readonly code: KeyInputError) {
    super(code);
  }
}

export function decodeSecret(text: string, enc: SecretEncoding): Uint8Array {
  if (enc === 'utf8') return utf8(text);
  if (enc === 'hex') return fromHexStrict(text);
  return enc === 'base64url' ? fromBase64Url(text.trim()) : fromBase64(text.trim());
}

function fromHexStrict(text: string): Uint8Array {
  const s = text.replace(/\s/g, '');
  if (!/^(?:[0-9a-f]{2})*$/i.test(s)) throw new DecodeError('hex');
  return Uint8Array.from(s.match(/../g) ?? [], (h) => parseInt(h, 16));
}

export interface PemBlock {
  label: string;
  der: Uint8Array;
}

export function parsePem(text: string): PemBlock | null {
  const m = /-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/.exec(text);
  if (!m) return null;
  try {
    return { label: m[1], der: fromBase64(m[2].replace(/\s+/g, '')) };
  } catch {
    throw new KeyError('pem-invalid');
  }
}

export const looksAsymmetric = (text: string) => /-----BEGIN [A-Z ]*(PUBLIC|PRIVATE) KEY-----|-----BEGIN CERTIFICATE-----/.test(text) || /"kty"\s*:\s*"(RSA|EC|OKP)"/.test(text);

/**
 * Importa a chave para o algoritmo informado. HS* recebe um segredo; RS/PS/ES recebem PEM
 * (SPKI "PUBLIC KEY" para verificar, PKCS#8 "PRIVATE KEY" para assinar) ou JWK. Uma chave pública
 * usada como segredo HMAC é recusada (ataque clássico de confusão de algoritmo).
 */
export async function importJwtKey(alg: JwtAlg, input: string, use: 'verify' | 'sign', secretEncoding: SecretEncoding = 'utf8'): Promise<CryptoKey> {
  const spec = algSpec(alg);
  const text = input.trim();
  if (!text) throw new KeyError('empty');
  try {
    if (spec.family === 'HS') {
      if (looksAsymmetric(text)) throw new KeyError('key-type');
      let raw: Uint8Array;
      try {
        raw = decodeSecret(input, secretEncoding);
      } catch {
        throw new KeyError('import');
      }
      if (!raw.length) throw new KeyError('empty');
      return await crypto.subtle.importKey('raw', raw as BufferSource, importParams(spec), false, [use]);
    }
    if (text.startsWith('{')) {
      let jwk: JsonWebKey;
      try {
        jwk = JSON.parse(text) as JsonWebKey;
      } catch {
        throw new KeyError('jwk-invalid');
      }
      const kty = jwk.kty;
      if ((spec.family === 'ES' && kty !== 'EC') || (spec.family !== 'ES' && kty !== 'RSA')) throw new KeyError('key-type');
      // o campo alg do JWK, se houver, precisa coincidir
      const { alg: jwkAlg, key_ops: _ops, use: _use, ...rest } = jwk as JsonWebKey & { use?: string };
      if (jwkAlg && jwkAlg !== alg) throw new KeyError('key-type');
      const isPrivate = 'd' in rest;
      if (use === 'sign' && !isPrivate) throw new KeyError('key-type');
      const pub = use === 'verify' && isPrivate ? publicPart(rest) : rest;
      return await crypto.subtle.importKey('jwk', { ...pub, ext: true }, importParams(spec), false, [use]);
    }
    const pem = parsePem(text);
    if (!pem) throw new KeyError('pem-invalid');
    if (use === 'verify' && pem.label !== 'PUBLIC KEY') throw new KeyError(pem.label === 'PRIVATE KEY' ? 'key-type' : 'pem-unsupported');
    if (use === 'sign' && pem.label !== 'PRIVATE KEY') throw new KeyError(pem.label === 'PUBLIC KEY' ? 'key-type' : 'pem-unsupported');
    return await crypto.subtle.importKey(use === 'verify' ? 'spki' : 'pkcs8', pem.der as BufferSource, importParams(spec), false, [use]);
  } catch (e) {
    if (e instanceof KeyError) throw e;
    throw new KeyError('import');
  }
}

function publicPart(jwk: JsonWebKey): JsonWebKey {
  const { d: _d, p: _p, q: _q, dp: _dp, dq: _dq, qi: _qi, oth: _oth, ...pub } = jwk;
  return pub;
}

// ---------- Verificação ----------

export type VerifyOutcome =
  | { status: 'valid' }
  | { status: 'invalid' }
  | { status: 'rejected'; reason: 'alg-none' | 'alg-unsupported' | 'alg-not-allowed' | 'signature-length' | 'weak-secret' }
  | { status: 'key-error'; code: KeyInputError };

export const HMAC_MIN_BYTES: Record<string, number> = { HS256: 32, HS384: 48, HS512: 64 };

export async function verifyJwt(jwt: DecodedJwt, allowed: readonly JwtAlg[], key: string, secretEncoding: SecretEncoding = 'utf8', allowWeakSecret = true): Promise<VerifyOutcome> {
  if (jwt.alg.toLowerCase() === 'none') return { status: 'rejected', reason: 'alg-none' };
  if (!JWT_ALGS.includes(jwt.alg as JwtAlg)) return { status: 'rejected', reason: 'alg-unsupported' };
  const alg = jwt.alg as JwtAlg;
  if (!allowed.includes(alg)) return { status: 'rejected', reason: 'alg-not-allowed' };
  const spec = algSpec(alg);
  if (spec.sigLen && jwt.signature.length !== spec.sigLen) return { status: 'rejected', reason: 'signature-length' };
  if (spec.family === 'HS' && !allowWeakSecret) {
    try {
      if (decodeSecret(key, secretEncoding).length < HMAC_MIN_BYTES[alg]) return { status: 'rejected', reason: 'weak-secret' };
    } catch {
      return { status: 'key-error', code: 'import' };
    }
  }
  let k: CryptoKey;
  try {
    k = await importJwtKey(alg, key, 'verify', secretEncoding);
  } catch (e) {
    return { status: 'key-error', code: e instanceof KeyError ? e.code : 'import' };
  }
  const ok = await crypto.subtle.verify(signParams(spec), k, jwt.signature as BufferSource, utf8(jwt.signingInput) as BufferSource);
  return { status: ok ? 'valid' : 'invalid' };
}

/** Assina header+payload (para gerar tokens de teste com chaves de teste) */
export async function signJwt(header: Record<string, unknown>, payload: Record<string, unknown>, alg: JwtAlg, key: string, secretEncoding: SecretEncoding = 'utf8'): Promise<string> {
  const h = { ...header, alg };
  const input = `${toBase64Url(utf8(JSON.stringify(h)))}.${toBase64Url(utf8(JSON.stringify(payload)))}`;
  const k = await importJwtKey(alg, key, 'sign', secretEncoding);
  const sig = new Uint8Array(await crypto.subtle.sign(signParams(algSpec(alg)), k, utf8(input) as BufferSource));
  return `${input}.${toBase64Url(sig)}`;
}

/** Par de chaves de teste gerado no navegador, exportado em PEM (PKCS#8 / SPKI) */
export async function generateTestKeyPair(alg: JwtAlg): Promise<{ privatePem: string; publicPem: string }> {
  const spec = algSpec(alg);
  if (spec.family === 'HS') throw new Error('HMAC uses a secret');
  const params =
    spec.family === 'ES'
      ? { name: 'ECDSA', namedCurve: spec.curve! }
      : { name: spec.family === 'RS' ? 'RSASSA-PKCS1-v1_5' : 'RSA-PSS', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: spec.hash };
  const pair = (await crypto.subtle.generateKey(params, true, ['sign', 'verify'])) as CryptoKeyPair;
  const priv = new Uint8Array(await crypto.subtle.exportKey('pkcs8', pair.privateKey));
  const pub = new Uint8Array(await crypto.subtle.exportKey('spki', pair.publicKey));
  return { privatePem: toPem('PRIVATE KEY', priv), publicPem: toPem('PUBLIC KEY', pub) };
}

export function toPem(label: string, der: Uint8Array): string {
  const b64 = toBase64(der).replace(/.{1,64}/g, '$&\n');
  return `-----BEGIN ${label}-----\n${b64}-----END ${label}-----\n`;
}

// ---------- Hash e HMAC ----------

export type HashAlg = 'SHA-256' | 'SHA-384' | 'SHA-512';
export const HASH_ALGS: HashAlg[] = ['SHA-256', 'SHA-384', 'SHA-512'];

export async function digest(alg: HashAlg, data: Uint8Array): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest(alg, data as BufferSource));
}

export async function hmac(alg: HashAlg, key: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
  if (!key.length) throw new KeyError('empty');
  const k = await crypto.subtle.importKey('raw', key as BufferSource, { name: 'HMAC', hash: alg }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, data as BufferSource));
}

/** Verificação de HMAC com crypto.subtle.verify (comparação feita pelo navegador) */
export async function hmacVerify(alg: HashAlg, key: Uint8Array, data: Uint8Array, mac: Uint8Array): Promise<boolean> {
  if (!key.length) throw new KeyError('empty');
  const k = await crypto.subtle.importKey('raw', key as BufferSource, { name: 'HMAC', hash: alg }, false, ['verify']);
  return crypto.subtle.verify('HMAC', k, mac as BufferSource, data as BufferSource);
}
