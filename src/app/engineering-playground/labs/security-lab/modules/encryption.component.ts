import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../../i18n/i18n.service';
import { l } from '../../../lab.model';
import { labPairs } from '../../../shared/lab-text';
import { CipherKeys, CipherName, RSA_LIMIT, Sealed, cipherKeys, decrypt, encrypt, flipBit, hex, utf8 } from '../crypto.core';

type Outcome = { ok: true; text: string } | { ok: false; why: 'wrongKey' | 'tampered' };

@Component({
  selector: 'app-sec-encryption',
  template: `
    @let t = this.t();
    <section class="lab-panel" [attr.aria-label]="t.title">
      <h2 class="lab-h">{{ t.title }}</h2>
      <p class="lab-note">{{ t.intro }}</p>
      <div class="lab-row">
        <label class="lab-field">{{ t.algorithm }}
          <select (change)="generate($any($event.target).value)">@for (a of ['AES-GCM', 'RSA-OAEP']; track a) {<option [value]="a" [selected]="a === name()">{{ a === 'AES-GCM' ? 'AES-GCM 256 (' + t.symmetric + ')' : 'RSA-OAEP 2048 (' + t.asymmetric + ')' }}</option>}</select>
        </label>
        <button type="button" class="btn-x btn-ghost-x" (click)="generate()">{{ t.newKeys }}</button>
      </div>
      <p class="lab-note">{{ name() === 'AES-GCM' ? t.aes : t.rsa }}</p>
      <label class="lab-field">{{ t.message }}
        <textarea rows="2" maxlength="500" [value]="text()" (input)="text.set($any($event.target).value)"></textarea>
      </label>
      @if (tooLong()) {<p class="lab-error">{{ t.tooLong }}</p>}
      <div class="lab-row">
        <button type="button" class="btn-x btn-primary-x" [disabled]="!ready() || tooLong()" (click)="seal()">{{ t.encrypt }}</button>
        <button type="button" class="btn-x btn-ghost-x" [disabled]="!sealed()" (click)="open('right')">{{ t.decrypt }}</button>
        <button type="button" class="btn-x btn-ghost-x" [disabled]="!sealed()" (click)="open('wrongKey')">{{ t.wrongKey }}</button>
        <button type="button" class="btn-x btn-ghost-x" [disabled]="!sealed()" (click)="open('tampered')">{{ t.tamper }}</button>
      </div>
      @if (failed()) {<p class="lab-error">{{ t.failed }}</p>}
      @if (sealed(); as s) {
        <div>
          @if (s.iv) {<h3 class="lab-sub">IV (12 bytes)</h3><p class="lab-mono">{{ toHex(s.iv) }}</p>}
          <h3 class="lab-sub">{{ t.cipher }} ({{ s.data.length }} bytes)</h3><p class="lab-mono">{{ toHex(s.data) }}</p>
        </div>
      }
      <div aria-live="polite">
        @if (outcome(); as o) {
          @if (o.ok) {<p class="lab-ok">✓ {{ t.opened }} <strong>{{ o.text }}</strong></p>}
          @else {<p class="lab-error">✗ {{ o.why === 'wrongKey' ? t.failWrongKey : t.failTampered }}</p>}
        }
      </div>
      <ul class="lab-list"><li>{{ t.c1 }}</li><li>{{ t.c2 }}</li><li>{{ t.c3 }}</li></ul>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EncryptionComponent {
  readonly toHex = hex;
  readonly name = signal<CipherName>('AES-GCM');
  readonly text = signal(inject(I18nService).lang() === 'en' ? 'Secret message from the lab' : 'Mensagem secreta do laboratório');
  readonly sealed = signal<Sealed | null>(null);
  readonly outcome = signal<Outcome | null>(null);
  readonly ready = signal(false);
  readonly failed = signal(false);
  readonly tooLong = computed(() => this.name() === 'RSA-OAEP' && utf8(this.text()).length > RSA_LIMIT);
  private keys: CipherKeys | null = null;
  private other: CipherKeys | null = null;

  readonly t = labPairs({
    title: l('Criptografia', 'Encryption'),
    intro: l('Cifre uma mensagem fictícia, abra com a chave certa e veja a falha com a chave errada ou com o dado alterado.', 'Encrypt a fictional message, open it with the right key, and see it fail with the wrong key or tampered data.'),
    algorithm: l('Algoritmo', 'Algorithm'),
    symmetric: l('simétrica', 'symmetric'),
    asymmetric: l('assimétrica', 'asymmetric'),
    newKeys: l('Gerar novas chaves', 'Generate new keys'),
    aes: l('Uma única chave cifra e decifra. É rápida e também detecta alterações (cifra autenticada).', 'A single key encrypts and decrypts. It is fast and also detects changes (authenticated encryption).'),
    rsa: l('A chave pública cifra; só a privada decifra. É lenta e limitada a 190 bytes aqui: na prática, cifra-se uma chave AES com ela.', 'The public key encrypts; only the private key decrypts. It is slow and limited to 190 bytes here: in practice, it is used to encrypt an AES key.'),
    message: l('Mensagem (fictícia)', 'Message (fictional)'),
    tooLong: l('A mensagem passa de 190 bytes, o limite do RSA-OAEP com chave de 2048 bits.', 'The message exceeds 190 bytes, the RSA-OAEP limit for a 2048-bit key.'),
    encrypt: l('Cifrar', 'Encrypt'),
    decrypt: l('Decifrar', 'Decrypt'),
    wrongKey: l('Decifrar com outra chave', 'Decrypt with another key'),
    tamper: l('Alterar um bit e decifrar', 'Flip one bit and decrypt'),
    cipher: l('Texto cifrado', 'Ciphertext'),
    opened: l('Mensagem recuperada:', 'Recovered message:'),
    failWrongKey: l('Falhou: sem a chave correta, o conteúdo não é recuperado.', 'Failed: without the right key, the content cannot be recovered.'),
    failTampered: l('Falhou: a alteração foi detectada, e nada é devolvido.', 'Failed: the change was detected, and nothing is returned.'),
    failed: l('Este navegador não concluiu a operação.', 'This browser could not complete the operation.'),
    c1: l('Cifrar a mesma mensagem duas vezes gera resultados diferentes: o IV (ou o preenchimento do RSA) é sorteado a cada vez.', 'Encrypting the same message twice gives different results: the IV (or the RSA padding) is random each time.'),
    c2: l('Nunca reutilize um IV com a mesma chave no AES-GCM: isso permite recuperar conteúdo e forjar mensagens.', 'Never reuse an IV with the same key in AES-GCM: it lets attackers recover content and forge messages.'),
    c3: l('As chaves são geradas como não exportáveis e somem ao sair da página.', 'Keys are generated as non-extractable and disappear when you leave the page.'),
  });

  constructor() {
    void this.generate();
  }

  async generate(name = this.name()): Promise<void> {
    this.name.set(name);
    this.sealed.set(null);
    this.outcome.set(null);
    this.ready.set(false);
    this.failed.set(false);
    try {
      [this.keys, this.other] = await Promise.all([cipherKeys(name), cipherKeys(name)]);
      this.ready.set(true);
    } catch {
      this.failed.set(true);
    }
  }

  async seal(): Promise<void> {
    if (!this.keys || this.tooLong()) return;
    this.sealed.set(await encrypt(this.keys, this.text().slice(0, 500)));
    this.outcome.set(null);
  }

  async open(mode: 'right' | 'wrongKey' | 'tampered'): Promise<void> {
    const sealed = this.sealed();
    const keys = mode === 'wrongKey' ? this.other : this.keys;
    if (!sealed || !keys) return;
    try {
      this.outcome.set({ ok: true, text: await decrypt(keys, mode === 'tampered' ? { ...sealed, data: flipBit(sealed.data) } : sealed) });
    } catch {
      this.outcome.set({ ok: false, why: mode === 'tampered' ? 'tampered' : 'wrongKey' });
    }
  }
}
