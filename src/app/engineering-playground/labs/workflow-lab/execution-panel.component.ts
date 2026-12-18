import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { labPairs } from '../../shared/lab-text';
import { ANALYSTS } from './distribution';
import { HistoryEntry, HumanTask, isOpen } from './engine';
import { TeamBoardComponent } from './team-board.component';
import { VariablesEditorComponent } from './variables-editor.component';
import { WorkflowSession } from './workflow-session';
import { HISTORY_TEXT, INCIDENT_TEXT, PRIORITY_NAMES, STATUS_NAMES, TOKEN_NAMES, WF_TEXT, formatMinutes } from './workflow.content';

/** Detalhes da execução: tarefas, instância selecionada, equipe e histórico */
@Component({
  selector: 'app-execution-panel',
  imports: [TeamBoardComponent, VariablesEditorComponent],
  template: `
    @let t = this.t();
    @let s = session();
    <section class="lab-panel" [class.lab-hot]="hot() === 'tasks'" [attr.aria-label]="t.tasks">
      <h2 class="lab-h">{{ t.tasks }}</h2>
      <ul class="xp-tasks">
        @for (x of open(); track x.id) {
          <li>
            <span><strong>#{{ x.instance }} {{ x.name }}</strong><span class="lab-note">{{ analyst(x) }} · {{ i18n.t(priorities[x.priority]) }} · {{ minutes(x.minutes) }}@if (x.state === 'progress') { · {{ t.inProgress }}}</span></span>
            <span class="lab-row">
              @if (x.decision) {
                <button type="button" class="btn-x btn-primary-x" [attr.aria-label]="t.approve + ': #' + x.instance + ' ' + x.name" (click)="complete(x, true)">{{ t.approve }}</button>
                <button type="button" class="btn-x btn-ghost-x" [attr.aria-label]="t.reject + ': #' + x.instance + ' ' + x.name" (click)="complete(x, false)">{{ t.reject }}</button>
              } @else {
                <button type="button" class="btn-x btn-primary-x" [attr.aria-label]="t.complete + ': #' + x.instance + ' ' + x.name" (click)="complete(x)">{{ t.complete }}</button>
              }
            </span>
          </li>
        } @empty {<li class="lab-note">{{ t.noTasks }}</li>}
      </ul>
    </section>

    <section class="lab-panel" [class.lab-hot]="hot() === 'instance'" [attr.aria-label]="t.instance">
      <h2 class="lab-h">{{ t.instance }}</h2>
      @if (instance(); as i) {
        <label class="lab-field">{{ t.instances }}
          <select (change)="s.selected.set(+$any($event.target).value)">@for (x of instances(); track x.id) {<option [value]="x.id" [selected]="x.id === i.id">#{{ x.id }} · {{ i18n.t(status[x.status]) }} · {{ t.priority }}: {{ i18n.t(priorities[x.priority]) }}</option>}</select>
        </label>
        <p class="lab-note">{{ t.state }}: <strong>{{ i18n.t(status[i.status]) }}</strong></p>
        @if (i.incident; as e) {<p class="lab-error">{{ i18n.t(incidents[e.code]) }} <span class="lab-mono">{{ e.detail }}</span></p>}
        @if (i.tokens.length) {
          <h3 class="lab-sub">{{ t.tokens }}</h3>
          <ul class="lab-list">@for (k of i.tokens; track k.id) {<li>{{ nodeName(k.node) }}: {{ i18n.t(tokens[k.state]) }}@if (k.state === 'timer') { ({{ minutes(k.dueAt! - clock()) }})}</li>}</ul>
        }
        <h3 class="lab-sub">{{ t.variables }}</h3>
        <app-variables-editor [variables]="i.variables" [disabled]="!isOpen(i)" (set)="s.setVariable(i.id, $event.name, $event.value)"></app-variables-editor>
        <div class="lab-row">
          @if (i.status === 'incident') {<button type="button" class="btn-x btn-primary-x" (click)="retry(i.id)">{{ t.retry }}</button>}
          <button type="button" class="btn-x btn-ghost-x" [disabled]="!isOpen(i)" (click)="cancel(i.id)">{{ t.cancelInstance }}</button>
        </div>
      } @else {<p class="lab-note">{{ t.notStarted }}</p>}
    </section>

    <section class="lab-panel xp-wide" [attr.aria-label]="t.team"><app-team-board [tasks]="tasks()"></app-team-board></section>

    <section class="lab-panel xp-wide" [class.lab-hot]="hot() === 'history'" [attr.aria-label]="t.history">
      <h2 class="lab-h">{{ t.history }}</h2>
      <div class="lab-scroll xp-history" tabindex="0" role="region" [attr.aria-label]="t.history">
        <ol>
          @for (h of history(); track h.n) {
            <li [class.xp-bad]="h.kind === 'incident' || h.kind === 'job-retry'"><span class="lab-mono">{{ minutes(h.at) }} · #{{ h.instance }}</span> <strong>{{ i18n.t(events[h.kind]) }}</strong>@if (h.node) {: {{ nodeName(h.node) }}}@if (h.detail) {<span class="lab-mono xp-detail">{{ h.detail }}</span>}</li>
          } @empty {<li class="lab-note">{{ t.noHistory }}</li>}
        </ol>
      </div>
    </section>
  `,
  styles: `
    :host{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;align-items:start;min-width:0}
    .xp-wide{grid-column:1/-1}
    @media (max-width:760px){:host{grid-template-columns:minmax(0,1fr)}}
    .xp-tasks{display:grid;gap:10px;max-height:420px;margin:0;padding:0 4px 0 0;overflow:auto;list-style:none}
    .xp-tasks li{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;padding-bottom:10px;border-bottom:1px solid var(--border)}
    .xp-tasks .lab-note{display:block}
    .xp-history{max-height:320px}
    .xp-history ol{display:grid;gap:6px;margin:0;padding:0;list-style:none;font-size:.88rem}
    .xp-history .lab-mono{margin-right:6px;color:var(--text-soft)}
    .xp-history strong+.lab-mono{margin-left:6px}
    .xp-detail{margin-left:8px}
    .xp-bad strong{color:var(--danger)}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExecutionPanelComponent {
  readonly i18n = inject(I18nService);
  readonly t = labPairs(WF_TEXT);
  readonly session = input.required<WorkflowSession>();
  readonly hot = input<string | null>(null);

  readonly priorities = PRIORITY_NAMES;
  readonly status = STATUS_NAMES;
  readonly tokens = TOKEN_NAMES;
  readonly incidents = INCIDENT_TEXT;
  readonly events = HISTORY_TEXT;
  readonly minutes = formatMinutes;
  readonly isOpen = isOpen;

  /** O motor muda os próprios objetos: cada versão produz listas novas para a tela */
  private readonly snapshot = computed(() => {
    this.session().version();
    const e = this.session().engine();
    return { clock: e?.clock ?? 0, tasks: [...(e?.tasks ?? [])], instances: (e?.instances ?? []).map((i) => ({ ...i, tokens: i.tokens.map((x) => ({ ...x })) })), history: (e?.history ?? []).slice(-150).reverse() as HistoryEntry[] };
  });
  readonly clock = computed(() => this.snapshot().clock);
  readonly tasks = computed(() => this.snapshot().tasks);
  readonly instances = computed(() => this.snapshot().instances);
  readonly history = computed(() => this.snapshot().history);
  readonly open = computed(() => this.tasks().filter((x) => x.state === 'progress' || x.state === 'pending').map((x) => ({ ...x })));
  readonly instance = computed(() => this.instances().find((i) => i.id === this.session().selected()) ?? this.instances()[0] ?? null);

  nodeName(id: string): string {
    return this.session().engine()?.def.nodes.get(id)?.name ?? id;
  }

  analyst(task: HumanTask): string {
    return ANALYSTS.find((a) => a.id === task.analyst)!.name;
  }

  complete(task: HumanTask, approved?: boolean): void {
    this.session().act((e) => e.completeTask(task.id, approved));
  }

  retry(id: number): void {
    this.session().act((e) => e.retry(id));
  }

  cancel(id: number): void {
    this.session().act((e) => e.cancel(id));
  }
}
