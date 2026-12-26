import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { DecodeError, fromBase64, fromBase64Url, fromHex, fromUtf8, parseDigest, toBase64, toBase64Url, toHex, urlDecode, urlEncode, utf8, equalBytes } from '../../core/encoding';
import {
  ClaimCheck,
  HASH_ALGS,
  HashAlg,
  JWT_ALGS,
  JwtAlg,
  KeyError,
  SecretEncoding,
  VerifyOutcome,
  checkClaims,
  decodeJwt,
  decodeSecret,
  digest,
  generateTestKeyPair,
  hmac,
  hmacVerify,
  parsePem,
  signJwt,
  verifyJwt,
} from '../../core/jwt';
import { cryptoRng } from '../../core/random';
import { HeaderFinding, PasswordOptions, analyzeHeaders, generatePassword, passwordEntropy, passwordSets } from '../../core/security-headers';
import { FileDropComponent } from '../../shared/file-drop.component';
import { MB, formatBytes, readBytes } from '../../shared/file-io';
import { ToolNotifier } from '../../shared/tool-notifier.service';
import { ToolPageComponent } from '../../shared/tool-page.component';
import { SelectValueDirective } from '../../shared/select-value.directive';
import { fill, toolPairs } from '../../shared/tool-text';
import { toolsText } from '../../tools-strings';
import { DEMO_SECRET, DOC, HEADERS_BAD, HEADERS_GOOD, HEADER_FINDINGS, HEADER_LABELS, SecTab, T } from './jwt-security.content';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

type EncodingOp = 'b64-enc' | 'b64-dec' | 'b64url-enc' | 'b64url-dec' | 'url-enc' | 'url-dec' | 'hex-enc' | 'hex-dec';
type DigestResult = { alg: HashAlg; bytes: Uint8Array; hex: string; b64: string };

const HASH_FILE_LIMIT = 200 * MB;
const SECRET_ENCODINGS: SecretEncoding[] = ['utf8', 'base64url', 'base64', 'hex'];

@Component({
  selector: 'app-jwt-security',
  imports: [NumberValueDirective, SelectValueDirective, ToolPageComponent, FileDropComponent],
  templateUrl: './jwt-security.component.html',
  styleUrl: './jwt-security.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JwtSecurityComponent {
  readonly i18n = inject(I18nService);
  private readonly notifier = inject(ToolNotifier);
  readonly t = toolPairs(T);
  readonly c = toolsText();
  readonly doc = DOC;
  readonly tabs: SecTab[] = ['jwt', 'hash', 'hmac', 'encoding', 'generator', 'headers'];
  readonly algs = JWT_ALGS;
  readonly hashAlgs = HASH_ALGS;
  readonly secretEncodings = SECRET_ENCODINGS;
  readonly encodingOps: EncodingOp[] = ['b64-enc', 'b64-dec', 'b64url-enc', 'b64url-dec', 'url-enc', 'url-dec', 'hex-enc', 'hex-dec'];
  readonly headerLabels = HEADER_LABELS;
  readonly hashLimit = HASH_FILE_LIMIT;
  readonly cryptoOk = typeof crypto !== 'undefined' && !!crypto.subtle;

  readonly tab = signal<SecTab>('jwt');
  readonly now = signal(Date.now());

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      // relógio para "expira em…" (só a página; nada é registrado)
      const timer = setInterval(() => this.now.set(Date.now()), 1000);
      destroy.onDestroy(() => clearInterval(timer));
      void this.example('valid', true);
    });
  }

  selectTab(t: SecTab): void {
    this.tab.set(t);
  }

  onTabKey(e: KeyboardEvent): void {
    const i = this.tabs.indexOf(this.tab());
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? this.tabs.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const t = this.tabs[(next + this.tabs.length) % this.tabs.length];
    this.tab.set(t);
    (document.getElementById('js-tab-' + t) as HTMLElement | null)?.focus();
  }

  // ================= JWT =================
  readonly token = signal('');
  readonly issuer = signal('');
  readonly audience = signal('');
  readonly leeway = signal(0);
  readonly allowed = signal<Set<JwtAlg>>(new Set(['HS256', 'RS256', 'ES256']));
  readonly key = signal('');
  readonly secretEnc = signal<SecretEncoding>('utf8');
  readonly requireStrong = signal(false);
  readonly verifying = signal(false);
  /** resultado vinculado ao token e à chave usados (muda de token → volta a "não verificada") */
  private readonly verified = signal<{ token: string; key: string; outcome: VerifyOutcome } | null>(null);

  readonly decoded = computed(() => decodeJwt(this.token()));
  readonly jwt = computed(() => {
    const d = this.decoded();
    return d.ok ? d.jwt : null;
  });
  readonly decodeError = computed(() => {
    const d = this.decoded();
    if (d.ok) return null;
    const e = d.error;
    const text = this.i18n.t(T.decodeErrors[e.code]);
    const part = 'part' in e ? this.i18n.t(e.part === 'header' ? T.header : e.part === 'payload' ? T.payload : T.signature) : '';
    return fill(text, { part, found: 'found' in e ? e.found : 0, message: 'message' in e ? e.message : '' });
  });

  readonly claims = computed<ClaimCheck[]>(() => {
    const j = this.jwt();
    return j ? checkClaims(j.payload, { now: this.now(), leeway: Math.max(0, this.leeway()), issuer: this.issuer().trim() || undefined, audience: this.audience().trim() || undefined }) : [];
  });

  readonly verifyOutcome = computed(() => {
    const v = this.verified();
    return v && v.token === this.token() && v.key === this.key() ? v.outcome : null;
  });

  /** Estados exibidos (distintos: decodificado ≠ verificado) */
  readonly states = computed(() => {
    const j = this.jwt();
    if (!j) return [];
    const s: { id: keyof typeof T.states; kind: 'ok' | 'bad' | 'warn' | 'neutral' }[] = [{ id: 'decoded', kind: 'neutral' }];
    const v = this.verifyOutcome();
    if (!v) s.push({ id: 'unverified', kind: 'warn' });
    else if (v.status === 'valid') s.push({ id: 'valid', kind: 'ok' });
    else s.push({ id: 'invalid', kind: 'bad' });
    const cl = this.claims();
    if (cl.some((c) => c.claim === 'exp' && c.status === 'expired')) s.push({ id: 'expired', kind: 'bad' });
    if (cl.some((c) => ['mismatch', 'not-yet', 'invalid', 'future-iat'].includes(c.status) || (c.status === 'missing' && c.claim !== 'exp'))) s.push({ id: 'claims', kind: 'bad' });
    return s;
  });

  readonly verifyMessage = computed(() => {
    const v = this.verifyOutcome();
    if (!v) return null;
    const t = this.t();
    if (v.status === 'valid') return { kind: 'ok', text: t.states.valid };
    if (v.status === 'invalid') return { kind: 'bad', text: t.states.invalid };
    if (v.status === 'rejected') return { kind: 'bad', text: t.rejected[v.reason] };
    return { kind: 'bad', text: t.keyErrors[v.code] };
  });

  setToken(v: string): void {
    // o relógio da página avança a cada 1 s; um token recém-emitido não pode parecer "do futuro"
    this.now.set(Date.now());
    this.token.set(v);
  }

  toggleAlg(a: JwtAlg, on: boolean): void {
    const next = new Set(this.allowed());
    if (on) next.add(a);
    else next.delete(a);
    this.allowed.set(next);
    this.verified.set(null);
  }

  async verify(): Promise<void> {
    const j = this.jwt();
    if (!j || !this.cryptoOk) return;
    this.verifying.set(true);
    try {
      const token = this.token();
      const key = this.key();
      const outcome = await verifyJwt(j, [...this.allowed()], key, this.secretEnc(), !this.requireStrong());
      this.verified.set({ token, key, outcome });
    } finally {
      this.verifying.set(false);
    }
  }

  claimValue(c: ClaimCheck): string {
    return c.value === undefined ? '—' : typeof c.value === 'string' ? c.value : JSON.stringify(c.value);
  }

  claimDate(c: ClaimCheck): string {
    if (!c.date || c.delta === undefined) return '';
    const abs = Math.abs(c.delta);
    const rel = abs < 90 ? `${Math.round(abs)} s` : abs < 5400 ? `${Math.round(abs / 60)} min` : abs < 172800 ? `${Math.round(abs / 3600)} h` : `${Math.round(abs / 86400)} d`;
    const when = c.date.toLocaleString(this.i18n.lang(), { dateStyle: 'medium', timeStyle: 'medium' });
    return `${when} · ${fill(c.delta >= 0 ? this.t().inSec : this.t().agoSec, { t: rel })}`;
  }

  sigText(): string {
    const j = this.jwt();
    return j ? toBase64Url(j.signature) : '';
  }

  // ----- Criar token de teste -----
  readonly createAlg = signal<JwtAlg>('HS256');
  readonly createPayload = signal('');
  readonly signingKey = signal(DEMO_SECRET);
  private generatedPublic: string | null = null;
  readonly creating = signal(false);

  private defaultPayload(expOffset = 3600): string {
    const s = Math.floor(Date.now() / 1000);
    return JSON.stringify({ sub: 'usuario-ficticio-42', name: 'Pessoa Exemplo', iss: 'https://auth.example.com', aud: 'api-exemplo', iat: s, nbf: s, exp: s + expOffset }, null, 2);
  }

  setCreateAlg(v: string): void {
    const alg = v as JwtAlg;
    this.createAlg.set(alg);
    this.generatedPublic = null;
    this.signingKey.set(alg.startsWith('HS') ? DEMO_SECRET : '');
  }

  async genKeys(): Promise<void> {
    const alg = this.createAlg();
    if (alg.startsWith('HS')) return;
    this.creating.set(true);
    try {
      const pair = await generateTestKeyPair(alg);
      this.signingKey.set(pair.privatePem);
      this.generatedPublic = pair.publicPem;
    } finally {
      this.creating.set(false);
    }
  }

  async createToken(quiet = false): Promise<void> {
    const t = this.t();
    let payload: unknown;
    try {
      payload = JSON.parse(this.createPayload() || this.defaultPayload());
    } catch {
      payload = null;
    }
    if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
      this.notifier.error(t.payloadInvalid);
      return;
    }
    const alg = this.createAlg();
    this.creating.set(true);
    try {
      const token = await signJwt({ typ: 'JWT' }, payload as Record<string, unknown>, alg, this.signingKey(), alg.startsWith('HS') ? this.secretEnc() : 'utf8');
      this.setToken(token);
      this.key.set(alg.startsWith('HS') ? this.signingKey() : (this.generatedPublic ?? (await publicFromPrivate(alg, this.signingKey()))));
      this.allowed.update((s) => new Set([...s, alg]));
      if (!quiet) this.notifier.info(t.signed);
      await this.verify();
    } catch (e) {
      this.notifier.error(fill(t.signFailed, { msg: e instanceof KeyError ? this.i18n.t(T.keyErrors[e.code]) : e instanceof Error ? e.name : 'error' }));
    } finally {
      this.creating.set(false);
    }
  }

  async example(kind: 'valid' | 'expired' | 'none' | 'es256', quiet = false): Promise<void> {
    if (!this.cryptoOk) return;
    this.secretEnc.set('utf8');
    this.issuer.set('');
    this.audience.set('');
    if (kind === 'none') {
      const p = JSON.parse(this.defaultPayload()) as Record<string, unknown>;
      this.setToken(`${toBase64Url(utf8('{"alg":"none","typ":"JWT"}'))}.${toBase64Url(utf8(JSON.stringify(p)))}.`);
      this.key.set('');
      return;
    }
    const alg: JwtAlg = kind === 'es256' ? 'ES256' : 'HS256';
    this.createAlg.set(alg);
    this.createPayload.set(this.defaultPayload(kind === 'expired' ? -3600 : 3600));
    this.generatedPublic = null;
    if (kind === 'es256') await this.genKeys();
    else this.signingKey.set(DEMO_SECRET);
    await this.createToken(quiet);
  }

  // ================= Hash =================
  readonly hashText = signal('');
  readonly hashSource = signal<{ name: string; size: number } | null>(null);
  readonly hashResults = signal<DigestResult[]>([]);
  readonly hashing = signal(false);
  readonly expected = signal('');
  private hashSeq = 0;

  async setHashText(v: string): Promise<void> {
    this.hashText.set(v);
    this.hashSource.set(null);
    await this.computeHashes(utf8(v));
  }

  async hashFile(files: File[]): Promise<void> {
    const f = files[0];
    if (!f) return;
    this.hashing.set(true);
    try {
      const bytes = await readBytes(f);
      this.hashSource.set({ name: f.name, size: f.size });
      await this.computeHashes(bytes);
    } catch {
      this.notifier.error(this.c().fileError(f.name));
    } finally {
      this.hashing.set(false);
    }
  }

  private async computeHashes(bytes: Uint8Array): Promise<void> {
    if (!this.cryptoOk) return;
    const seq = ++this.hashSeq;
    const out: DigestResult[] = [];
    for (const alg of HASH_ALGS) {
      const d = await digest(alg, bytes);
      out.push({ alg, bytes: d, hex: toHex(d), b64: toBase64(d) });
    }
    if (seq === this.hashSeq) this.hashResults.set(out);
  }

  readonly compareResult = computed(() => {
    const e = this.expected().trim();
    if (!e) return null;
    const bytes = parseDigest(e);
    if (!bytes) return { kind: 'bad' as const, text: this.t().badDigest };
    const hit = this.hashResults().find((r) => equalBytes(r.bytes, bytes));
    return hit ? { kind: 'ok' as const, text: fill(this.t().match, { alg: hit.alg }) } : { kind: 'bad' as const, text: this.t().noMatch };
  });

  // ================= HMAC =================
  readonly macAlg = signal<HashAlg>('SHA-256');
  readonly macMessage = signal('');
  readonly macSecret = signal('');
  readonly macSecretEnc = signal<SecretEncoding>('utf8');
  readonly macResult = signal<{ hex: string; b64: string } | null>(null);
  readonly macError = signal('');
  readonly macCheck = signal('');
  readonly macVerdict = signal<boolean | null>(null);
  private macSeq = 0;

  async updateMac(): Promise<void> {
    const seq = ++this.macSeq;
    this.macVerdict.set(null);
    this.macError.set('');
    if (!this.macSecret() || !this.cryptoOk) {
      this.macResult.set(null);
      return;
    }
    let key: Uint8Array;
    try {
      key = decodeSecret(this.macSecret(), this.macSecretEnc());
    } catch {
      this.macResult.set(null);
      this.macError.set(this.t().secretBad);
      return;
    }
    try {
      const mac = await hmac(this.macAlg(), key, utf8(this.macMessage()));
      if (seq !== this.macSeq) return;
      this.macResult.set({ hex: toHex(mac), b64: toBase64(mac) });
      const check = this.macCheck().trim();
      if (check) {
        const want = parseDigest(check);
        this.macVerdict.set(want ? await hmacVerify(this.macAlg(), key, utf8(this.macMessage()), want) : false);
      }
    } catch {
      this.macResult.set(null);
      this.macError.set(this.t().secretBad);
    }
  }

  setMac(field: 'alg' | 'message' | 'secret' | 'enc' | 'check', v: string): void {
    if (field === 'alg') this.macAlg.set(v as HashAlg);
    else if (field === 'message') this.macMessage.set(v);
    else if (field === 'secret') this.macSecret.set(v);
    else if (field === 'enc') this.macSecretEnc.set(v as SecretEncoding);
    else this.macCheck.set(v);
    void this.updateMac();
  }

  // ================= Codificação =================
  readonly encOp = signal<EncodingOp>('b64-enc');
  readonly encInput = signal('');

  readonly encResult = computed<{ ok: true; text: string; hex?: string } | { ok: false; error: string; hex?: string }>(() => {
    const input = this.encInput();
    const t = this.t();
    let bytes: Uint8Array | null = null;
    try {
      switch (this.encOp()) {
        case 'b64-enc':
          return { ok: true, text: toBase64(utf8(input)) };
        case 'b64url-enc':
          return { ok: true, text: toBase64Url(utf8(input)) };
        case 'url-enc':
          return { ok: true, text: urlEncode(input) };
        case 'hex-enc':
          return { ok: true, text: toHex(utf8(input)) };
        case 'url-dec':
          return { ok: true, text: urlDecode(input) };
        case 'b64-dec':
          bytes = fromBase64(input);
          break;
        case 'b64url-dec':
          bytes = fromBase64Url(input);
          break;
        case 'hex-dec':
          bytes = fromHex(input);
          break;
      }
      return { ok: true, text: fromUtf8(bytes!) };
    } catch (e) {
      if (e instanceof DecodeError) return { ok: false, error: fill(t.decodeError[e.code], { pos: e.position }), hex: bytes ? toHex(bytes) : undefined };
      return { ok: false, error: String(e) };
    }
  });

  swapEncoding(): void {
    const r = this.encResult();
    if (!r.ok) return;
    const inverse: Record<EncodingOp, EncodingOp> = { 'b64-enc': 'b64-dec', 'b64-dec': 'b64-enc', 'b64url-enc': 'b64url-dec', 'b64url-dec': 'b64url-enc', 'url-enc': 'url-dec', 'url-dec': 'url-enc', 'hex-enc': 'hex-dec', 'hex-dec': 'hex-enc' };
    this.encInput.set(r.text);
    this.encOp.set(inverse[this.encOp()]);
  }

  setEncOp(v: string): void {
    this.encOp.set(v as EncodingOp);
  }

  // ================= Gerador =================
  readonly uuidCount = signal(5);
  readonly uuids = signal<string[]>([]);
  readonly pw = signal<PasswordOptions>({ length: 20, lower: true, upper: true, digits: true, symbols: true, noAmbiguous: false, eachSet: true });
  readonly password = signal('');
  readonly rbLength = signal(32);
  readonly rbFormat = signal<'hex' | 'base64' | 'base64url'>('base64url');
  readonly randomBytes = signal('');

  readonly entropy = computed(() => passwordEntropy(this.pw()));
  readonly alphabetSize = computed(() => new Set(passwordSets(this.pw()).join('')).size);
  readonly strength = computed(() => {
    const e = this.entropy();
    const s = this.t().strength;
    return e < 50 ? s.weak : e < 80 ? s.fair : e < 128 ? s.strong : s.veryStrong;
  });

  genUuids(): void {
    const n = Math.min(100, Math.max(1, Math.floor(this.uuidCount()) || 1));
    this.uuids.set(Array.from({ length: n }, () => crypto.randomUUID()));
  }

  setPw<K extends keyof PasswordOptions>(k: K, v: PasswordOptions[K]): void {
    this.pw.update((o) => ({ ...o, [k]: v }));
    this.genPassword();
  }

  setPwLength(v: string): void {
    this.setPw('length', Math.min(256, Math.max(4, Math.floor(Number(v)) || 4)));
  }

  genPassword(): void {
    this.password.set(generatePassword(this.pw(), cryptoRng()));
  }

  genBytes(): void {
    const n = Math.min(1024, Math.max(1, Math.floor(this.rbLength()) || 1));
    const b = crypto.getRandomValues(new Uint8Array(n));
    this.randomBytes.set(this.rbFormat() === 'hex' ? toHex(b) : this.rbFormat() === 'base64' ? toBase64(b) : toBase64Url(b));
  }

  setRbFormat(v: string): void {
    this.rbFormat.set(v as 'hex' | 'base64' | 'base64url');
    this.genBytes();
  }

  // ================= Cabeçalhos =================
  readonly headersText = signal('');
  readonly headerAnalysis = computed(() => (this.headersText().trim() ? analyzeHeaders(this.headersText()) : null));

  findingText(f: HeaderFinding): string {
    return fill(this.i18n.t(HEADER_FINDINGS[f.code]), { detail: f.detail ?? '' });
  }

  loadHeaders(kind: 'bad' | 'good'): void {
    this.headersText.set(kind === 'bad' ? HEADERS_BAD : HEADERS_GOOD);
  }

  // ================= Sessão =================
  clearAll(): void {
    this.token.set('');
    this.key.set('');
    this.issuer.set('');
    this.audience.set('');
    this.verified.set(null);
    this.createPayload.set('');
    this.signingKey.set('');
    this.generatedPublic = null;
    this.hashText.set('');
    this.hashSource.set(null);
    this.hashResults.set([]);
    this.expected.set('');
    this.macMessage.set('');
    this.macSecret.set('');
    this.macCheck.set('');
    this.macResult.set(null);
    this.macVerdict.set(null);
    this.macError.set('');
    this.encInput.set('');
    this.uuids.set([]);
    this.password.set('');
    this.randomBytes.set('');
    this.headersText.set('');
    this.notifier.info(this.t().clearedAll);
  }

  copy(text: string): void {
    void this.notifier.copy(text);
  }

  size(n: number): string {
    return formatBytes(n, this.i18n.lang());
  }

  val(e: Event): string {
    return (e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value;
  }

  checked(e: Event): boolean {
    return (e.target as HTMLInputElement).checked;
  }

  num(e: Event): number {
    return Number((e.target as HTMLInputElement).value);
  }
}

/** Deriva a chave pública (JWK) de uma chave privada PKCS#8 ou JWK, para verificar o token criado */
async function publicFromPrivate(alg: JwtAlg, input: string): Promise<string> {
  const text = input.trim();
  if (text.startsWith('{')) {
    const { d: _d, p: _p, q: _q, dp: _dp, dq: _dq, qi: _qi, ...pub } = JSON.parse(text) as JsonWebKey;
    return JSON.stringify(pub);
  }
  const pem = parsePem(text);
  if (!pem) return '';
  const family = alg.slice(0, 2);
  const hash = `SHA-${alg.slice(2)}`;
  const params = family === 'ES' ? { name: 'ECDSA', namedCurve: alg === 'ES256' ? 'P-256' : alg === 'ES384' ? 'P-384' : 'P-521' } : { name: family === 'RS' ? 'RSASSA-PKCS1-v1_5' : 'RSA-PSS', hash };
  const k = await crypto.subtle.importKey('pkcs8', pem.der as BufferSource, params, true, ['sign']);
  const { d: _d, p: _p, q: _q, dp: _dp, dq: _dq, qi: _qi, key_ops: _ops, ...pub } = await crypto.subtle.exportKey('jwk', k);
  return JSON.stringify(pub);
}
