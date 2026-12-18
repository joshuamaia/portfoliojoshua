import { base64url, fromBase64url, fromUtf8, utf8 } from './crypto.core';

export type JwtAlg = 'HS256' | 'ES256';
export type Json = Record<string, unknown>;

export interface JwtKeys {
  alg: JwtAlg;
  sign: CryptoKey;
  verify: CryptoKey;
}

export interface DecodedJwt {
  header: Json;
  payload: Json;
  signature: string;
}

export const MAX_TOKEN = 4096;
export const ISSUER = 'https://auth.exemplo.test';
export const AUDIENCE = 'lab-api';

const params = (alg: JwtAlg) => (alg === 'HS256' ? 'HMAC' : { name: 'ECDSA', hash: 'SHA-256' });

export async function jwtKeys(alg: JwtAlg): Promise<JwtKeys> {
  if (alg === 'HS256') {
    const key = await crypto.subtle.generateKey({ name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
    return { alg, sign: key, verify: key };
  }
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
  return { alg, sign: pair.privateKey, verify: pair.publicKey };
}

const part = (value: Json) => base64url(utf8(JSON.stringify(value)));

// #region snippet:jwt
/** Assina header.payload. O conteúdo continua legível: assinar não é cifrar */
export async function signJwt(keys: JwtKeys, payload: Json): Promise<string> {
  const input = `${part({ alg: keys.alg, typ: 'JWT' })}.${part(payload)}`;
  return `${input}.${base64url(await crypto.subtle.sign(params(keys.alg), keys.sign, utf8(input)))}`;
}

/** Decodificar só lê o conteúdo; não prova que ele é verdadeiro */
export function decodeJwt(token: string): DecodedJwt {
  const parts = token.split('.');
  if (token.length > MAX_TOKEN || parts.length !== 3) throw new Error('format');
  const json = (p: string): Json => {
    const value: unknown = JSON.parse(fromUtf8(fromBase64url(p)));
    if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error('format');
    return value as Json;
  };
  return { header: json(parts[0]), payload: json(parts[1]), signature: parts[2] };
}

export const CHECKS = ['format', 'algorithm', 'signature', 'expiration', 'notBefore', 'issuer', 'audience'] as const;
export type CheckId = (typeof CHECKS)[number];

/** Validar: o algoritmo vem da configuração do servidor, nunca do próprio token */
export async function validateJwt(token: string, keys: JwtKeys, nowSeconds: number): Promise<Record<CheckId, boolean>> {
  const result = Object.fromEntries(CHECKS.map((c) => [c, false])) as Record<CheckId, boolean>;
  let decoded: DecodedJwt;
  try {
    decoded = decodeJwt(token);
    result.format = true;
  } catch {
    return result;
  }
  const { header, payload, signature } = decoded;
  result.algorithm = header['alg'] === keys.alg;
  if (result.algorithm) {
    const input = token.slice(0, token.lastIndexOf('.'));
    try {
      result.signature = await crypto.subtle.verify(params(keys.alg), keys.verify, fromBase64url(signature), utf8(input));
    } catch {
      result.signature = false;
    }
  }
  result.expiration = typeof payload['exp'] === 'number' && nowSeconds < payload['exp'];
  result.notBefore = typeof payload['iat'] === 'number' && payload['iat'] <= nowSeconds;
  result.issuer = payload['iss'] === ISSUER;
  result.audience = payload['aud'] === AUDIENCE;
  return result;
}
// #endregion

/** Troca o conteúdo mantendo a assinatura antiga (o que um atacante sem a chave consegue fazer) */
export function tamper(token: string, header: Json, payload: Json): string {
  const signature = header['alg'] === 'none' ? '' : token.slice(token.lastIndexOf('.') + 1);
  return `${part(header)}.${part(payload)}.${signature}`;
}

export function parseClaims(text: string): Json | null {
  if (text.length > 2000) return null;
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Json) : null;
  } catch {
    return null;
  }
}
