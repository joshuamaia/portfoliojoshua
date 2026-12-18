import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { l } from '../../../lab.model';
import { labPairs } from '../../../shared/lab-text';
import { StepControlsComponent } from '../../../shared/step-controls.component';
import { StepPlayer } from '../../../shared/step-player';
import { createVerifier } from '../crypto.core';
import { Actor, FlowMessage, FlowStep, runFlow } from '../oauth';

const COL = 130;
const ROW = 46;
const TOP = 48;

@Component({
  selector: 'app-sec-oauth',
  imports: [StepControlsComponent],
  template: `
    @let t = this.t();
    <section class="lab-panel" [attr.aria-label]="t.title">
      <h2 class="lab-h">{{ t.title }}</h2>
      <p class="lab-note">{{ t.intro }}</p>
      <div class="oa-checks">
        <label><input type="checkbox" [checked]="pkce()" (change)="pkce.set($any($event.target).checked); start()" /> {{ t.pkce }}</label>
        <label><input type="checkbox" [checked]="attack()" (change)="attack.set($any($event.target).checked); start()" /> {{ t.attack }}</label>
      </div>
      <app-step-controls [player]="player" (reset)="start()"></app-step-controls>
      <div class="lab-scroll" tabindex="0" role="region" [attr.aria-label]="t.diagram">
        <svg [attr.viewBox]="'0 0 ' + width() + ' ' + height()" role="img" [attr.aria-label]="t.diagram" [style.min-width.px]="width() * 0.82">
          <defs><marker id="oa-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" class="oa-head" /></marker></defs>
          @for (a of actors(); track a.id) {
            <line [attr.x1]="a.x" [attr.x2]="a.x" y1="34" [attr.y2]="height()" class="oa-life" />
            <rect [attr.x]="a.x - 60" y="4" width="120" height="30" rx="6" [class.oa-bad]="a.id === 'attacker'" />
            <text [attr.x]="a.x" y="23" class="oa-actor">{{ actorNames()[a.id] }}</text>
          }
          @for (m of arrows(); track m.n) {
            <text [attr.x]="(m.x1 + m.x2) / 2" [attr.y]="m.y - 6" class="oa-label" [class.oa-badtext]="m.bad">{{ m.n }}. {{ steps()[m.step] }}</text>
            <line [attr.x1]="m.x1" [attr.x2]="m.x2" [attr.y1]="m.y" [attr.y2]="m.y" class="oa-msg" [class.oa-bad]="m.bad" [class.oa-now]="m.n === player.index()" marker-end="url(#oa-arrow)" />
          }
        </svg>
      </div>
      @if (current(); as m) {
        <div class="oa-detail" aria-live="polite">
          <h3 class="lab-sub">{{ player.index() }}. {{ actorNames()[m.from] }} → {{ actorNames()[m.to] }}: {{ steps()[m.step] }}</h3>
          <p class="lab-note">{{ explain()[m.step] }}</p>
          @if (m.data.length) {<pre class="lab-code" tabindex="0">{{ m.data.join('\n') }}</pre>}
        </div>
      }
      @if (player.done() && attack()) {<p [class]="stolen() ? 'lab-error' : 'lab-ok'" role="status">{{ stolen() ? t.stolen : t.safe }}</p>}
      <dl class="oa-roles">@for (a of ['owner', 'client', 'auth', 'resource']; track a) {<div><dt>{{ $any(actorNames())[a] }}</dt><dd>{{ $any(roles())[a] }}</dd></div>}</dl>
      <p class="lab-note">{{ t.note }}</p>
    </section>
  `,
  styles: `
    .oa-checks{display:flex;flex-wrap:wrap;gap:8px 20px;font-size:.92rem}
    .oa-checks input{width:18px;height:18px;vertical-align:-3px}
    svg{display:block;width:100%;height:auto}
    rect{fill:var(--surface-2);stroke:var(--accent);stroke-width:1.5}
    text{text-anchor:middle;font:11px var(--font);fill:var(--text)}
    .oa-actor{font-weight:700;fill:var(--heading)}
    .oa-life{stroke:var(--border-strong);stroke-dasharray:4 4}
    .oa-msg{stroke:var(--text-soft);stroke-width:2}
    .oa-now{stroke:var(--accent);stroke-width:3}
    .oa-bad{stroke:var(--danger)}
    .oa-badtext{fill:var(--danger);font-weight:700}
    .oa-head{fill:var(--text-soft)}
    .oa-detail{display:grid;gap:6px}
    .oa-roles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:10px;margin:0;font-size:.88rem}
    .oa-roles dt{font-weight:700;color:var(--heading)}
    .oa-roles dd{margin:0}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OauthComponent {
  readonly pkce = signal(true);
  readonly attack = signal(false);
  readonly messages = signal<FlowMessage[]>([]);
  readonly player = new StepPlayer(() => {}, inject(DestroyRef));
  readonly current = computed(() => this.messages()[this.player.index() - 1] ?? null);
  readonly stolen = computed(() => this.messages().some((m) => m.step === 'issued' && m.to === 'attacker'));
  readonly actors = computed(() => ((this.attack() ? ['owner', 'client', 'attacker', 'auth', 'resource'] : ['owner', 'client', 'auth', 'resource']) as Actor[]).map((id, i) => ({ id, x: 66 + i * COL })));
  readonly width = computed(() => 132 + (this.actors().length - 1) * COL);
  readonly height = computed(() => TOP + this.messages().length * ROW + 10);
  readonly arrows = computed(() => {
    const x = new Map(this.actors().map((a) => [a.id, a.x]));
    return this.messages()
      .slice(0, this.player.index())
      .map((m, i) => ({ n: i + 1, step: m.step, bad: m.bad, x1: x.get(m.from)!, x2: x.get(m.to)!, y: TOP + i * ROW + 22 }));
  });
  private turn = 0;

  readonly actorNames = labPairs<Actor>({ owner: l('Usuário', 'User'), client: l('Aplicação', 'Application'), auth: l('Autorização', 'Authorization'), resource: l('API', 'API'), attacker: l('Atacante', 'Attacker') });
  readonly roles = labPairs({
    owner: l('Resource Owner: dono dos dados, quem autoriza.', 'Resource Owner: owns the data and grants access.'),
    client: l('Client: aplicação que quer acessar a API em nome do usuário.', "Client: the application that wants to access the API on the user's behalf."),
    auth: l('Authorization Server: autentica o usuário e emite os tokens.', 'Authorization Server: authenticates the user and issues the tokens.'),
    resource: l('Resource Server: API que guarda os dados e confere o token.', 'Resource Server: the API that holds the data and checks the token.'),
  });
  readonly steps = labPairs<FlowStep>({
    start: l('Clica em entrar', 'Clicks sign in'),
    authorize: l('Pede autorização', 'Requests authorization'),
    login: l('Autentica e consente', 'Signs in and consents'),
    redirect: l('Devolve o código', 'Returns the code'),
    stolen: l('Usa o código roubado', 'Uses the stolen code'),
    token: l('Troca o código', 'Exchanges the code'),
    issued: l('Entrega os tokens', 'Issues the tokens'),
    denied: l('Recusa', 'Refuses'),
    resource: l('Chama a API', 'Calls the API'),
    refresh: l('Renova o acesso', 'Renews access'),
  });
  readonly explain = labPairs<FlowStep>({
    start: l('A aplicação nunca vê a senha: ela envia o usuário ao servidor de autorização.', 'The application never sees the password: it sends the user to the authorization server.'),
    authorize: l('O navegador é redirecionado com o cliente, o escopo e um state aleatório, que protege contra requisições forjadas. Com PKCE, vai também o code_challenge.', 'The browser is redirected with the client, the scope and a random state, which protects against forged requests. With PKCE, the code_challenge goes along.'),
    login: l('O usuário entra e aprova o escopo pedido, direto no servidor de autorização.', 'The user signs in and approves the requested scope, directly on the authorization server.'),
    redirect: l('O código vale 60 s e só pode ser usado uma vez. Ele passa pelo navegador, por isso pode ser interceptado.', 'The code is valid for 60 s and can be used only once. It goes through the browser, so it can be intercepted.'),
    stolen: l('O atacante interceptou o código e tenta trocá-lo antes da aplicação.', 'The attacker intercepted the code and tries to exchange it before the application does.'),
    token: l('A aplicação envia o código. Com PKCE, envia o code_verifier, que prova ser ela quem começou o fluxo.', 'The application sends the code. With PKCE, it sends the code_verifier, which proves it started the flow.'),
    issued: l('O access token é curto (5 min). O refresh token serve para pedir outro.', 'The access token is short-lived (5 min). The refresh token is used to request another one.'),
    denied: l('O servidor não libera tokens: código já usado, expirado ou sem o verifier correto.', 'The server issues no tokens: the code was already used, expired or came without the right verifier.'),
    resource: l('A API confere o token antes de responder.', 'The API checks the token before answering.'),
    refresh: l('Cada refresh token vale uma vez (rotação): se for reutilizado, é sinal de roubo.', 'Each refresh token works once (rotation): reusing one is a sign of theft.'),
  });
  readonly t = labPairs({
    title: l('OAuth 2.0: Authorization Code + PKCE', 'OAuth 2.0: Authorization Code + PKCE'),
    intro: l('Acompanhe o fluxo mensagem a mensagem. Depois, ligue o atacante com e sem PKCE.', 'Follow the flow message by message. Then turn on the attacker, with and without PKCE.'),
    pkce: l('Usar PKCE', 'Use PKCE'),
    attack: l('Atacante intercepta o código', 'Attacker intercepts the code'),
    diagram: l('Diagrama de sequência do fluxo', 'Sequence diagram of the flow'),
    stolen: l('Sem PKCE, o atacante trocou o código por tokens e acessou a API. A aplicação legítima foi recusada, porque o código já tinha sido usado.', 'Without PKCE, the attacker exchanged the code for tokens and accessed the API. The legitimate application was refused, because the code had already been used.'),
    safe: l('Com PKCE, o código roubado não serviu: falta o verifier, que nunca saiu da aplicação.', 'With PKCE, the stolen code was useless: it lacks the verifier, which never left the application.'),
    note: l('Todos os participantes são simulados nesta página, sem provedor externo. O code_challenge é um SHA-256 real.', 'All participants are simulated on this page, with no external provider. The code_challenge is a real SHA-256.'),
  });

  constructor() {
    this.player.speed.set(2);
    void this.start();
  }

  async start(): Promise<void> {
    const turn = ++this.turn;
    const messages = await runFlow({ pkce: this.pkce(), attack: this.attack() }, createVerifier());
    if (turn !== this.turn) return;
    this.messages.set(messages);
    this.player.load(messages.length);
  }
}
