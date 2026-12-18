import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { l } from '../../../lab.model';
import { labPairs } from '../../../shared/lab-text';
import { SignatureStore } from './signature.store';

@Component({
  selector: 'app-sec-signature',
  template: `
    @let t = this.t();
    @let s = store();
    <section class="lab-panel" [attr.aria-label]="t.title">
      <h2 class="lab-h">{{ t.title }}</h2>
      <p class="lab-note">{{ t.intro }}</p>
      <div class="lab-row">
        <label class="lab-field">{{ t.algorithm }}
          <select (change)="s.generate($any($event.target).value)">
            @for (a of ['ECDSA', 'RSA-PSS']; track a) {<option [value]="a" [selected]="a === s.algorithm()">{{ a === 'ECDSA' ? 'ECDSA P-256' : 'RSA-PSS 2048' }}</option>}
          </select>
        </label>
        <button type="button" class="btn-x btn-ghost-x" (click)="s.generate()">{{ t.newKeys }}</button>
      </div>
      @if (s.failed()) {<p class="lab-error">{{ t.failed }}</p>}
      <label class="lab-field">{{ t.document }}
        <textarea rows="2" maxlength="500" [value]="s.text()" (input)="s.edit($any($event.target).value)"></textarea>
      </label>
      <div class="lab-row">
        <button type="button" class="btn-x btn-primary-x" [disabled]="!s.ready()" (click)="s.sign()">{{ t.sign }}</button>
        <button type="button" class="btn-x btn-ghost-x" [disabled]="!s.signature()" (click)="s.check()">{{ t.verify }}</button>
        <button type="button" class="btn-x btn-ghost-x" [disabled]="!s.signature()" (click)="s.check(true)">{{ t.verifyOther }}</button>
      </div>
      @if (s.signature()) {
        <div><h3 class="lab-sub">{{ t.signature }} ({{ s.signature()!.length }} bytes)</h3><p class="lab-mono">{{ s.signatureHex() }}</p></div>
      }
      <div aria-live="polite">
        @if (s.valid() === true) {<p class="lab-ok">✓ {{ t.ok }}</p>}
        @if (s.valid() === false) {<p class="lab-error">✗ {{ t.bad }}</p>}
        @if (s.signature() && s.valid() === null) {<p class="lab-note">{{ t.pending }}</p>}
      </div>
      <ul class="lab-list"><li>{{ t.c1 }}</li><li>{{ t.c2 }}</li><li>{{ t.c3 }}</li></ul>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignatureComponent {
  readonly store = input.required<SignatureStore>();
  readonly t = labPairs({
    title: l('Assinatura digital', 'Digital signature'),
    intro: l('A chave privada assina; a pública confere. Altere uma letra do documento e verifique de novo.', 'The private key signs; the public key verifies. Change one letter of the document and verify again.'),
    algorithm: l('Algoritmo', 'Algorithm'),
    newKeys: l('Gerar novas chaves', 'Generate new keys'),
    failed: l('Este navegador não conseguiu gerar as chaves.', 'This browser could not generate the keys.'),
    document: l('Documento (fictício)', 'Document (fictional)'),
    sign: l('Assinar', 'Sign'),
    verify: l('Verificar', 'Verify'),
    verifyOther: l('Verificar com a chave de outra pessoa', "Verify with someone else's key"),
    signature: l('Assinatura', 'Signature'),
    ok: l('Assinatura válida: o documento é exatamente o que foi assinado, por quem tem a chave privada.', 'Valid signature: the document is exactly what was signed, by whoever holds the private key.'),
    bad: l('Assinatura inválida: o documento mudou depois de assinado, ou a chave não é a de quem assinou.', 'Invalid signature: the document changed after being signed, or the key is not the one that signed it.'),
    pending: l('Documento assinado ou alterado: clique em Verificar.', 'Document signed or changed: click Verify.'),
    c1: l('Garante integridade e autoria. Não esconde o conteúdo: para sigilo, use criptografia.', 'It guarantees integrity and authorship. It does not hide the content: use encryption for secrecy.'),
    c2: l('O ECDSA usa um número aleatório por assinatura: assinar duas vezes gera resultados diferentes, ambos válidos.', 'ECDSA uses a random number per signature: signing twice yields different results, both valid.'),
    c3: l('A confiança depende de saber de quem é a chave pública. Na web, certificados fazem essa ligação.', 'Trust depends on knowing whose public key it is. On the web, certificates make that link.'),
  });
}
