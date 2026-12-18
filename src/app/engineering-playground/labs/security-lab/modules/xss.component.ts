import { ChangeDetectionStrategy, Component, SecurityContext, computed, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { l } from '../../../lab.model';
import { labPairs } from '../../../shared/lab-text';
import { CSPS, CspId, MAX_INPUT, PAYLOADS, ThreatKind, analyze, cspAllows, escapeHtml } from '../xss';

@Component({
  selector: 'app-sec-xss',
  template: `
    @let t = this.t();
    <section class="lab-panel" [attr.aria-label]="t.title">
      <h2 class="lab-h">{{ t.title }}</h2>
      <p class="lab-note">{{ t.intro }}</p>
      <div class="lab-row">@for (p of payloads; track p.id) {<button type="button" class="btn-x btn-ghost-x" [class.lab-on]="p.html === text()" (click)="text.set(p.html)">{{ examples()[p.id] }}</button>}</div>
      <label class="lab-field">{{ t.comment }}
        <textarea rows="3" spellcheck="false" [attr.maxlength]="max" [value]="text()" (input)="text.set($any($event.target).value)"></textarea>
      </label>

      <h3 class="lab-sub">{{ t.naive }}</h3>
      <p class="lab-note">{{ t.naiveNote }}</p>
      @if (threats().length) {
        <div class="lab-scroll" tabindex="0" role="region" [attr.aria-label]="t.naive">
          <table class="lab-table">
            <thead><tr><th scope="col">{{ t.threat }}</th><th scope="col">{{ t.detail }}</th><th scope="col">{{ t.withCsp }}</th></tr></thead>
            <tbody>@for (x of threats(); track $index) {<tr><th scope="row">{{ kinds()[x.kind] }}</th><td class="lab-mono">{{ x.detail }}</td><td [class]="allows(x) ? 'xs-bad' : 'xs-ok'">{{ allows(x) ? '✗ ' + t.runs : '✓ ' + t.stopped }}</td></tr>}</tbody>
          </table>
        </div>
      } @else {<p class="lab-ok">{{ t.clean }}</p>}
      <label class="lab-field">{{ t.csp }}
        <select (change)="csp.set($any($event.target).value)">@for (c of policies; track c.id) {<option [value]="c.id" [selected]="c.id === csp()">{{ c.value || t.noCsp }}</option>}</select>
      </label>

      <div class="lab-two">
        <div><h3 class="lab-sub">{{ t.interpolation }}</h3><p class="lab-note">{{ t.interpolationNote }}</p><p class="xs-box">{{ text() }}</p></div>
        <div><h3 class="lab-sub">{{ t.escaped }}</h3><p class="lab-note">{{ t.escapedNote }}</p><p class="xs-box lab-mono">{{ escaped() }}</p></div>
        <div><h3 class="lab-sub">{{ t.sanitized }}</h3><p class="lab-note">{{ t.sanitizedNote }}</p><p class="xs-box lab-mono">{{ sanitized() || t.empty }}</p></div>
      </div>
      <ul class="lab-list"><li>{{ t.c1 }}</li><li>{{ t.c2 }}</li><li>{{ t.c3 }}</li></ul>
    </section>
  `,
  styles: `
    .xs-box{margin:8px 0 0;padding:10px;border:1px solid var(--border-strong);border-radius:8px;background:var(--surface-2);overflow-wrap:anywhere}
    .xs-ok{color:var(--success)}
    .xs-bad{font-weight:700;color:var(--danger)}
    select{max-width:100%}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class XssComponent {
  private readonly sanitizer = inject(DomSanitizer);
  readonly payloads = PAYLOADS;
  readonly max = MAX_INPUT;
  readonly policies = (Object.keys(CSPS) as CspId[]).map((id) => ({ id, value: CSPS[id] }));
  readonly text = signal<string>(PAYLOADS[1].html);
  readonly csp = signal<CspId>('none');
  readonly threats = computed(() => analyze(this.text()));
  readonly escaped = computed(() => escapeHtml(this.text()));
  /** Sanitizador do próprio Angular; o resultado é exibido como texto, nunca como HTML */
  readonly sanitized = computed(() => this.sanitizer.sanitize(SecurityContext.HTML, this.text()) ?? '');

  readonly allows = (threat: ReturnType<typeof analyze>[number]): boolean => cspAllows(this.csp(), threat);

  readonly examples = labPairs({ script: l('Tag script', 'Script tag'), handler: l('Evento em imagem', 'Image event'), link: l('Link javascript:', 'javascript: link'), external: l('Script externo', 'External script'), harmless: l('Formatação comum', 'Plain formatting') });
  readonly kinds = labPairs<ThreatKind>({ 'inline-script': l('Script embutido', 'Inline script'), 'external-script': l('Script externo', 'External script'), handler: l('Evento', 'Event handler'), 'javascript-url': l('Endereço javascript:', 'javascript: URL') });
  readonly t = labPairs({
    title: l('Prevenção de XSS', 'XSS prevention'),
    intro: l('Um comentário de usuário pode trazer código. Nada do que você escrever aqui é executado nem inserido na página como HTML.', 'A user comment may carry code. Nothing you type here is executed or inserted into the page as HTML.'),
    comment: l('Comentário não confiável', 'Untrusted comment'),
    naive: l('Se fosse inserido direto como HTML', 'If inserted directly as HTML'),
    naiveNote: l('Análise em um documento inerte: lista o que tentaria executar, sem executar.', 'Analysis in an inert document: lists what would try to run, without running it.'),
    threat: l('O que executaria', 'What would run'),
    detail: l('Trecho', 'Excerpt'),
    withCsp: l('Com a CSP escolhida', 'With the chosen CSP'),
    runs: l('executa', 'runs'),
    stopped: l('bloqueado', 'blocked'),
    clean: l('Nenhum código executável encontrado.', 'No executable code found.'),
    csp: l('Content Security Policy', 'Content Security Policy'),
    noCsp: l('sem CSP', 'no CSP'),
    interpolation: l('Interpolação do Angular', 'Angular interpolation'),
    interpolationNote: l('{{ texto }} mostra o conteúdo como texto. É a forma segura e padrão.', '{{ text }} shows the content as text. It is the safe, default way.'),
    escaped: l('Escape manual', 'Manual escaping'),
    escapedNote: l('Os caracteres especiais viram entidades HTML.', 'Special characters become HTML entities.'),
    sanitized: l('Sanitização', 'Sanitization'),
    sanitizedNote: l('Saída real do sanitizador do Angular, usado por [innerHTML]: mantém a formatação e remove o perigo.', "Actual output of Angular's sanitizer, used by [innerHTML]: keeps formatting and removes the danger."),
    empty: l('(nada restou)', '(nothing left)'),
    c1: l('Escape quando só precisa mostrar texto; sanitize quando precisa aceitar formatação.', 'Escape when you only need to show text; sanitize when you need to accept formatting.'),
    c2: l('A CSP é a segunda barreira: limita o dano se algo escapar. "unsafe-inline" anula boa parte dela.', 'CSP is the second barrier: it limits the damage if something slips through. "unsafe-inline" undoes much of it.'),
    c3: l('Métodos que ignoram o sanitizador (bypassSecurityTrust…) só servem para conteúdo que você mesmo produziu.', 'Methods that skip the sanitizer (bypassSecurityTrust…) are only for content you produced yourself.'),
  });
}
