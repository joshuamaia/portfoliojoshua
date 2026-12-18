import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { labPairs } from '../../shared/lab-text';
import { HumanTask, teamLoad } from './engine';
import { PRIORITY_NAMES, SPECIALTY_NAMES, WF_TEXT, formatMinutes } from './workflow.content';

/** Analistas fictícios: fila individual, tarefa em andamento, concluídas e carga */
@Component({
  selector: 'app-team-board',
  template: `
    @let t = this.t();
    <h2 class="lab-h">{{ t.team }}</h2>
    <div class="lab-scroll" tabindex="0" role="region" [attr.aria-label]="t.team">
      <table class="lab-table">
        <thead><tr><th scope="col">{{ t.analyst }}</th><th scope="col">{{ t.inProgress }}</th><th scope="col">{{ t.queue }}</th><th scope="col">{{ t.done }}</th><th scope="col">{{ t.load }}</th></tr></thead>
        <tbody>
          @for (a of team(); track a.id) {
            <tr>
              <th scope="row">{{ a.name }}<span class="tb-skills">{{ skills(a.specialties) }}</span></th>
              <td>{{ a.current ? short(a.current) : '—' }}</td>
              <td><strong>{{ a.queue.length }}</strong>@for (q of a.queue.slice(0, 3); track q.id) {<span class="tb-item">{{ short(q) }} · {{ i18n.t(priorities[q.priority]) }}</span>}</td>
              <td>{{ a.done }}</td>
              <td class="tb-load"><span>{{ minutes(a.openMinutes) }}</span><span class="tb-bar" aria-hidden="true"><i [style.width.%]="(a.openMinutes / max()) * 100"></i></span></td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    :host{display:grid;gap:12px;min-width:0}
    .tb-skills,.tb-item{display:block;font:400 .74rem var(--font-sans,inherit);color:var(--text-soft)}
    .tb-load{min-width:90px}
    .tb-bar{display:block;height:8px;margin-top:4px;border-radius:4px;background:var(--surface-2);overflow:hidden}
    .tb-bar i{display:block;height:100%;border-radius:4px;background:var(--accent)}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamBoardComponent {
  readonly i18n = inject(I18nService);
  readonly t = labPairs(WF_TEXT);
  readonly tasks = input.required<HumanTask[]>();
  readonly team = computed(() => teamLoad(this.tasks()));
  readonly max = computed(() => Math.max(1, ...this.team().map((a) => a.openMinutes)));
  readonly priorities = PRIORITY_NAMES;
  readonly minutes = formatMinutes;
  readonly short = (t: HumanTask): string => `#${t.instance} ${t.name}`;

  skills(ids: readonly (keyof typeof SPECIALTY_NAMES)[]): string {
    return ids.map((s) => this.i18n.t(SPECIALTY_NAMES[s])).join(', ');
  }
}
