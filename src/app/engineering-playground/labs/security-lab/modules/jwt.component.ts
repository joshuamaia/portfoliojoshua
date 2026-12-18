import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { l } from '../../../lab.model';
import { labPairs } from '../../../shared/lab-text';
import { AUDIENCE, CHECKS, CheckId, ISSUER, Json, JwtAlg, JwtKeys, decodeJwt, jwtKeys, parseClaims, signJwt, tamper, validateJwt } from '../jwt';

const MINUTES = 15;
const nowSeconds = () => Math.floor(Date.now() / 1000);

@Component({
  selector: 'app-sec-jwt',
  template: `
    @let t = this.t();
    <section class="lab-panel" [attr.aria-label]="t.title">
      <h2 class="lab-h">{{ t.title }}</h2>
      <p class="lab-note">{{ t.intro }}</p>
      <div class="lab-row">
        <label class="lab-field">{{ t.algorithm }}
          <select (change)="generate($any($event.target).value)">@for (a of ['HS256', 'ES256']; track a) {<option [value]="a" [selected]="a === alg()">{{ a }} ({{ a === 'HS256' ? t.shared : t.pair }})</option>}</select>
        </label>
        <button type="button" class="btn-x btn-primary-x" (click)="generate()">{{ t.generate }}</button>
      </div>
      @if (failed()) {<p class="lab-error">{{ t.failed }}</p>}
      @if (token(); as tk) {
        <p class="jw-token lab-mono" role="img" [attr.aria-label]="t.parts"><span class="jw-h">{{ parts()[0] }}</span>.<span class="jw-p">{{ parts()[1] }}</span>.<span class="jw-s">{{ parts()[2] }}</span></p>
        <ul class="jw-key"><li><span class="jw-h">■</span> {{ t.header }}</li><li><span class="jw-p">■</span> {{ t.payload }}</li><li><span class="jw-s">■</span> {{ t.signature }}</li></ul>
        <div class="lab-two">
          <div>
            <h3 class="lab-sub">{{ t.decoded }}</h3>
            <p class="lab-note">{{ t.decodedNote }}</p>
            <label class="lab-field">{{ t.claims }}
              <textarea rows="9" spellcheck="false" maxlength="2000" [value]="draft()" (input)="draft.set($any($event.target).value)"></textarea>
            </label>
            @if (!draftValid()) {<p class="lab-error">{{ t.invalid }}</p>}
            <div class="lab-row"><button type="button" class="btn-x btn-ghost-x" [disabled]="!draftValid()" (click)="apply()">{{ t.apply }}</button></div>
          </div>
          <div>
            <h3 class="lab-sub">{{ t.validated }}</h3>
            <p class="lab-note">{{ t.validatedNote }}</p>
            @if (checks(); as c) {
              <ul class="jw-checks">@for (k of checkIds; track k) {<li [class.jw-bad]="!c[k]"><span aria-hidden="true">{{ c[k] ? '✓' : '✗' }}</span> {{ names()[k] }} <span class="visually-hidden">({{ c[k] ? t.pass : t.fail }})</span></li>}</ul>
              <p [class]="accepted() ? 'lab-ok' : 'lab-error'" role="status">{{ accepted() ? t.accepted : t.refused }}</p>
            }
            <label class="lab-field">{{ t.clock }}: +{{ minutes() }} min
              <input type="range" min="0" max="30" step="5" [value]="minutes()" (input)="setMinutes(+$any($event.target).value)" />
            </label>
          </div>
        </div>
        <h3 class="lab-sub">{{ t.attacks }}</h3>
        <div class="lab-row">
          <button type="button" class="btn-x btn-ghost-x" (click)="attack('role')">{{ t.aRole }}</button>
          <button type="button" class="btn-x btn-ghost-x" (click)="attack('exp')">{{ t.aExp }}</button>
          <button type="button" class="btn-x btn-ghost-x" (click)="attack('none')">{{ t.aNone }}</button>
          <button type="button" class="btn-x btn-ghost-x" (click)="restore()">{{ t.restore }}</button>
        </div>
      }
      <ul class="lab-list"><li>{{ t.c1 }}</li><li>{{ t.c2 }}</li><li>{{ t.c3 }}</li><li>{{ t.c4 }}</li></ul>
    </section>
  `,
  styles: `
    .jw-token{margin:0;padding:12px;border-radius:var(--radius-sm);background:var(--surface-2)}
    .jw-h{color:var(--danger)}
    .jw-p{color:var(--accent)}
    .jw-s{color:var(--success)}
    .jw-key,.jw-checks{display:flex;flex-wrap:wrap;gap:4px 16px;margin:0;padding:0;list-style:none;font-size:.86rem}
    .jw-checks{display:grid;margin:8px 0}
    .jw-bad{font-weight:700;color:var(--danger)}
    .lab-two>div{display:grid;gap:8px;align-content:start}
    input[type='range']{width:100%}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JwtComponent {
  readonly checkIds = CHECKS;
  readonly alg = signal<JwtAlg>('HS256');
  readonly token = signal('');
  readonly parts = computed(() => this.token().split('.'));
  readonly draft = signal('');
  readonly draftValid = computed(() => parseClaims(this.draft()) !== null);
  readonly checks = signal<Record<CheckId, boolean> | null>(null);
  readonly accepted = computed(() => !!this.checks() && CHECKS.every((c) => this.checks()![c]));
  readonly minutes = signal(0);
  readonly failed = signal(false);
  private keys: JwtKeys | null = null;
  private original = '';
  private turn = 0;

  readonly names = labPairs({
    format: l('Formato (três partes em base64url)', 'Format (three base64url parts)'),
    algorithm: l('Algoritmo esperado pelo servidor', 'Algorithm expected by the server'),
    signature: l('Assinatura', 'Signature'),
    expiration: l('Dentro da validade (exp)', 'Not expired (exp)'),
    notBefore: l('Emitido no passado (iat)', 'Issued in the past (iat)'),
    issuer: l('Emissor (iss)', 'Issuer (iss)'),
    audience: l('Destinatário (aud)', 'Audience (aud)'),
  });
  readonly t = labPairs({
    title: l('JWT Explorer', 'JWT Explorer'),
    intro: l('Gera um token de demonstração, assinado com uma chave criada agora nesta página. Não há campo para colar tokens: nunca cole um token real em sites.', 'Generates a demo token, signed with a key created just now on this page. There is no field to paste tokens: never paste a real token into a website.'),
    algorithm: l('Algoritmo', 'Algorithm'),
    shared: l('chave compartilhada', 'shared key'),
    pair: l('par de chaves', 'key pair'),
    generate: l('Gerar novo token', 'Generate new token'),
    failed: l('Este navegador não conseguiu gerar as chaves.', 'This browser could not generate the keys.'),
    parts: l('Token com cabeçalho, conteúdo e assinatura', 'Token with header, payload and signature'),
    header: l('Cabeçalho', 'Header'),
    payload: l('Conteúdo (claims)', 'Payload (claims)'),
    signature: l('Assinatura', 'Signature'),
    decoded: l('Decodificado', 'Decoded'),
    decodedNote: l('Qualquer pessoa lê e edita isto, sem chave.', 'Anyone can read and edit this, with no key.'),
    claims: l('Claims (JSON)', 'Claims (JSON)'),
    invalid: l('O texto precisa ser um objeto JSON de até 2.000 caracteres.', 'The text must be a JSON object of up to 2,000 characters.'),
    apply: l('Trocar o conteúdo sem assinar', 'Replace the content without signing'),
    validated: l('Validado', 'Validated'),
    validatedNote: l('O servidor confere todos os itens antes de confiar.', 'The server checks every item before trusting it.'),
    pass: l('passou', 'passed'),
    fail: l('falhou', 'failed'),
    accepted: l('Token aceito.', 'Token accepted.'),
    refused: l('Token recusado: 401.', 'Token refused: 401.'),
    clock: l('Adiantar o relógio do servidor', "Move the server's clock forward"),
    attacks: l('Tentativas de adulteração', 'Tampering attempts'),
    aRole: l('Virar administrador', 'Become an administrator'),
    aExp: l('Estender a validade', 'Extend the expiration'),
    aNone: l('Usar alg "none"', 'Use alg "none"'),
    restore: l('Restaurar o token original', 'Restore the original token'),
    c1: l('Codificar (base64url) só muda a representação. Assinar prova autoria e integridade. Criptografar esconde. Um JWT comum é codificado e assinado, não criptografado.', 'Encoding (base64url) only changes the representation. Signing proves authorship and integrity. Encrypting hides. A regular JWT is encoded and signed, not encrypted.'),
    c2: l('Por isso, não coloque dados sensíveis no conteúdo.', 'So do not put sensitive data in the payload.'),
    c3: l('Decodificar não é validar: ler "role: admin" não prova nada sem conferir a assinatura.', 'Decoding is not validating: reading "role: admin" proves nothing without checking the signature.'),
    c4: l('O servidor define o algoritmo aceito. Confiar no "alg" do próprio token permite o ataque "none".', 'The server defines the accepted algorithm. Trusting the token\'s own "alg" enables the "none" attack.'),
  });

  constructor() {
    void this.generate();
  }

  async generate(alg = this.alg()): Promise<void> {
    this.alg.set(alg);
    this.failed.set(false);
    this.minutes.set(0);
    const iat = nowSeconds();
    try {
      this.keys = await jwtKeys(alg);
      this.original = await signJwt(this.keys, { iss: ISSUER, aud: AUDIENCE, sub: 'ana.demo', role: 'user', iat, exp: iat + MINUTES * 60 });
      await this.show(this.original);
    } catch {
      this.failed.set(true);
    }
  }

  private async show(token: string): Promise<void> {
    this.token.set(token);
    this.draft.set(JSON.stringify(decodeJwt(token).payload, null, 2));
    await this.validate();
  }

  private async validate(): Promise<void> {
    const turn = ++this.turn;
    const result = await validateJwt(this.token(), this.keys!, nowSeconds() + this.minutes() * 60);
    if (turn === this.turn) this.checks.set(result);
  }

  setMinutes(n: number): void {
    this.minutes.set(n);
    void this.validate();
  }

  apply(): void {
    const claims = parseClaims(this.draft());
    if (claims) void this.show(tamper(this.token(), decodeJwt(this.token()).header, claims));
  }

  attack(kind: 'role' | 'exp' | 'none'): void {
    const { header, payload } = decodeJwt(this.original);
    const changes: Record<typeof kind, [Json, Json]> = {
      role: [header, { ...payload, role: 'admin' }],
      exp: [header, { ...payload, exp: Number(payload['exp']) + 31_536_000 }],
      none: [{ ...header, alg: 'none' }, { ...payload, role: 'admin' }],
    };
    void this.show(tamper(this.original, ...changes[kind]));
  }

  restore(): void {
    this.minutes.set(0);
    void this.show(this.original);
  }
}
