import { clearStoredPreferences, useLang } from '../../../testing/test-icons';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CorsPolicy, CorsRequest, evaluateCors, parseOrigin } from './cors';
import { base64url, challengeOf, cipherKeys, createVerifier, decrypt, diffBits, digest, encrypt, flipBit, fromBase64url, hex, isVerifier, pbkdf2, randomBytes, sign, signatureKeys, utf8, verify } from './crypto.core';
import { AUDIENCE, ISSUER, decodeJwt, jwtKeys, parseClaims, signJwt, tamper, validateJwt } from './jwt';
import { AuthorizationServer, CLIENT, runFlow } from './oauth';
import { CLASSES, crackSeconds, maxEntropy, randomPassword } from './password';
import { DEFAULT_MATRIX, PERMISSIONS, ROLES, attempt, can, setPermission } from './rbac';
import { SecurityLabComponent } from './security-lab.component';
import { SNIPPETS } from './security-lab.snippets';
import { MODULES, MODULE_CODE } from './security.content';
import { analyze, cspAllows, escapeHtml } from './xss';

describe('Security Lab: criptografia', () => {
  beforeEach(() => clearStoredPreferences());

  it('hash confere com vetores conhecidos e muda cerca de metade dos bits com uma letra', async () => {
    expect(hex(await digest('SHA-256', 'abc'))).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect((await digest('SHA-512', 'abc')).length).toBe(64);
    const d = diffBits(await digest('SHA-256', 'a'), await digest('SHA-256', 'b'));
    expect(d.changed.length).toBe(256);
    expect(d.count).toBeGreaterThan(80);
    expect(d.count).toBeLessThan(176);
  });

  it('base64url é reversível e recusa caracteres inválidos', () => {
    const bytes = new Uint8Array([251, 255, 0, 1]);
    expect(fromBase64url(base64url(bytes))).toEqual(bytes);
    expect(base64url(bytes)).not.toMatch(/[+/=]/);
    expect(() => fromBase64url('a b')).toThrow();
  });

  for (const name of ['AES-GCM', 'RSA-OAEP'] as const) {
    it(`${name}: cifra, decifra, falha com outra chave ou dado alterado e nunca repete o resultado`, async () => {
      const keys = await cipherKeys(name);
      const sealed = await encrypt(keys, 'mensagem fictícia');
      expect(await decrypt(keys, sealed)).toBe('mensagem fictícia');
      expect(hex((await encrypt(keys, 'mensagem fictícia')).data)).not.toBe(hex(sealed.data));
      await expectAsync(decrypt(await cipherKeys(name), sealed)).toBeRejected();
      await expectAsync(decrypt(keys, { ...sealed, data: flipBit(sealed.data) })).toBeRejected();
    });
  }

  for (const name of ['ECDSA', 'RSA-PSS'] as const) {
    it(`${name}: a assinatura vale só para o texto e a chave originais`, async () => {
      const keys = await signatureKeys(name);
      const s = await sign(name, keys.privateKey, 'valor 10');
      expect(await verify(name, keys.publicKey, s, 'valor 10')).toBeTrue();
      expect(await verify(name, keys.publicKey, s, 'valor 100')).toBeFalse();
      expect(await verify(name, (await signatureKeys(name)).publicKey, s, 'valor 10')).toBeFalse();
      expect(keys.privateKey.extractable).toBeFalse();
    });
  }

  it('PKCE segue o exemplo da RFC 7636; PBKDF2 depende do salt e das iterações', async () => {
    expect(await challengeOf('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk')).toBe('E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
    expect(isVerifier(createVerifier())).toBeTrue();
    expect(isVerifier('curto')).toBeFalse();
    const salt = utf8('salt');
    expect(hex(await pbkdf2('password', salt, 1))).toBe('120fb6cffcf8b32c43e7225256c4f837a86548c92ccc35480805987cb70be17b');
    expect(hex(await pbkdf2('password', salt, 2))).not.toBe(hex(await pbkdf2('password', salt, 1)));
    expect(hex(await pbkdf2('password', randomBytes(16), 1))).not.toBe(hex(await pbkdf2('password', salt, 1)));
  });
});

describe('Security Lab: JWT', () => {
  beforeEach(() => clearStoredPreferences());
  const claims = { iss: ISSUER, aud: AUDIENCE, sub: 'ana.demo', role: 'user', iat: 1000, exp: 1900 };

  for (const alg of ['HS256', 'ES256'] as const) {
    it(`${alg}: aceita o original e recusa expirado, adulterado, "none" e outra chave`, async () => {
      const keys = await jwtKeys(alg);
      const token = await signJwt(keys, claims);
      expect(decodeJwt(token).payload).toEqual(claims);
      expect(Object.values(await validateJwt(token, keys, 1500)).every(Boolean)).toBeTrue();
      expect((await validateJwt(token, keys, 1900)).expiration).toBeFalse();
      expect((await validateJwt(token, keys, 500)).notBefore).toBeFalse();
      const forged = await validateJwt(tamper(token, decodeJwt(token).header, { ...claims, role: 'admin' }), keys, 1500);
      expect(forged.signature).toBeFalse();
      expect(forged.expiration).toBeTrue();
      const none = await validateJwt(tamper(token, { alg: 'none' }, claims), keys, 1500);
      expect([none.algorithm, none.signature]).toEqual([false, false]);
      expect((await validateJwt(token, await jwtKeys(alg), 1500)).signature).toBeFalse();
    });
  }

  it('entradas inválidas não quebram a validação', async () => {
    const keys = await jwtKeys('HS256');
    for (const bad of ['', 'a.b', 'x.y.z', `${'a'.repeat(5000)}.b.c`]) expect((await validateJwt(bad, keys, 1)).format).withContext(bad.slice(0, 10)).toBeFalse();
    expect(parseClaims('[1]')).toBeNull();
    expect(parseClaims('{')).toBeNull();
    expect(parseClaims('{"a":1}')).toEqual({ a: 1 });
  });
});

describe('Security Lab: regras', () => {
  beforeEach(() => clearStoredPreferences());

  it('RBAC: matriz, alteração sem mutar o padrão e falha quando só a tela verifica', () => {
    expect(PERMISSIONS.every((p) => can(DEFAULT_MATRIX, 'admin', p))).toBeTrue();
    expect(ROLES.length).toBe(4);
    const m = setPermission(DEFAULT_MATRIX, 'user', 'audit.view', true);
    expect(can(m, 'user', 'audit.view')).toBeTrue();
    expect(can(DEFAULT_MATRIX, 'user', 'audit.view')).toBeFalse();
    expect(can(setPermission(m, 'user', 'audit.view', false), 'user', 'audit.view')).toBeFalse();
    expect(attempt(DEFAULT_MATRIX, 'user', 'user.manage', true)).toEqual({ visible: false, status: 403, breach: false });
    expect(attempt(DEFAULT_MATRIX, 'user', 'user.manage', false)).toEqual({ visible: false, status: 200, breach: true });
  });

  it('CORS: preflight, origem, curinga com credenciais, método e cabeçalho', () => {
    const req: CorsRequest = { pageOrigin: 'https://a.test', apiOrigin: 'https://api.test', method: 'GET', contentType: 'text/plain', customHeader: false, credentials: false };
    const policy: CorsPolicy = { origins: ['https://a.test'], methods: ['GET'], headers: [], credentials: false };
    expect(evaluateCors(req, policy)).toEqual(jasmine.objectContaining({ preflight: false, allowed: true }));
    expect(evaluateCors({ ...req, pageOrigin: 'https://api.test' }, policy).reason).toBe('same-origin');
    const other = evaluateCors({ ...req, pageOrigin: 'https://b.test' }, policy);
    expect([other.allowed, other.reason, other.reachedServer]).toEqual([false, 'origin', true]);
    expect(evaluateCors({ ...req, credentials: true }, { ...policy, origins: ['*'], credentials: true }).reason).toBe('wildcard-credentials');
    expect(evaluateCors({ ...req, credentials: true }, policy).reason).toBe('credentials');
    const put = evaluateCors({ ...req, method: 'PUT' }, policy);
    expect([put.preflight, put.reason, put.reachedServer]).toEqual([true, 'method', false]);
    const json = evaluateCors({ ...req, method: 'POST', contentType: 'application/json' }, policy);
    expect([json.preflight, json.reason, json.missing]).toEqual([true, 'header', 'content-type']);
    expect(parseOrigin('https://a.test/x')).toBeNull();
    expect(parseOrigin('javascript:alert(1)')).toBeNull();
    expect(parseOrigin('https://a.test')).toBe('https://a.test');
  });

  it('OAuth: código de uso único, com validade, retorno cadastrado e refresh rotativo', async () => {
    let now = 0;
    const server = new AuthorizationServer(() => now);
    const verifier = createVerifier();
    const ask = async (challenge: string | null = null) => server.authorize({ clientId: CLIENT.id, redirectUri: CLIENT.redirectUri, state: 's', scope: 'x', challenge });
    expect(() => server.authorize({ clientId: CLIENT.id, redirectUri: 'https://outro.test', state: 's', scope: 'x', challenge: null })).toThrow();
    const code = await ask(await challengeOf(verifier));
    expect(await server.token(code, CLIENT.redirectUri, null)).toBe('invalid_grant');
    const tokens = await server.token(code, CLIENT.redirectUri, verifier);
    if (typeof tokens === 'string') return fail(tokens);
    expect(server.accepts(tokens.accessToken)).toBeTrue();
    expect(await server.token(code, CLIENT.redirectUri, verifier)).toBe('invalid_grant');
    expect(typeof server.refresh(tokens.refreshToken)).toBe('object');
    expect(server.refresh(tokens.refreshToken)).toBe('invalid_grant');
    const late = await ask();
    now = 301;
    expect(await server.token(late, CLIENT.redirectUri, null)).toBe('invalid_grant');
    expect(server.accepts(tokens.accessToken)).toBeFalse();
  });

  it('o atacante só obtém tokens quando o fluxo não usa PKCE', async () => {
    const won = async (pkce: boolean) => (await runFlow({ pkce, attack: true }, createVerifier())).some((m) => m.step === 'issued' && m.to === 'attacker');
    expect(await won(false)).toBeTrue();
    expect(await won(true)).toBeFalse();
  });

  it('XSS: encontra ameaças sem executar, escapa e aplica a CSP', () => {
    expect(analyze('<script>x()</script>').map((t) => t.kind)).toEqual(['inline-script']);
    expect(analyze('<img src=x onerror="(window).pwned=1">').map((t) => t.kind)).toEqual(['handler']);
    expect('pwned' in window).toBeFalse();
    expect(analyze('<a href=" java\nscript:x()">a</a>').map((t) => t.kind)).toEqual(['javascript-url']);
    expect(analyze('<b>ok</b>')).toEqual([]);
    expect(escapeHtml('<a href="x">&\'')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
    const inline = { kind: 'inline-script' as const, detail: '' };
    const external = { kind: 'external-script' as const, detail: '' };
    expect([cspAllows('none', inline), cspAllows('strict', inline), cspAllows('inline', inline), cspAllows('open', external), cspAllows('strict', external)]).toEqual([true, false, true, true, false]);
  });

  it('senhas: sorteio respeita tamanho e classes; entropia e tempo são proporcionais', () => {
    const p = randomPassword(24, ['digits'], randomBytes);
    expect(p).toMatch(/^\d{24}$/);
    expect(maxEntropy('1234')).toBeCloseTo(4 * Math.log2(10), 5);
    expect(maxEntropy('')).toBe(0);
    expect(crackSeconds(11, 1024)).toBe(1);
    expect(Object.values(CLASSES).join('').length).toBe(74);
  });
});

describe('SecurityLabComponent', () => {
  let fixture: ComponentFixture<SecurityLabComponent>;
  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    clearStoredPreferences();
    localStorage.removeItem('engPlayground:v1:security:module');
    await TestBed.configureTestingModule({ imports: [SecurityLabComponent], providers: [provideRouter([])] }).compileComponents();
    fixture = TestBed.createComponent(SecurityLabComponent);
    fixture.detectChanges();
  });

  it('os dez módulos abrem, com código, nos dois idiomas, e nada sensível é gravado', async () => {
    for (const m of MODULES) {
      fixture.componentInstance.open(m);
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(el().querySelector('.sl-module .lab-panel')).withContext(m).not.toBeNull();
      for (const c of MODULE_CODE[m]) expect(SNIPPETS[c.id]).withContext(c.id).toBeDefined();
    }
    useLang('en');
    fixture.detectChanges();
    expect(el().textContent).toContain('Password security');
    const keys = Object.keys(localStorage).filter((k) => k.startsWith('engPlayground:v1:security'));
    expect(keys).toEqual(['engPlayground:v1:security:module']);
  });

  it('sem Web Crypto, avisa e mantém os módulos que não dependem dela', () => {
    const c = fixture.componentInstance;
    c.available.set(false);
    c.open('jwt');
    fixture.detectChanges();
    expect(el().querySelector('[role=alert]')).not.toBeNull();
    c.open('rbac');
    fixture.detectChanges();
    expect(el().querySelector('app-sec-rbac')).not.toBeNull();
  });

  it('a assinatura denuncia a alteração do documento', async () => {
    const s = fixture.componentInstance.signature;
    await s.generate('ECDSA');
    await s.sign();
    await s.check();
    expect(s.valid()).toBeTrue();
    s.edit(s.text() + '0');
    expect(s.valid()).toBeNull();
    await s.check();
    expect(s.valid()).toBeFalse();
  });
});
