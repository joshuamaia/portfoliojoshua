import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { l } from '../../../lab.model';
import { labPairs } from '../../../shared/lab-text';
import { CONTENT_TYPES, CUSTOM_HEADER, CorsPolicy, CorsReason, CorsRequest, METHODS, evaluateCors, parseOrigin } from '../cors';

const API = 'https://api.exemplo.test';
const REQUEST: CorsRequest = { pageOrigin: 'https://app.exemplo.test', apiOrigin: API, method: 'PUT', contentType: 'application/json', customHeader: false, credentials: true };
const POLICY: CorsPolicy = { origins: ['https://app.exemplo.test'], methods: ['GET', 'POST', 'PUT'], headers: ['content-type'], credentials: true };

@Component({
  selector: 'app-sec-cors',
  template: `
    @let t = this.t();
    @let r = request();
    @let p = policy();
    <section class="lab-panel" [attr.aria-label]="t.title">
      <h2 class="lab-h">{{ t.title }}</h2>
      <p class="lab-note">{{ t.intro }}</p>
      <div class="lab-row">
        @for (x of presets; track x.id) {<button type="button" class="btn-x btn-ghost-x" (click)="preset(x.id)">{{ $any(t)[x.id] }}</button>}
      </div>
      <div class="lab-two">
        <fieldset class="co-set">
          <legend class="lab-sub">{{ t.request }}</legend>
          <label class="lab-field">{{ t.page }}<input type="text" inputmode="url" autocomplete="off" spellcheck="false" maxlength="200" [value]="origin()" [attr.aria-invalid]="!validOrigin()" (input)="setOrigin($any($event.target).value)" /></label>
          @if (!validOrigin()) {<p class="lab-error">{{ t.badOrigin }}</p>}
          <p class="lab-note">{{ t.api }}: <span class="lab-mono">{{ r.apiOrigin }}</span></p>
          <label class="lab-field">{{ t.method }}<select (change)="edit({ method: $any($event.target).value })">@for (m of methods; track m) {<option [value]="m" [selected]="m === r.method">{{ m }}</option>}</select></label>
          <label class="lab-field">Content-Type<select (change)="edit({ contentType: $any($event.target).value })">@for (c of types; track c) {<option [value]="c" [selected]="c === r.contentType">{{ c }}</option>}</select></label>
          <label class="co-check"><input type="checkbox" [checked]="r.customHeader" (change)="edit({ customHeader: $any($event.target).checked })" /> {{ t.custom }} ({{ header }})</label>
          <label class="co-check"><input type="checkbox" [checked]="r.credentials" (change)="edit({ credentials: $any($event.target).checked })" /> {{ t.cookies }}</label>
        </fieldset>
        <fieldset class="co-set">
          <legend class="lab-sub">{{ t.policy }}</legend>
          <label class="lab-field">{{ t.allowed }}
            <select (change)="setOrigins($any($event.target).value)">
              @for (o of originOptions; track o) {<option [value]="o" [selected]="o === (p.origins[0] ?? '')">{{ o === '' ? t.noOrigin : o === '*' ? '* (' + t.any + ')' : o }}</option>}
            </select>
          </label>
          <div class="co-group" role="group" [attr.aria-label]="t.methods"><span class="lab-note">{{ t.methods }}</span>@for (m of methods; track m) {<label class="co-check"><input type="checkbox" [checked]="p.methods.includes(m)" (change)="toggle('methods', m)" /> {{ m }}</label>}</div>
          <div class="co-group" role="group" [attr.aria-label]="t.headers"><span class="lab-note">{{ t.headers }}</span>@for (h of ['content-type', header]; track h) {<label class="co-check"><input type="checkbox" [checked]="p.headers.includes(h)" (change)="toggle('headers', h)" /> {{ h }}</label>}</div>
          <label class="co-check"><input type="checkbox" [checked]="p.credentials" (change)="policy.set({ origins: p.origins, methods: p.methods, headers: p.headers, credentials: !p.credentials })" /> {{ t.creds }}</label>
        </fieldset>
      </div>
      @if (result(); as x) {
        <p [class]="x.allowed ? 'lab-ok' : 'lab-error'" role="status"><strong>{{ x.allowed ? '✓ ' + t.released : '✗ ' + t.blocked }}</strong> {{ reasons()[x.reason] }} @if (x.missing) {<span class="lab-mono">{{ x.missing }}</span>}</p>
        @if (!x.allowed && x.reachedServer) {<p class="lab-note">{{ t.reached }}</p>}
        <ol class="co-flow">
          @for (e of x.exchange; track e.kind) {
            <li>
              <h3 class="lab-sub">{{ e.kind === 'preflight' ? t.preflight : t.main }}</h3>
              <div class="lab-two"><pre class="lab-code" tabindex="0" [attr.aria-label]="t.sent">{{ e.request.join('\n') }}</pre><pre class="lab-code" tabindex="0" [attr.aria-label]="t.received">{{ e.response.join('\n') }}</pre></div>
            </li>
          }
        </ol>
      }
      <ul class="lab-list"><li>{{ t.c1 }}</li><li>{{ t.c2 }}</li><li>{{ t.c3 }}</li></ul>
    </section>
  `,
  styles: `
    .co-set{display:grid;gap:10px;min-width:0;margin:0;padding:14px;border:1px solid var(--border);border-radius:var(--radius-sm)}
    .co-set legend{float:none;width:auto;padding:0 6px;font-size:.98rem}
    .co-check{font-size:.9rem;overflow-wrap:anywhere}
    .co-check input{width:18px;height:18px;vertical-align:-3px}
    .co-group{display:flex;flex-wrap:wrap;gap:4px 14px}
    .co-group .lab-note{flex:0 0 100%}
    .co-flow{display:grid;gap:12px;margin:0;padding-left:20px}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CorsComponent {
  readonly header = CUSTOM_HEADER;
  readonly methods = METHODS;
  readonly types = CONTENT_TYPES;
  readonly originOptions = ['', '*', 'https://app.exemplo.test', 'https://www.exemplo.test'];
  readonly presets = [{ id: 'pOk' }, { id: 'pSimple' }, { id: 'pOrigin' }, { id: 'pWildcard' }, { id: 'pMethod' }] as const;
  readonly request = signal<CorsRequest>(REQUEST);
  readonly policy = signal<CorsPolicy>(POLICY);
  readonly origin = signal(REQUEST.pageOrigin);
  readonly validOrigin = computed(() => parseOrigin(this.origin()) !== null);
  readonly result = computed(() => (this.validOrigin() ? evaluateCors(this.request(), this.policy()) : null));

  readonly reasons = labPairs<CorsReason>({
    'same-origin': l('Mesma origem: CORS não se aplica.', 'Same origin: CORS does not apply.'),
    ok: l('O servidor autorizou esta origem, o método e os cabeçalhos.', 'The server allowed this origin, the method and the headers.'),
    origin: l('O servidor não autorizou esta origem.', 'The server did not allow this origin.'),
    'wildcard-credentials': l('"*" não é aceito com cookies: o servidor precisa informar a origem exata.', '"*" is not accepted with cookies: the server must name the exact origin.'),
    credentials: l('A requisição leva cookies, mas o servidor não enviou Access-Control-Allow-Credentials.', 'The request carries cookies, but the server did not send Access-Control-Allow-Credentials.'),
    method: l('Método não autorizado no preflight:', 'Method not allowed in the preflight:'),
    header: l('Cabeçalho não autorizado no preflight:', 'Header not allowed in the preflight:'),
  });
  readonly t = labPairs({
    title: l('CORS', 'CORS'),
    intro: l('Monte uma requisição e a política do servidor e veja a decisão que o navegador tomaria. Nenhuma requisição é enviada.', 'Build a request and the server policy and see the decision the browser would make. No request is sent.'),
    pOk: l('Caso correto', 'Correct case'),
    pSimple: l('Requisição simples', 'Simple request'),
    pOrigin: l('Origem não autorizada', 'Origin not allowed'),
    pWildcard: l('"*" com cookies', '"*" with cookies'),
    pMethod: l('Método bloqueado', 'Blocked method'),
    request: l('Requisição', 'Request'),
    page: l('Origem da página', 'Page origin'),
    badOrigin: l('Informe uma origem válida, como https://app.exemplo.test (sem caminho).', 'Enter a valid origin, such as https://app.exemplo.test (no path).'),
    api: l('API chamada', 'API being called'),
    method: l('Método', 'Method'),
    custom: l('Enviar cabeçalho próprio', 'Send a custom header'),
    cookies: l('Enviar cookies (credentials)', 'Send cookies (credentials)'),
    policy: l('Política do servidor', 'Server policy'),
    allowed: l('Origem permitida', 'Allowed origin'),
    noOrigin: l('nenhuma', 'none'),
    any: l('qualquer', 'any'),
    methods: l('Métodos permitidos', 'Allowed methods'),
    headers: l('Cabeçalhos permitidos', 'Allowed headers'),
    creds: l('Permitir credenciais', 'Allow credentials'),
    released: l('Liberado.', 'Released.'),
    blocked: l('Bloqueado pelo navegador.', 'Blocked by the browser.'),
    reached: l('Atenção: a requisição chegou ao servidor e foi processada. O navegador só impediu a página de ler a resposta.', 'Note: the request reached the server and was processed. The browser only kept the page from reading the response.'),
    preflight: l('Preflight (OPTIONS)', 'Preflight (OPTIONS)'),
    main: l('Requisição principal', 'Main request'),
    sent: l('Enviado', 'Sent'),
    received: l('Recebido', 'Received'),
    c1: l('CORS protege o usuário do navegador, não a API: curl e outros servidores não passam por ele.', "CORS protects the browser's user, not the API: curl and other servers do not go through it."),
    c2: l('O preflight acontece quando o método, o Content-Type ou um cabeçalho fogem do que um formulário HTML poderia enviar.', 'The preflight happens when the method, the Content-Type or a header go beyond what an HTML form could send.'),
    c3: l('Simplificação: aqui a API não devolve Max-Age nem expõe cabeçalhos extras.', 'Simplification: here the API returns no Max-Age and exposes no extra headers.'),
  });

  edit(change: Partial<CorsRequest>): void {
    this.request.update((r) => ({ ...r, ...change }));
  }

  setOrigin(text: string): void {
    this.origin.set(text);
    const origin = parseOrigin(text);
    if (origin) this.edit({ pageOrigin: origin });
  }

  setOrigins(value: string): void {
    this.policy.update((p) => ({ ...p, origins: value ? [value] : [] }));
  }

  toggle(list: 'methods' | 'headers', value: string): void {
    this.policy.update((p) => ({ ...p, [list]: p[list].includes(value) ? p[list].filter((x) => x !== value) : [...p[list], value] }));
  }

  preset(id: (typeof this.presets)[number]['id']): void {
    this.request.set(id === 'pSimple' ? { ...REQUEST, method: 'GET', credentials: false } : id === 'pMethod' ? { ...REQUEST, method: 'DELETE' } : REQUEST);
    this.policy.set(id === 'pOrigin' ? { ...POLICY, origins: ['https://www.exemplo.test'] } : id === 'pWildcard' ? { ...POLICY, origins: ['*'] } : POLICY);
    this.origin.set(this.request().pageOrigin);
  }
}
