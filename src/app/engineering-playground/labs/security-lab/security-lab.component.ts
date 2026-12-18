import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { l } from '../../lab.model';
import { LabCodeComponent } from '../../shared/lab-code.component';
import { LabPageComponent } from '../../shared/lab-page.component';
import { LabStorageService, isOneOf } from '../../shared/lab-storage.service';
import { labPairs } from '../../shared/lab-text';
import { QuickDemo } from '../../shared/quick-demo';
import { QuickDemoComponent } from '../../shared/quick-demo.component';
import { cryptoAvailable } from './crypto.core';
import { CorsComponent } from './modules/cors.component';
import { EncryptionComponent } from './modules/encryption.component';
import { HashingComponent } from './modules/hashing.component';
import { JwtComponent } from './modules/jwt.component';
import { OauthComponent } from './modules/oauth.component';
import { PasswordComponent } from './modules/password.component';
import { PkceComponent } from './modules/pkce.component';
import { RbacComponent } from './modules/rbac.component';
import { SignatureComponent } from './modules/signature.component';
import { DOCUMENT, SignatureStore } from './modules/signature.store';
import { XssComponent } from './modules/xss.component';
import { SNIPPETS } from './security-lab.snippets';
import { MODULES, MODULE_CODE, MODULE_NAMES, ModuleId, NEEDS_CRYPTO, PAIRS, SECURITY_GUIDE } from './security.content';

const LAB = 'security';

@Component({
  selector: 'app-security-lab',
  imports: [LabPageComponent, LabCodeComponent, QuickDemoComponent, JwtComponent, RbacComponent, OauthComponent, PkceComponent, CorsComponent, HashingComponent, EncryptionComponent, SignatureComponent, XssComponent, PasswordComponent],
  template: `
    @let t = this.t();
    <app-lab-page lab="security" [guide]="guide">
      <app-quick-demo [demo]="quick"></app-quick-demo>
      <p class="lab-note sl-scope">{{ t.scope }}</p>
      <nav [attr.aria-label]="t.modules">
        <ul class="lab-tabs">
          @for (m of modules; track m) {
            <li><button type="button" class="btn-x btn-ghost-x sl-tab" [class.lab-on]="m === module()" [attr.aria-current]="m === module() ? 'true' : null" (click)="open(m)">{{ names()[m] }}</button></li>
          }
        </ul>
      </nav>
      @if (blocked()) {
        <p class="lab-error" role="alert">{{ t.noCrypto }}</p>
      } @else {
        <div class="sl-module" [class.lab-hot]="quick.hot() === 'module'">
          @switch (module()) {
            @case ('jwt') {<app-sec-jwt></app-sec-jwt>}
            @case ('rbac') {<app-sec-rbac></app-sec-rbac>}
            @case ('oauth') {<app-sec-oauth></app-sec-oauth>}
            @case ('pkce') {<app-sec-pkce></app-sec-pkce>}
            @case ('cors') {<app-sec-cors></app-sec-cors>}
            @case ('hashing') {<app-sec-hashing></app-sec-hashing>}
            @case ('encryption') {<app-sec-encryption></app-sec-encryption>}
            @case ('signature') {<app-sec-signature [store]="signature"></app-sec-signature>}
            @case ('xss') {<app-sec-xss></app-sec-xss>}
            @case ('password') {<app-sec-password></app-sec-password>}
          }
        </div>
      }
      <details class="lab-details sl-code">
        <summary>{{ t.code }}</summary>
        <app-lab-code [refs]="code()" [snippets]="snippets"></app-lab-code>
      </details>
    </app-lab-page>
  `,
  styles: `
    .sl-scope{margin-bottom:12px}
    .sl-tab{min-height:38px;padding:6px 14px;font-size:.9rem}
    .sl-module{border-radius:var(--radius-lg)}
    .sl-code{margin-top:20px}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SecurityLabComponent {
  private readonly i18n = inject(I18nService);
  private readonly storage = inject(LabStorageService);
  private readonly destroyRef = inject(DestroyRef);

  readonly t = labPairs(PAIRS);
  readonly names = labPairs(MODULE_NAMES);
  readonly guide = SECURITY_GUIDE;
  readonly modules = MODULES;
  readonly snippets = SNIPPETS;
  /** Só o módulo aberto é lembrado; chaves, tokens e textos nunca são gravados */
  readonly module = signal<ModuleId>(this.storage.read(LAB, 'module', isOneOf(MODULES), 'jwt'));
  readonly code = computed(() => MODULE_CODE[this.module()]);
  readonly available = signal(cryptoAvailable());
  readonly blocked = computed(() => !this.available() && NEEDS_CRYPTO.includes(this.module()));
  readonly signature = new SignatureStore();

  readonly quick = new QuickDemo(
    {
      title: l('Assinatura digital e integridade', 'Digital signature and integrity'),
      intro: l('Um documento é assinado, alterado e conferido. Veja a assinatura denunciar a mudança.', 'A document is signed, changed and checked. Watch the signature expose the change.'),
      steps: [
        { text: l('Um par de chaves é gerado agora no seu navegador: a privada assina, a pública confere.', 'A key pair is generated in your browser now: the private key signs, the public key verifies.'), run: () => this.prepare(), hot: 'module', ms: 7000 },
        { text: l('O documento é assinado. A assinatura depende de cada letra do texto.', 'The document is signed. The signature depends on every letter of the text.'), run: () => this.signature.sign(), hot: 'module', ms: 6500 },
        { text: l('Conferência com a chave pública: a assinatura é válida.', 'Checking with the public key: the signature is valid.'), run: () => this.signature.check(), hot: 'module', ms: 6500 },
        { text: l('Alguém acrescenta um zero ao valor e mantém a mesma assinatura. A conferência falha.', 'Someone adds a zero to the amount and keeps the same signature. The check fails.'), run: () => this.forge(), hot: 'module', ms: 8500 },
        { text: l('Com o texto original de volta, a assinatura volta a ser válida.', 'With the original text back, the signature is valid again.'), run: () => this.repair(), hot: 'module', ms: 6500 },
      ],
      conclusion: l('A assinatura garante integridade e autoria sem esconder o conteúdo. É a base de JWTs, certificados e contratos digitais.', 'The signature guarantees integrity and authorship without hiding the content. It is the basis of JWTs, certificates and digital contracts.'),
    },
    this.destroyRef,
  );

  constructor() {
    this.signature.text.set(this.i18n.t(DOCUMENT));
    if (this.available()) void this.signature.generate();
  }

  open(id: ModuleId, save = true): void {
    this.module.set(id);
    if (save) this.storage.write(LAB, 'module', id);
  }

  private async prepare(): Promise<void> {
    this.open('signature', false);
    this.signature.edit(this.i18n.t(DOCUMENT));
    await this.signature.generate('ECDSA');
    if (this.signature.failed()) throw new Error('crypto');
  }

  private forge(): Promise<void> {
    this.signature.edit(this.signature.text().replace('1', '10'));
    return this.signature.check();
  }

  private repair(): Promise<void> {
    this.signature.edit(this.i18n.t(DOCUMENT));
    return this.signature.check();
  }
}
