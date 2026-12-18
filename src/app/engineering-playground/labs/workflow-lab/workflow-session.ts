import { computed, signal } from '@angular/core';
import { rng } from '../architecture-lab/sim.parts';
import { Scenario, buildXml } from './bpmn-builder';
import { BpmnImportError, ImportErrorCode, parseBpmn } from './bpmn-parser';
import { Strategy } from './distribution';
import { ENGINE_LIMITS, EngineOptions, WorkflowEngine, isOpen } from './engine';
import { BLANK, SCENARIOS } from './scenarios';
import { validate } from './validator';
import { Issue, Priority, ProcessDef, Value, Variables } from './workflow.model';

export interface Model {
  /** Cenário de origem; null para importados, salvos e novos */
  scenario: string | null;
  name: string;
  xml: string;
  variables: Variables;
}

export const SPEEDS = [1, 2, 5, 10] as const;
export const FAILURE_RATES = [0, 0.1, 0.3, 0.6] as const;
const STEP_MS = 900;

interface Parsed {
  def: ProcessDef | null;
  issues: Issue[];
  error: ImportErrorCode | null;
}

function parse(xml: string): Parsed {
  try {
    const { def, issues } = parseBpmn(xml);
    return { def, issues: [...issues, ...validate(def)], error: null };
  } catch (e) {
    return { def: null, issues: [], error: e instanceof BpmnImportError ? e.code : 'malformed' };
  }
}

/** Estado do laboratório: modelo aberto, validação e execução. Não depende de tela nem do bpmn-js. */
export class WorkflowSession {
  readonly model = signal<Model>({ scenario: null, name: '', xml: '', variables: {} });
  /** Muda só quando outro modelo é aberto (o editor recarrega o diagrama) */
  readonly opened = signal(0);
  readonly dirty = signal(false);
  /** Modelo editado que foi substituído por outro: pode ser recuperado */
  readonly stash = signal<Model | null>(null);
  readonly parsed = computed(() => parse(this.model().xml));
  readonly errors = computed(() => this.parsed().issues.filter((i) => i.level === 'error'));
  readonly valid = computed(() => !!this.parsed().def && !this.errors().length);

  readonly options = signal<EngineOptions>({ strategy: 'least-loaded', autoAnalysts: false, failureRate: 0 });
  readonly speed = signal<number>(1);
  readonly engine = signal<WorkflowEngine | null>(null);
  /** Muda a cada evento: o motor altera os próprios objetos */
  readonly version = signal(0);
  /** XML usado pela execução atual (o editor pode já ter mudado) */
  readonly runningXml = signal<string | null>(null);
  readonly stale = computed(() => this.runningXml() !== null && this.runningXml() !== this.model().xml);
  readonly playing = signal(false);
  readonly selected = signal(1);
  readonly shownXml = computed(() => this.runningXml() ?? this.model().xml);

  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly lang: () => 'pt' | 'en') {}

  // ---------- Modelo ----------

  openScenario(id: string): void {
    const scenario = SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
    this.open(this.fromScenario(scenario));
  }

  openBlank(): void {
    this.open({ ...this.fromScenario(BLANK), scenario: null });
  }

  open(model: Model): void {
    if (this.dirty()) this.stash.set(this.model());
    this.stop();
    this.model.set(model);
    this.dirty.set(false);
    this.opened.update((n) => n + 1);
  }

  /** Abre um arquivo do visitante; devolve o motivo quando ele é recusado */
  import(xml: string, name: string): ImportErrorCode | null {
    const { error } = parse(xml);
    if (!error) this.open({ scenario: null, name: name.slice(0, 60), xml, variables: {} });
    return error;
  }

  restoreStash(): void {
    const model = this.stash();
    if (!model) return;
    this.dirty.set(false);
    this.open(model);
    this.dirty.set(true);
    this.stash.set(null);
  }

  /** Alteração feita no editor */
  edit(xml: string): void {
    if (xml === this.model().xml) return;
    this.model.update((m) => ({ ...m, xml }));
    this.dirty.set(true);
  }

  setInitial(variables: Variables): void {
    this.model.update((m) => ({ ...m, variables }));
  }

  languageChanged(): void {
    const id = this.model().scenario;
    if (id && !this.dirty() && !this.engine()) this.openScenario(id);
  }

  private fromScenario(s: Scenario): Model {
    return { scenario: s.id, name: s.name[this.lang()], xml: buildXml(s, this.lang()), variables: { ...s.variables } };
  }

  // ---------- Execução ----------

  /** Inicia instâncias (criando o motor na primeira vez). A primeira usa as variáveis exatas; as demais variam. */
  launch(count: number): number {
    const { def } = this.parsed();
    if (!def || !this.valid()) return 0;
    let engine = this.engine();
    if (!engine) {
      engine = new WorkflowEngine(def, this.options());
      this.engine.set(engine);
      this.runningXml.set(this.model().xml);
      this.selected.set(1);
    }
    let started = 0;
    for (; started < count; started++) if (!engine.start(...this.variation(engine.instances.length))) break;
    this.bump();
    return started;
  }

  private variation(index: number): [Variables, Priority] {
    const { scenario, variables } = this.model();
    const vary = SCENARIOS.find((s) => s.id === scenario)?.vary;
    if (!index) return [variables, 'normal'];
    const random = rng(index * 97);
    const out = { ...variables };
    for (const [name, [from, to]] of Object.entries(vary ?? {})) if (typeof out[name] === 'number') out[name] = Math.round(from + random() * (to - from));
    const p = random();
    return [out, p < 0.25 ? 'high' : p < 0.75 ? 'normal' : 'low'];
  }

  full(): boolean {
    return (this.engine()?.instances.length ?? 0) >= ENGINE_LIMITS.instances;
  }

  /** O relógio da tela só decide quando pedir o próximo passo ao motor */
  play(): void {
    if (!this.engine()) return;
    this.playing.set(true);
    this.schedule();
  }

  pause(): void {
    clearTimeout(this.timer);
    this.playing.set(false);
  }

  step(): boolean {
    const moved = this.engine()?.step() ?? false;
    this.bump();
    return moved;
  }

  private schedule(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const moved = this.step();
      if (this.engine()?.finished()) this.pause();
      // Sem próximo evento, espera uma ação do visitante (que chama schedule de novo)
      else if (moved) this.schedule();
    }, STEP_MS / this.speed());
  }

  /** Executa uma ação do visitante e retoma a reprodução, se estava aguardando */
  act(action: (engine: WorkflowEngine) => unknown): void {
    const engine = this.engine();
    if (!engine) return;
    action(engine);
    this.bump();
    if (this.playing()) this.schedule();
  }

  setOptions(patch: Partial<EngineOptions>): void {
    this.options.update((o) => ({ ...o, ...patch }));
    this.act((e) => (e.options = this.options()));
  }

  setVariable(instance: number, name: string, value: Value): void {
    this.act((e) => e.setVariable(instance, name, value));
  }

  cancelAll(): void {
    this.act((e) => e.instances.filter(isOpen).forEach((i) => e.cancel(i.id)));
  }

  /** Descarta a execução; a próxima usa o modelo atual */
  stop(): void {
    this.pause();
    this.engine.set(null);
    this.runningXml.set(null);
    this.bump();
  }

  restart(): void {
    const count = this.engine()?.instances.length ?? 1;
    this.stop();
    this.launch(count);
  }

  setStrategy(strategy: Strategy): void {
    this.setOptions({ strategy });
  }

  private bump(): void {
    this.version.update((v) => v + 1);
  }
}
