/**
 * Criptografia real do navegador (Web Crypto). Chaves e mensagens são de demonstração:
 * existem só na memória desta página e nunca são gravadas nem enviadas.
 */
export type Bytes = Uint8Array<ArrayBuffer>;

export const cryptoAvailable = (): boolean => typeof crypto !== 'undefined' && !!crypto.subtle;

export const utf8 = (text: string): Bytes => new TextEncoder().encode(text) as Bytes;
export const fromUtf8 = (bytes: ArrayBuffer | Bytes): string => new TextDecoder().decode(bytes);
export const randomBytes = (n: number): Bytes => crypto.getRandomValues(new Uint8Array(n));
export const hex = (bytes: ArrayBuffer | Bytes): string => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');

// #region snippet:base64url
/** Base64url é só uma codificação: qualquer pessoa desfaz, sem chave nenhuma */
export function base64url(bytes: ArrayBuffer | Bytes): string {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64url(text: string): Bytes {
  if (!/^[\w-]*$/.test(text)) throw new Error('base64url');
  return Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
}
// #endregion

export const HASHES = ['SHA-256', 'SHA-384', 'SHA-512'] as const;
export type HashName = (typeof HASHES)[number];

export async function digest(name: HashName, text: string): Promise<Bytes> {
  return new Uint8Array(await crypto.subtle.digest(name, utf8(text)));
}

// #region snippet:avalanche
/** Efeito avalanche: quantos bits mudam entre dois resumos */
export function diffBits(a: Bytes, b: Bytes): { changed: boolean[]; count: number } {
  const changed: boolean[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = (a[i] ?? 0) ^ (b[i] ?? 0);
    for (let bit = 7; bit >= 0; bit--) changed.push(((x >> bit) & 1) === 1);
  }
  return { changed, count: changed.filter(Boolean).length };
}
// #endregion

export type CipherName = 'AES-GCM' | 'RSA-OAEP';

export interface CipherKeys {
  name: CipherName;
  encrypt: CryptoKey;
  decrypt: CryptoKey;
}

export interface Sealed {
  iv: Bytes | null;
  data: Bytes;
}

/** RSA-OAEP de 2048 bits com SHA-256 aceita no máximo 190 bytes por mensagem */
export const RSA_LIMIT = 190;

// #region snippet:cipher
export async function cipherKeys(name: CipherName): Promise<CipherKeys> {
  if (name === 'AES-GCM') {
    // Simétrica: a mesma chave cifra e decifra
    const key = await crypto.subtle.generateKey({ name, length: 256 }, false, ['encrypt', 'decrypt']);
    return { name, encrypt: key, decrypt: key };
  }
  // Assimétrica: a pública cifra, só a privada decifra
  const pair = await crypto.subtle.generateKey({ name, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, false, ['encrypt', 'decrypt']);
  return { name, encrypt: pair.publicKey, decrypt: pair.privateKey };
}

export async function encrypt(keys: CipherKeys, text: string): Promise<Sealed> {
  if (keys.name === 'RSA-OAEP') return { iv: null, data: new Uint8Array(await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, keys.encrypt, utf8(text))) };
  const iv = randomBytes(12); // um IV novo por mensagem: repetir o IV com a mesma chave quebra o AES-GCM
  return { iv, data: new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, keys.encrypt, utf8(text))) };
}

export async function decrypt(keys: CipherKeys, sealed: Sealed): Promise<string> {
  const algorithm = keys.name === 'AES-GCM' ? { name: 'AES-GCM', iv: sealed.iv! } : { name: 'RSA-OAEP' };
  return fromUtf8(await crypto.subtle.decrypt(algorithm, keys.decrypt, sealed.data));
}
// #endregion

/** Altera um bit para simular um dado corrompido ou adulterado em trânsito */
export function flipBit(data: Bytes): Bytes {
  const out = new Uint8Array(data);
  out[0] ^= 1;
  return out;
}

export type SignatureName = 'ECDSA' | 'RSA-PSS';

const signParams = (name: SignatureName) => (name === 'ECDSA' ? { name, hash: 'SHA-256' } : { name, saltLength: 32 });

// #region snippet:signature
export function signatureKeys(name: SignatureName): Promise<CryptoKeyPair> {
  return name === 'ECDSA'
    ? crypto.subtle.generateKey({ name, namedCurve: 'P-256' }, false, ['sign', 'verify'])
    : crypto.subtle.generateKey({ name, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, false, ['sign', 'verify']);
}

/** Só quem tem a chave privada assina */
export async function sign(name: SignatureName, key: CryptoKey, text: string): Promise<Bytes> {
  return new Uint8Array(await crypto.subtle.sign(signParams(name), key, utf8(text)));
}

/** Qualquer um com a chave pública confere autoria e integridade */
export function verify(name: SignatureName, key: CryptoKey, signature: Bytes, text: string): Promise<boolean> {
  return crypto.subtle.verify(signParams(name), key, signature, utf8(text));
}
// #endregion

// #region snippet:pbkdf2
/** Derivação lenta de propósito: cada tentativa de quem ataca custa `iterations` vezes mais */
export async function pbkdf2(password: string, salt: Bytes, iterations: number): Promise<Bytes> {
  const key = await crypto.subtle.importKey('raw', utf8(password), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256));
}
// #endregion

// #region snippet:pkce
/** PKCE (RFC 7636): o cliente guarda o verifier e só publica o resumo dele */
export const createVerifier = (): string => base64url(randomBytes(32));

export async function challengeOf(verifier: string): Promise<string> {
  return base64url(await digest('SHA-256', verifier));
}

export const isVerifier = (v: string): boolean => /^[A-Za-z0-9\-._~]{43,128}$/.test(v);
// #endregion
