import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { l } from '../../../lab.model';
import { labPairs } from '../../../shared/lab-text';
import { challengeOf, createVerifier, isVerifier } from '../crypto.core';

@Component({
  selector: 'app-sec-pkce',
  template: `
    @let t = this.t();
    <section class="lab-panel" [attr.aria-label]="t.title">
      <h2 class="lab-h">{{ t.title }}</h2>
      <p class="lab-note">{{ t.intro }}</p>
      <div><button type="button" class="btn-x btn-primary-x" (click)="generate()">{{ t.generate }}</button></div>
      <ol class="lab-list pk-steps">
        <li><strong>code_verifier</strong>: {{ t.s1 }}<p class="lab-mono">{{ verifier() }}</p></li>
        <li><strong>code_challenge</strong> = BASE64URL(SHA-256(code_verifier)): {{ t.s2 }}<p class="lab-mono">{{ challenge() }}</p></li>
        <li>{{ t.s3 }}</li>
      </ol>
      <label class="lab-field">{{ t.sent }}
        <input type="text" spellcheck="false" autocomplete="off" maxlength="128" [value]="sent()" (input)="edit($any($event.target).value)" />
      </label>
      @if (!format()) {<p class="lab-error">{{ t.format }}</p>}
      <div class="lab-row">
        <button type="button" class="btn-x btn-ghost-x" (click)="edit(verifier())">{{ t.right }}</button>
        <button type="button" class="btn-x btn-ghost-x" (click)="guess()">{{ t.guess }}</button>
      </div>
      <p class="lab-mono">SHA-256 → {{ computedChallenge() }}</p>
      <p [class]="match() ? 'lab-ok' : 'lab-error'" role="status">{{ match() ? '✓ ' + t.ok : '✗ ' + t.bad }}</p>
      <ul class="lab-list"><li>{{ t.c1 }}</li><li>{{ t.c2 }}</li></ul>
    </section>
  `,
  styles: `.pk-steps{gap:10px}.pk-steps p{margin:2px 0 0}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PkceComponent {
  readonly verifier = signal('');
  readonly challenge = signal('');
  readonly sent = signal('');
  readonly computedChallenge = signal('');
  readonly format = computed(() => isVerifier(this.sent()));
  readonly match = computed(() => this.format() && this.computedChallenge() === this.challenge());
  private turn = 0;

  readonly t = labPairs({
    title: l('Demonstração do PKCE', 'PKCE demonstrator'),
    intro: l('PKCE (RFC 7636) prova que quem troca o código é quem o pediu. Os valores são gerados agora, com a Web Crypto.', 'PKCE (RFC 7636) proves that whoever exchanges the code is the one who requested it. Values are generated now, with Web Crypto.'),
    generate: l('Gerar novo par', 'Generate new pair'),
    s1: l('segredo aleatório de 32 bytes, guardado pelo cliente.', 'random 32-byte secret, kept by the client.'),
    s2: l('enviado no pedido de autorização. Não revela o segredo.', 'sent in the authorization request. It does not reveal the secret.'),
    s3: l('Na troca do código, o cliente envia o verifier. O servidor refaz o hash e compara.', 'When exchanging the code, the client sends the verifier. The server recomputes the hash and compares.'),
    sent: l('Verifier enviado ao servidor', 'Verifier sent to the server'),
    format: l('Um verifier tem de 43 a 128 caracteres: letras, números e - . _ ~', 'A verifier has 43 to 128 characters: letters, digits and - . _ ~'),
    right: l('Usar o verifier correto', 'Use the right verifier'),
    guess: l('Tentar outro valor (atacante)', 'Try another value (attacker)'),
    ok: l('Os resumos coincidem: tokens liberados.', 'The digests match: tokens issued.'),
    bad: l('Os resumos não coincidem: invalid_grant.', 'The digests do not match: invalid_grant.'),
    c1: l('Quem intercepta o código e o challenge não consegue calcular o verifier a partir do hash.', 'Whoever intercepts the code and the challenge cannot compute the verifier from the hash.'),
    c2: l('É essencial em aplicativos móveis e de página única, que não conseguem guardar um segredo de cliente.', 'It is essential for mobile and single-page apps, which cannot keep a client secret.'),
  });

  constructor() {
    void this.generate();
  }

  async generate(): Promise<void> {
    const v = createVerifier();
    this.verifier.set(v);
    this.challenge.set(await challengeOf(v));
    await this.edit(v);
  }

  async edit(value: string): Promise<void> {
    const turn = ++this.turn;
    this.sent.set(value.slice(0, 128));
    const c = await challengeOf(this.sent());
    if (turn === this.turn) this.computedChallenge.set(c);
  }

  guess(): void {
    void this.edit(createVerifier());
  }
}
