import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { labPairs } from '../../shared/lab-text';
import { BEHAVIORS, BEHAVIOR_IDS } from './behaviors';
import type { BpmnDiagram, ElementInfo } from './bpmn-diagram';
import { KIND_NAMES, NODE_NAMES, PRIORITY_NAMES, SPECIALTY_NAMES, WF_TEXT } from './workflow.content';
import { NODE_TYPES, NodeType, PRIORITIES, ProcessDef, SPECIALTIES } from './workflow.model';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

/** Propriedades do elemento e edição sem arrastar: adicionar, conectar, renomear e remover */
@Component({
  selector: 'app-element-panel',
  imports: [NumberValueDirective],
  template: `
    @let t = this.t();
    @let n = node();
    @let f = flow();
    @let d = diagram();
    <h2 class="lab-h">{{ t.properties }}</h2>
    <label class="lab-field">{{ t.element }}
      <select (change)="d.select($any($event.target).value)">
        <option value="" [selected]="!info()">{{ t.none }}</option>
        @for (e of elements(); track e.id) {<option [value]="e.id" [selected]="e.id === selected()">{{ label(e) }}</option>}
      </select>
    </label>

    @if (info(); as e) {
      <p class="lab-note">{{ kindName(e.kind) }}</p>
      <label class="lab-field">{{ t.name }}<input [value]="e.name" maxlength="120" (change)="d.rename(e.id, $any($event.target).value)" /></label>

      @if (n && n.type === 'service') {
        <label class="lab-field">{{ t.behavior }}
          <select (change)="sim('behavior', $any($event.target).value)">
            <option value="" [selected]="!n.behavior">{{ t.choose }}</option>
            @for (b of behaviorIds; track b) {<option [value]="b" [selected]="b === n.behavior">{{ i18n.t(behaviors[b].name) }}</option>}
          </select>
        </label>
        @if (n.behavior) {<p class="lab-note lab-mono">{{ t.reads }}: {{ behaviors[n.behavior].reads.join(', ') || '—' }} · {{ t.writes }}: {{ behaviors[n.behavior].writes.join(', ') }}</p>}
      }
      @if (n && n.type === 'script') {
        <label class="lab-field">{{ t.assign }}<textarea rows="3" [value]="n.assign ?? ''" maxlength="1000" (change)="sim('assign', $any($event.target).value)"></textarea></label>
        <p class="lab-note">{{ t.assignNote }}</p>
      }
      @if (n && (n.type === 'user' || n.type === 'manual')) {
        <label class="lab-field">{{ t.specialty }}
          <select (change)="sim('specialty', $any($event.target).value)">
            <option value="" [selected]="!n.specialty">{{ t.any }}</option>
            @for (s of specialties; track s) {<option [value]="s" [selected]="s === n.specialty">{{ i18n.t(specialtyNames[s]) }}</option>}
          </select>
        </label>
        <label class="lab-field">{{ t.priority }}
          <select (change)="sim('priority', $any($event.target).value)">
            <option value="" [selected]="!n.priority">{{ t.fromInstance }}</option>
            @for (p of priorities; track p) {<option [value]="p" [selected]="p === n.priority">{{ i18n.t(priorityNames[p]) }}</option>}
          </select>
        </label>
      }
      @if (n && n.type === 'user') {
        <label class="lab-field">{{ t.decisionVar }}<input [value]="n.decision ?? ''" maxlength="40" autocomplete="off" (change)="sim('decision', $any($event.target).value.trim())" /></label>
        <p class="lab-note">{{ t.decisionNote }}</p>
      }
      @if (n && (n.type === 'user' || n.type === 'manual' || n.type === 'service')) {
        <label class="lab-field">{{ t.minutes }}<input type="number" min="1" max="10000" [numValue]="n.minutes" (change)="setMinutes($any($event.target))" /></label>
      }
      @if (n && n.type === 'timer') {
        <label class="lab-field">{{ t.duration }}<input [value]="n.duration" maxlength="30" autocomplete="off" (change)="d.setDuration(n.id, $any($event.target).value.trim().toUpperCase())" /></label>
      }
      @if (f && conditional()) {
        <label class="ep-check"><input type="checkbox" [checked]="isDefault()" (change)="d.setDefault(f.source, $any($event.target).checked ? f.id : null)" /> {{ t.isDefault }}</label>
        @if (!isDefault()) {
          <label class="lab-field">{{ t.condition }}<input [value]="f.condition ?? ''" maxlength="200" autocomplete="off" (change)="d.setCondition(f.id, $any($event.target).value.trim())" /></label>
          <p class="lab-note">{{ t.conditionNote }}</p>
        }
      }

      @if (n && n.type !== 'end') {
        <div class="lab-row">
          <label class="lab-field ep-grow">{{ t.connectTo }}
            <select #target>@for (x of targets(); track x.id) {<option [value]="x.id">{{ label(x) }}</option>}</select>
          </label>
          <button type="button" class="btn-x btn-ghost-x" [disabled]="!targets().length" (click)="connect(target.value)">{{ t.connect }}</button>
        </div>
        @if (refused()) {<p class="lab-error" role="alert">{{ t.connectFailed }}</p>}
      }
      <button type="button" class="btn-x btn-ghost-x" (click)="d.remove(e.id)">{{ t.removeElement }}</button>
    }

    <div class="lab-row">
      <label class="lab-field ep-grow">{{ t.addType }}
        <select #type>@for (x of nodeTypes; track x) {<option [value]="x" [selected]="x === 'user'">{{ i18n.t(nodeNames[x]) }}</option>}</select>
      </label>
      <button type="button" class="btn-x btn-primary-x" (click)="add($any(type.value))">{{ t.add }}</button>
    </div>
    <p class="lab-note">{{ t.addNote }}</p>
  `,
  styles: `:host{display:grid;gap:12px;min-width:0} select,textarea{max-width:100%} .ep-grow{flex:1 1 130px} .ep-grow select{width:100%} .ep-check{display:flex;gap:8px;align-items:center;font-size:.9rem}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ElementPanelComponent {
  readonly i18n = inject(I18nService);
  readonly t = labPairs(WF_TEXT);
  readonly diagram = input.required<BpmnDiagram>();
  readonly def = input.required<ProcessDef | null>();
  readonly selected = input.required<string | null>();
  /** Muda a cada diagrama carregado */
  readonly revision = input(0);

  readonly behaviors = BEHAVIORS;
  readonly behaviorIds = BEHAVIOR_IDS;
  readonly specialties = SPECIALTIES;
  readonly specialtyNames = SPECIALTY_NAMES;
  readonly priorities = PRIORITIES;
  readonly priorityNames = PRIORITY_NAMES;
  readonly nodeTypes = NODE_TYPES;
  readonly nodeNames = NODE_NAMES;
  readonly refused = signal(false);

  /** Recalculada a cada versão do modelo */
  readonly elements = computed<ElementInfo[]>(() => {
    this.def();
    this.revision();
    return this.diagram().elements();
  });
  readonly info = computed(() => this.elements().find((e) => e.id === this.selected()) ?? null);
  readonly node = computed(() => this.def()?.nodes.get(this.selected() ?? '') ?? null);
  readonly flow = computed(() => this.def()?.flows.get(this.selected() ?? '') ?? null);
  private readonly source = computed(() => this.def()?.nodes.get(this.flow()?.source ?? '') ?? null);
  readonly conditional = computed(() => this.source()?.type === 'exclusive' && this.source()!.outgoing.length > 1);
  readonly isDefault = computed(() => !!this.flow() && this.source()?.defaultFlow === this.flow()!.id);
  readonly targets = computed(() => this.elements().filter((e) => e.id !== this.selected() && e.kind !== 'start' && e.kind in NODE_NAMES));

  kindName(kind: ElementInfo['kind']): string {
    return this.i18n.t(kind in NODE_NAMES ? NODE_NAMES[kind as NodeType] : KIND_NAMES[kind as 'flow']);
  }

  label(e: ElementInfo): string {
    const flow = e.kind === 'flow' && this.def()?.flows.get(e.id);
    if (!flow) return `${e.name || e.id} · ${this.kindName(e.kind)}`;
    const name = (id: string) => this.def()?.nodes.get(id)?.name ?? id;
    return `${name(flow.source)} → ${name(flow.target)}${e.name ? ` (${e.name})` : ''}`;
  }

  sim(key: string, value: string): void {
    this.diagram().setSim(this.selected()!, { [key]: value || undefined });
  }

  setMinutes(field: HTMLInputElement): void {
    const minutes = Math.min(10_000, Math.max(1, Math.round(Number(field.value) || 1)));
    field.value = String(minutes);
    this.sim('minutes', String(minutes));
  }

  connect(target: string): void {
    this.refused.set(!this.diagram().connect(this.selected()!, target));
  }

  add(type: NodeType): void {
    this.diagram().append(type, this.selected());
  }
}
