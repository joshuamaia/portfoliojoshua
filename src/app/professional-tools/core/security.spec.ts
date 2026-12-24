import { fromBase64, fromBase64Url, fromHex, fromUtf8, parseDigest, toBase64, toBase64Url, toHex, urlDecode, urlEncode, utf8 } from './encoding';
import { JWT_ALGS, checkClaims, decodeJwt, digest, generateTestKeyPair, hmac, hmacVerify, signJwt, verifyJwt } from './jwt';
import { cryptoRng, seededRng } from './random';
import { analyzeHeaders, generatePassword, parseCsp, passwordEntropy, passwordSets } from './security-headers';

/** RFC 7515, Apêndice A.1 (HS256) */
const RFC_TOKEN =
  'eyJ0eXAiOiJKV1QiLA0KICJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJqb2UiLA0KICJleHAiOjEzMDA4MTkzODAsDQogImh0dHA6Ly9leGFtcGxlLmNvbS9pc19yb290Ijp0cnVlfQ.dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
const RFC_KEY = 'AyM1SysPpbyDfgZld3umj1qzKObwVMkoqQ-EstJQLr_T-1qS0gZH75aKtMN3Yj0iPS4hcgUuTwjAzZr1Z9CAow';

const decoded = (t: string) => {
  const r = decodeJwt(t);
  if (!r.ok) throw new Error(JSON.stringify(r.error));
  return r.jwt;
};

describe('Codificações', () => {
  it('Base64, Base64URL e hexadecimal: vetores da RFC 4648 e ida e volta', () => {
    const vectors: [string, string][] = [['', ''], ['f', 'Zg=='], ['fo', 'Zm8='], ['foo', 'Zm9v'], ['foob', 'Zm9vYg=='], ['fooba', 'Zm9vYmE='], ['foobar', 'Zm9vYmFy']];
    for (const [plain, b64] of vectors) {
      expect(toBase64(utf8(plain))).toBe(b64);
      expect(fromUtf8(fromBase64(b64))).toBe(plain);
    }
    const bytes = Uint8Array.from({ length: 256 }, (_, i) => i);
    expect(fromBase64Url(toBase64Url(bytes))).toEqual(bytes);
    expect(toBase64Url(new Uint8Array([0xfb, 0xff]))).toBe('-_8');
    expect(toHex(fromHex('0x00 ff:7A'))).toBe('00ff7a');
    expect(() => fromBase64('Zm9v!')).toThrow();
    expect(() => fromBase64('Zg')).not.toThrow(); // padding opcional
    expect(() => fromBase64Url('Zg==', true)).toThrow(); // JWS não usa padding
    expect(() => fromBase64('Zh==')).toThrow(); // bits finais não canônicos
    expect(() => fromHex('abc')).toThrow();
    expect(() => fromUtf8(new Uint8Array([0xc3]))).toThrow();
  });

  it('URL encoding e leitura de hashes em hex ou Base64', () => {
    expect(urlEncode('a b&c=ç/?')).toBe('a%20b%26c%3D%C3%A7%2F%3F');
    expect(urlEncode('a b', 'form')).toBe('a+b');
    expect(urlDecode('a+b%20c', 'form')).toBe('a b c');
    expect(() => urlDecode('100%')).toThrow();
    expect(toHex(parseDigest('BA7816BF')!)).toBe('ba7816bf');
    expect(toHex(parseDigest('unsW')!)).toBe('ba7b16');
    expect(parseDigest('não é hash')).toBeNull();
  });
});

describe('JWT', () => {
  it('decodifica o exemplo da RFC 7515 sem alterar o signing input', () => {
    const j = decoded('Bearer ' + RFC_TOKEN);
    expect(j.alg).toBe('HS256');
    expect(j.payload).toEqual({ iss: 'joe', exp: 1300819380, 'http://example.com/is_root': true });
    expect(j.signingInput).toBe(RFC_TOKEN.split('.').slice(0, 2).join('.'));
    expect(j.signature.length).toBe(32);
  });

  it('identifica tokens malformados', () => {
    expect(decodeJwt('').ok).toBeFalse();
    const err = (t: string) => {
      const r = decodeJwt(t);
      return r.ok ? null : r.error;
    };
    expect(err('a.b')).toEqual({ code: 'parts', found: 2 });
    expect(err('a.b.c.d.e')).toEqual({ code: 'jwe' });
    expect(err('@@.e30.')).toEqual({ code: 'base64', part: 'header' });
    expect(err(`${toBase64Url(utf8('{"alg":'))}.e30.`)?.code).toBe('json');
    expect(err(`${toBase64Url(utf8('[1]'))}.e30.`)).toEqual({ code: 'not-object', part: 'header' });
    expect(err(`${toBase64Url(utf8('{"typ":"JWT"}'))}.e30.`)).toEqual({ code: 'no-alg' });
    expect(err(`${toBase64Url(utf8('{"alg":"HS256"}'))}.e30.a==`)).toEqual({ code: 'base64', part: 'signature' });
  });

  it('verifica o HS256 da RFC 7515 e rejeita assinatura adulterada', async () => {
    const j = decoded(RFC_TOKEN);
    expect(await verifyJwt(j, ['HS256'], RFC_KEY, 'base64url')).toEqual({ status: 'valid' });
    expect(await verifyJwt(j, ['HS256'], RFC_KEY.replace('A', 'B'), 'base64url')).toEqual({ status: 'invalid' });
    const [h, , sig] = RFC_TOKEN.split('.');
    const tampered = decoded(`${h}.${toBase64Url(utf8('{"iss":"joe","exp":1300819380,"http://example.com/is_root":false}'))}.${sig}`);
    expect((await verifyJwt(tampered, ['HS256'], RFC_KEY, 'base64url')).status).toBe('invalid');
  });

  it('nunca aceita alg=none, respeita a lista permitida e impede confusão de algoritmo', async () => {
    const none = decoded(`${toBase64Url(utf8('{"alg":"none"}'))}.${toBase64Url(utf8('{"sub":"x"}'))}.`);
    expect(await verifyJwt(none, JWT_ALGS, 'qualquer')).toEqual({ status: 'rejected', reason: 'alg-none' });
    const noneUpper = decoded(`${toBase64Url(utf8('{"alg":"NONE"}'))}.e30.`);
    expect((await verifyJwt(noneUpper, JWT_ALGS, 'x')).status).toBe('rejected');
    const j = decoded(RFC_TOKEN);
    expect(await verifyJwt(j, ['RS256'], RFC_KEY, 'base64url')).toEqual({ status: 'rejected', reason: 'alg-not-allowed' });
    const odd = decoded(`${toBase64Url(utf8('{"alg":"HS1"}'))}.e30.`);
    expect(await verifyJwt(odd, JWT_ALGS, 'x')).toEqual({ status: 'rejected', reason: 'alg-unsupported' });
    // chave pública usada como segredo HMAC
    const { publicPem } = await generateTestKeyPair('ES256');
    expect(await verifyJwt(j, ['HS256'], publicPem)).toEqual({ status: 'key-error', code: 'key-type' });
    // segredo curto recusado quando a política exige o mínimo da RFC 7518 §3.2
    const weak = decoded(await signJwt({ typ: 'JWT' }, { a: 1 }, 'HS256', 'curto'));
    expect(await verifyJwt(weak, ['HS256'], 'curto', 'utf8', false)).toEqual({ status: 'rejected', reason: 'weak-secret' });
    expect(await verifyJwt(weak, ['HS256'], 'curto')).toEqual({ status: 'valid' });
  });

  for (const alg of ['RS256', 'PS256', 'ES256', 'ES384'] as const) {
    it(`assina e verifica ${alg} com par de chaves gerado no navegador`, async () => {
      const { privatePem, publicPem } = await generateTestKeyPair(alg);
      expect(privatePem).toContain('-----BEGIN PRIVATE KEY-----');
      const token = await signJwt({ typ: 'JWT' }, { sub: 'teste', n: 1 }, alg, privatePem);
      const j = decoded(token);
      expect(j.alg).toBe(alg);
      expect(await verifyJwt(j, [alg], publicPem)).toEqual({ status: 'valid' });
      const other = await generateTestKeyPair(alg);
      expect(await verifyJwt(j, [alg], other.publicPem)).toEqual({ status: 'invalid' });
      // chave privada no lugar da pública é recusada (PEM)
      expect((await verifyJwt(j, [alg], privatePem)).status).toBe('key-error');
    });
  }

  it('aceita JWK público e confere o tamanho da assinatura ECDSA', async () => {
    const pair = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])) as CryptoKeyPair;
    const jwk = await crypto.subtle.exportKey('jwk', pair.publicKey);
    const priv = await crypto.subtle.exportKey('jwk', pair.privateKey);
    const token = await signJwt({}, { a: 1 }, 'ES256', JSON.stringify(priv));
    expect(await verifyJwt(decoded(token), ['ES256'], JSON.stringify(jwk))).toEqual({ status: 'valid' });
    // JWK privado também serve para verificar (só a parte pública é importada)
    expect(await verifyJwt(decoded(token), ['ES256'], JSON.stringify(priv))).toEqual({ status: 'valid' });
    const short = decoded(token.slice(0, token.lastIndexOf('.') + 1) + toBase64Url(new Uint8Array(70)));
    expect(await verifyJwt(short, ['ES256'], JSON.stringify(jwk))).toEqual({ status: 'rejected', reason: 'signature-length' });
    expect(await verifyJwt(decoded(token), ['ES256'], '{"kty":"RSA"}')).toEqual({ status: 'key-error', code: 'key-type' });
  });

  it('inspeciona claims: expiração, not-before, emissão, issuer e audience com tolerância', () => {
    const now = Date.UTC(2026, 0, 1) ;
    const s = now / 1000;
    const st = (p: Record<string, unknown>, c = {}) => Object.fromEntries(checkClaims(p, { now, leeway: 0, ...c }).map((x) => [x.claim, x.status]));
    expect(st({ exp: s - 1 })).toEqual({ exp: 'expired' });
    expect(st({ exp: s - 1 }, { leeway: 5 })).toEqual({ exp: 'ok' });
    expect(st({ exp: s })).toEqual({ exp: 'expired' });
    expect(st({ nbf: s + 60, exp: s + 3600 })).toEqual({ exp: 'ok', nbf: 'not-yet' });
    expect(st({ iat: s + 600 })).toEqual({ exp: 'missing', iat: 'future-iat' });
    expect(st({ exp: '123' })).toEqual({ exp: 'invalid' });
    expect(st({ exp: s + 1, iss: 'a', aud: ['x', 'y'] }, { issuer: 'b', audience: 'y' })).toEqual({ exp: 'ok', iss: 'mismatch', aud: 'ok' });
    expect(st({ exp: s + 1, aud: 3 }, { audience: 'y' })).toEqual({ exp: 'ok', aud: 'invalid' });
    expect(st({ exp: s + 1 }, { issuer: 'b' })).toEqual({ exp: 'ok', iss: 'missing' });
    const exp = checkClaims({ exp: s + 90 }, { now, leeway: 0 })[0];
    expect(exp.date?.toISOString()).toBe('2026-01-01T00:01:30.000Z');
    expect(exp.delta).toBe(90);
  });
});

describe('Hash, HMAC e gerador', () => {
  it('SHA-2 confere com os vetores do FIPS 180-4 ("abc")', async () => {
    expect(toHex(await digest('SHA-256', utf8('abc')))).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(toHex(await digest('SHA-384', utf8('abc')))).toBe('cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7');
    expect(toHex(await digest('SHA-512', utf8('abc')))).toBe(
      'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f',
    );
  });

  it('HMAC confere com a RFC 4231 (caso 2) e verifica', async () => {
    const mac = await hmac('SHA-256', utf8('Jefe'), utf8('what do ya want for nothing?'));
    expect(toHex(mac)).toBe('5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843');
    expect(await hmacVerify('SHA-256', utf8('Jefe'), utf8('what do ya want for nothing?'), mac)).toBeTrue();
    expect(await hmacVerify('SHA-256', utf8('jefe'), utf8('what do ya want for nothing?'), mac)).toBeFalse();
    await expectAsync(hmac('SHA-256', new Uint8Array(), utf8('x'))).toBeRejected();
  });

  it('senhas usam só os conjuntos escolhidos, incluem cada um e calculam a entropia', () => {
    const o = { length: 16, lower: true, upper: true, digits: true, symbols: false, noAmbiguous: true, eachSet: true };
    const rng = seededRng('senhas');
    for (let i = 0; i < 300; i++) {
      const p = generatePassword(o, rng);
      expect(p.length).toBe(16);
      expect(/^[a-zA-Z0-9]+$/.test(p)).toBeTrue();
      expect(/[0Oo1lI]/.test(p)).toBeFalse();
      expect(/[a-z]/.test(p) && /[A-Z]/.test(p) && /[0-9]/.test(p)).toBeTrue();
    }
    // 26+26+10 menos o, l, O, I, 0, 1
    expect(passwordSets(o).join('').length).toBe(56);
    expect(passwordEntropy(o)).toBeCloseTo(16 * Math.log2(56), 6);
    expect(generatePassword({ ...o, lower: false, upper: false, digits: false }, cryptoRng())).toBe('');
    // distribuição aproximadamente uniforme com a fonte criptográfica
    const counts = new Map<string, number>();
    const big = generatePassword({ ...o, length: 57_000, eachSet: false }, cryptoRng());
    for (const ch of big) counts.set(ch, (counts.get(ch) ?? 0) + 1);
    expect(counts.size).toBe(56);
    for (const n of counts.values()) expect(n).toBeGreaterThan(800);
  });
});

describe('Analisador de cabeçalhos de segurança', () => {
  const grade = (text: string, h: string) => analyzeHeaders(text).reports.find((r) => r.header === h)!;
  const codes = (text: string, h: string) => grade(text, h).findings.map((f) => f.code);

  it('lê cabeçalhos colados (linha de status, repetidos, continuação)', () => {
    const p = analyzeHeaders('HTTP/2 200\nServer: nginx/1.25.3\nSet-Cookie: a=1; Path=/\nset-cookie: b=2; Secure; HttpOnly; SameSite=Lax\nlinha inválida\nX-Test: a\n  b').parsed;
    expect(p.statusLine).toBe('HTTP/2 200');
    expect(p.map.get('set-cookie')?.length).toBe(2);
    expect(p.map.get('x-test')).toEqual(['a b']);
    expect(p.ignored).toEqual([5]);
    const extra = analyzeHeaders('Server: nginx/1.25.3\nSet-Cookie: a=1; Path=/\nset-cookie: b=2; Secure; HttpOnly; SameSite=Lax').extra;
    expect(extra.map((e) => e.code)).toEqual(['disclosure', 'cookie-flags']);
    expect(extra[1].detail).toBe('a: Secure, HttpOnly, SameSite');
  });

  it('avalia CSP: unsafe-inline sem nonce, unsafe-eval, curingas e diretivas ausentes', () => {
    expect(parseCsp("default-src 'self'; script-src a; script-src b").get('script-src')).toEqual(['a']);
    const weak = "default-src *; script-src 'self' 'unsafe-inline' 'unsafe-eval' http://cdn.example.com";
    expect(codes(`Content-Security-Policy: ${weak}`, 'content-security-policy')).toEqual(['csp-unsafe-inline', 'csp-unsafe-eval', 'csp-http-scheme', 'csp-no-object-src', 'csp-no-base-uri', 'csp-no-frame-ancestors']);
    expect(grade(`Content-Security-Policy: ${weak}`, 'content-security-policy').grade).toBe('bad');
    const strong = "Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-abc' 'unsafe-inline' 'strict-dynamic'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'";
    expect(codes(strong, 'content-security-policy')).toEqual(['ok', 'csp-strict-dynamic']);
    expect(grade(strong, 'content-security-policy').grade).toBe('good');
    expect(codes("Content-Security-Policy-Report-Only: default-src 'self'; object-src 'none'", 'content-security-policy')[0]).toBe('csp-report-only');
    expect(grade('X-Other: 1', 'content-security-policy').grade).toBe('missing');
  });

  it('avalia HSTS, nosniff, Referrer-Policy, Permissions-Policy e X-Frame-Options', () => {
    expect(codes('Strict-Transport-Security: max-age=63072000; includeSubDomains; preload', 'strict-transport-security')).toEqual(['ok']);
    expect(codes('Strict-Transport-Security: max-age=86400; preload', 'strict-transport-security')).toEqual(['hsts-short', 'hsts-no-subdomains', 'hsts-preload-incomplete']);
    expect(codes('Strict-Transport-Security: max-age=0', 'strict-transport-security')).toContain('hsts-zero');
    expect(codes('Strict-Transport-Security: includeSubDomains', 'strict-transport-security')).toEqual(['hsts-invalid']);
    expect(grade('X-Content-Type-Options: nosniff', 'x-content-type-options').grade).toBe('good');
    expect(codes('X-Content-Type-Options: sniff', 'x-content-type-options')).toEqual(['xcto-invalid']);
    expect(codes('Referrer-Policy: unsafe-url', 'referrer-policy')).toEqual(['referrer-unsafe']);
    expect(codes('Referrer-Policy: no-referrer-when-downgrade', 'referrer-policy')).toEqual(['referrer-weak']);
    expect(codes('Referrer-Policy: foo, strict-origin-when-cross-origin', 'referrer-policy')).toEqual(['ok']);
    expect(codes('Permissions-Policy: camera=*, geolocation=(), fullscreen=(self)', 'permissions-policy')).toEqual(['pp-wildcard']);
    expect(codes('Permissions-Policy: camera', 'permissions-policy')).toEqual(['pp-invalid']);
    expect(codes('X-Frame-Options: ALLOW-FROM https://a.example', 'x-frame-options')).toEqual(['xfo-allow-from']);
    expect(codes('X-Frame-Options: sameorigin', 'x-frame-options')).toEqual(['ok']);
    // sem XFO, mas com frame-ancestors na CSP: proteção equivalente
    expect(grade("Content-Security-Policy: frame-ancestors 'self'", 'x-frame-options').grade).toBe('good');
  });
});
