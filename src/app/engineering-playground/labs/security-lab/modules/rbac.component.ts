import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { l } from '../../../lab.model';
import { labPairs } from '../../../shared/lab-text';
import { Attempt, DEFAULT_MATRIX, Matrix, PERMISSIONS, Permission, ROLES, Role, attempt, can, setPermission } from '../rbac';

interface LogEntry extends Attempt {
  role: Role;
  permission: Permission;
}

@Component({
  selector: 'app-sec-rbac',
  template: `
    @let t = this.t();
    <section class="lab-panel" [attr.aria-label]="t.title">
      <h2 class="lab-h">{{ t.title }}</h2>
      <p class="lab-note">{{ t.intro }}</p>
      <div class="lab-scroll" tabindex="0" role="region" [attr.aria-label]="t.matrix">
        <table class="lab-table">
          <caption>{{ t.matrix }}</caption>
          <thead><tr><th scope="col">{{ t.permission }}</th>@for (r of roles; track r) {<th scope="col">{{ roleNames()[r] }}</th>}</tr></thead>
          <tbody>
            @for (p of permissions; track p) {
              <tr><th scope="row">{{ names()[p] }}</th>@for (r of roles; track r) {<td><input type="checkbox" [checked]="allowed(r, p)" [attr.aria-label]="roleNames()[r] + ': ' + names()[p]" (change)="set(r, p, $any($event.target).checked)" /></td>}</tr>
            }
          </tbody>
        </table>
      </div>
      <div class="lab-row">
        <label class="lab-field">{{ t.signedAs }}
          <select (change)="role.set($any($event.target).value)">@for (r of roles; track r) {<option [value]="r" [selected]="r === role()">{{ roleNames()[r] }}</option>}</select>
        </label>
        <button type="button" class="btn-x btn-ghost-x" (click)="reset()">{{ t.reset }}</button>
      </div>
      <label class="rb-check"><input type="checkbox" [checked]="backend()" (change)="backend.set($any($event.target).checked)" /> {{ t.backend }}</label>
      <div class="lab-two">
        <div>
          <h3 class="lab-sub">{{ t.screen }}</h3>
          <p class="lab-note">{{ t.screenNote }}</p>
          <div class="rb-menu">
            @for (p of menu(); track p) {<button type="button" class="btn-x btn-ghost-x" (click)="act(p)">{{ names()[p] }}</button>} @empty {<p class="lab-note">{{ t.empty }}</p>}
          </div>
        </div>
        <div>
          <h3 class="lab-sub">{{ t.direct }}</h3>
          <p class="lab-note">{{ t.directNote }}</p>
          <div class="rb-menu">
            @for (p of hidden(); track p) {<button type="button" class="btn-x btn-ghost-x" (click)="act(p)">{{ names()[p] }}</button>} @empty {<p class="lab-note">{{ t.nothingHidden }}</p>}
          </div>
        </div>
      </div>
      <h3 class="lab-sub">{{ t.log }}</h3>
      <ol class="rb-log" aria-live="polite">
        @for (e of log(); track $index) {
          <li [class]="e.breach ? 'lab-error' : 'lab-ok'"><strong>{{ e.status }}</strong> {{ roleNames()[e.role] }} → {{ names()[e.permission] }}: {{ e.breach ? t.breach : e.status === 200 ? t.allowed : t.denied }}</li>
        } @empty {<li class="lab-note">{{ t.noLog }}</li>}
      </ol>
      <p class="lab-note">{{ t.note }}</p>
    </section>
  `,
  styles: `
    td input,.rb-check input{width:18px;height:18px;vertical-align:-3px}
    .rb-check{font-size:.92rem}
    .rb-menu{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
    .rb-menu .btn-x{min-height:38px;padding:6px 12px;font-size:.86rem}
    .rb-log{display:grid;gap:6px;margin:0;padding:0;list-style:none}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RbacComponent {
  readonly roles = ROLES;
  readonly permissions = PERMISSIONS;
  readonly matrix = signal<Matrix>(DEFAULT_MATRIX);
  readonly role = signal<Role>('operator');
  readonly backend = signal(true);
  readonly log = signal<LogEntry[]>([]);
  readonly menu = computed(() => PERMISSIONS.filter((p) => can(this.matrix(), this.role(), p)));
  readonly hidden = computed(() => PERMISSIONS.filter((p) => !can(this.matrix(), this.role(), p)));

  readonly roleNames = labPairs<Role>({ admin: l('Administrador', 'Administrator'), analyst: l('Analista', 'Analyst'), operator: l('Operador', 'Operator'), user: l('Usuário comum', 'Regular user') });
  readonly names = labPairs<Permission>({
    'dashboard.view': l('Ver painel', 'View dashboard'),
    'request.view': l('Ver solicitações', 'View requests'),
    'request.create': l('Criar solicitação', 'Create request'),
    'request.approve': l('Aprovar solicitação', 'Approve request'),
    'report.export': l('Exportar relatório', 'Export report'),
    'user.manage': l('Gerenciar usuários', 'Manage users'),
    'settings.edit': l('Alterar configurações', 'Edit settings'),
    'audit.view': l('Ver auditoria', 'View audit log'),
  });
  readonly t = labPairs({
    title: l('RBAC: acesso por papéis', 'RBAC: role-based access'),
    intro: l('Permissões pertencem a papéis, e usuários recebem papéis. Marque ou desmarque permissões e veja o efeito.', 'Permissions belong to roles, and users get roles. Check or uncheck permissions and see the effect.'),
    matrix: l('Matriz de permissões', 'Permission matrix'),
    permission: l('Permissão', 'Permission'),
    signedAs: l('Entrar como', 'Sign in as'),
    reset: l('Restaurar padrões', 'Restore defaults'),
    backend: l('O servidor também verifica a permissão', 'The server also checks the permission'),
    screen: l('Tela do usuário', "User's screen"),
    screenNote: l('Só aparecem as ações permitidas ao papel.', 'Only the actions allowed for the role are shown.'),
    empty: l('Nenhuma ação disponível.', 'No actions available.'),
    direct: l('Chamada direta à API', 'Direct API call'),
    directNote: l('Ações escondidas na tela, chamadas sem passar por ela.', 'Actions hidden on the screen, called without going through it.'),
    nothingHidden: l('Este papel tem todas as permissões.', 'This role has every permission.'),
    log: l('Resultado das verificações', 'Check results'),
    allowed: l('permitido', 'allowed'),
    denied: l('negado pelo servidor', 'denied by the server'),
    breach: l('executou sem permissão! Falha de controle de acesso', 'executed without permission! Access control failure'),
    noLog: l('Execute uma ação para ver a resposta.', 'Run an action to see the response.'),
    note: l('Esconder botões melhora a experiência, mas não protege: qualquer pessoa pode chamar a API. A autorização precisa acontecer no servidor. Aqui o servidor é simulado por uma função local.', 'Hiding buttons improves the experience but does not protect anything: anyone can call the API. Authorization must happen on the server. Here the server is simulated by a local function.'),
  });

  allowed(role: Role, p: Permission): boolean {
    return can(this.matrix(), role, p);
  }

  set(role: Role, p: Permission, on: boolean): void {
    this.matrix.update((m) => setPermission(m, role, p, on));
  }

  act(permission: Permission): void {
    const role = this.role();
    this.log.update((x) => [{ role, permission, ...attempt(this.matrix(), role, permission, this.backend()) }, ...x].slice(0, 6));
  }

  reset(): void {
    this.matrix.set(DEFAULT_MATRIX);
    this.backend.set(true);
    this.log.set([]);
  }
}
