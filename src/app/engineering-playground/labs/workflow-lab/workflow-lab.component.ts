import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { l } from '../../lab.model';
import { CodeRef, LabCodeComponent } from '../../shared/lab-code.component';
import { LabPageComponent } from '../../shared/lab-page.component';
import { LabStorageService, Validator, isArrayOf, isBoolean, isOneOf, isRecord } from '../../shared/lab-storage.service';
import { labPairs } from '../../shared/lab-text';
import { QuickDemo } from '../../shared/quick-demo';
import { QuickDemoComponent } from '../../shared/quick-demo.component';
import { BpmnCanvasComponent } from './bpmn-canvas.component';
import type { BpmnDiagram, Highlight } from './bpmn-diagram';
import { ImportErrorCode, LIMITS } from './bpmn-parser';
import { STRATEGIES, Strategy } from './distribution';
import { ElementPanelComponent } from './element-panel.component';
import { indicators } from './engine';
import { ExecutionPanelComponent } from './execution-panel.component';
import { SCENARIOS } from './scenarios';
import { VariablesEditorComponent } from './variables-editor.component';
import { SNIPPETS } from './workflow-lab.snippets';
import { FAILURE_RATES, SPEEDS, WorkflowSession } from './workflow-session';
import { IMPORT_TEXT, ISSUE_TEXT, STRATEGY_NAMES, SUBSET, WF_TEXT, WORKFLOW_GUIDE, formatMinutes } from './workflow.content';
import { Value, Variables } from './workflow.model';

const LAB = 'workflow';
const MAX_SAVED = 5;

interface SavedModel {
  name: string;
  xml: string;
  variables: Variables;
}
interface Prefs {
  strategy: Strategy;
  auto: boolean;
  speed: number;
}

const isValue = (v: unknown): v is Value => typeof v === 'boolean' || typeof v === 'string' || Number.isFinite(v);
const isSaved: Validator<SavedModel> = (v): v is SavedModel =>
  isRecord(v) && typeof v['name'] === 'string' && v['name'].length <= 60 && typeof v['xml'] === 'string' && v['xml'].length <= LIMITS.bytes && isRecord(v['variables']) && Object.values(v['variables']).every(isValue);
const isPrefs: Validator<Prefs> = (v): v is Prefs => isRecord(v) && isOneOf(STRATEGIES)(v['strategy']) && isBoolean(v['auto']) && SPEEDS.some((s) => s === v['speed']);

@Component({
  selector: 'app-workflow-lab',
  imports: [LabPageComponent, LabCodeComponent, QuickDemoComponent, BpmnCanvasComponent, ElementPanelComponent, ExecutionPanelComponent, VariablesEditorComponent],
  templateUrl: './workflow-lab.component.html',
  styleUrl: './workflow-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkflowLabComponent {
  readonly i18n = inject(I18nService);
  private readonly storage = inject(LabStorageService);
  readonly t = labPairs(WF_TEXT);
  readonly guide = WORKFLOW_GUIDE;
  readonly snippets = SNIPPETS;
  readonly scenarios = SCENARIOS;
  readonly strategies = STRATEGIES;
  readonly strategyNames = STRATEGY_NAMES;
  readonly speeds = SPEEDS;
  readonly rates = FAILURE_RATES;
  readonly subset = SUBSET;
  readonly issueText = ISSUE_TEXT;
  readonly importText = IMPORT_TEXT;
  readonly minutes = formatMinutes;
  readonly counts = [1, 3, 6, 10];
  readonly code: CodeRef[] = [
    { id: 'engine-step', title: l('Um evento por vez', 'One event at a time') },
    { id: 'gateways', title: l('Gateways e tokens', 'Gateways and tokens') },
    { id: 'expression', title: l('Expressões sem eval', 'Expressions without eval') },
    { id: 'distribution', title: l('Distribuição das tarefas', 'Task distribution') },
    { id: 'import', title: l('Importação segura', 'Safe import') },
    { id: 'lazy-bpmn', title: l('bpmn-js sob demanda', 'bpmn-js on demand') },
  ];

  readonly session = new WorkflowSession(() => (this.i18n.lang() === 'en' ? 'en' : 'pt'));
  readonly mode = signal<'run' | 'edit'>('run');
  /** O editor é maior que o visualizador: só é baixado na primeira visita à aba Modelar */
  readonly editorOpened = signal(false);
  readonly editor = signal<BpmnDiagram | null>(null);
  readonly loads = signal(0);
  readonly selectedElement = signal<string | null>(null);
  readonly count = signal(1);
  readonly importError = signal<ImportErrorCode | null>(null);
  readonly saved = signal<SavedModel[]>(this.storage.read(LAB, 'models', isArrayOf(isSaved, MAX_SAVED), []));
  readonly saveFailed = signal(false);
  private readonly runCanvas = viewChild<BpmnCanvasComponent>('runCanvas');
  private readonly editCanvas = viewChild<BpmnCanvasComponent>('editCanvas');

  readonly scenario = computed(() => SCENARIOS.find((s) => s.id === this.session.model().scenario) ?? null);
  readonly stats = computed(() => {
    this.session.version();
    const engine = this.session.engine();
    return engine && { ...indicators(engine), clock: engine.clock, finished: engine.finished(), failNext: engine.failNext, jobs: engine.jobs.filter((j) => ['queued', 'running', 'retry'].includes(j.state)).length, waiting: !engine.finished() && this.onlyPeople() };
  });
  readonly highlight = computed<Highlight>(() => {
    this.session.version();
    const engine = this.session.engine();
    const tokens = new Map<string, number>();
    const incidents = new Set<string>();
    for (const i of engine?.instances ?? []) {
      for (const k of i.tokens) {
        tokens.set(k.node, (tokens.get(k.node) ?? 0) + 1);
        if (k.state === 'incident') incidents.add(k.node);
      }
    }
    const current = engine?.instances.find((i) => i.id === this.session.selected());
    return { tokens, incidents, visited: new Set(current?.visited), flows: new Set(current?.flows) };
  });

  readonly quick = new QuickDemo(
    {
      title: l('Aprovação de documento', 'Document approval'),
      intro: l('Um token percorre o processo, espera uma pessoa e segue o caminho da decisão.', 'A token goes through the process, waits for a person and follows the path of the decision.'),
      steps: [
        { hot: 'diagram', ms: 6500, text: l('O processo começa com um token no início. A contagem mostra onde ele está.', 'The process starts with one token at the start. The count shows where it is.'), run: () => this.demoStart() },
        { hot: 'diagram', ms: 6500, text: l('O serviço simulado validou o documento. O primeiro gateway leu complete = true e seguiu por “Sim”.', 'The simulated service validated the document. The first gateway read complete = true and followed “Yes”.'), run: () => this.demoAdvance() },
        { hot: 'tasks', ms: 7000, text: l('A User Task para o processo até alguém decidir. Ela já está na fila de um analista.', 'The User Task stops the process until someone decides. It is already in the queue of an analyst.') },
        { hot: 'instance', ms: 6500, text: l('Aprovamos: a tarefa gravou approved = true nas variáveis.', 'We approved it: the task wrote approved = true to the variables.'), run: () => this.demoApprove() },
        { hot: 'diagram', ms: 6500, text: l('O Exclusive Gateway avaliou a condição e escolheu um só caminho, em verde.', 'The Exclusive Gateway evaluated the condition and chose a single path, in green.'), run: () => this.demoAdvance() },
        { hot: 'history', ms: 6500, text: l('Sem tokens restantes, a instância terminou. Cada evento ficou no histórico.', 'With no tokens left, the instance finished. Every event is in the history.'), run: () => this.demoCatchUp() },
      ],
      conclusion: l('O processo é dirigido por tokens e dados: a mesma definição, com outra decisão, seguiria para “Documento recusado”.', 'The process is driven by tokens and data: the same definition, with another decision, would go to “Document rejected”.'),
    },
    inject(DestroyRef),
    () => this.session.pause(),
  );

  constructor() {
    const prefs = this.storage.read<Prefs>(LAB, 'prefs', isPrefs, { strategy: 'least-loaded', auto: false, speed: 1 });
    this.session.setOptions({ strategy: prefs.strategy, autoAnalysts: prefs.auto });
    this.session.speed.set(prefs.speed);
    this.session.openScenario(SCENARIOS[0].id);
    effect(() => {
      this.i18n.lang();
      untracked(() => this.session.languageChanged());
    });
    inject(DestroyRef).onDestroy(() => this.session.pause());
  }

  /** Disponibilidade de desfazer/refazer, reavaliada a cada alteração do modelo */
  readonly history = computed(() => {
    this.session.model();
    const d = this.editor();
    return { undo: !!d?.canUndo(), redo: !!d?.canRedo() };
  });

  // ---------- Modelo ----------

  setMode(mode: 'run' | 'edit'): void {
    this.mode.set(mode);
    if (mode === 'edit') this.editorOpened.set(true);
    // A área escondida não tem tamanho: enquadra quando aparece
    requestAnimationFrame(() => (mode === 'edit' ? this.editCanvas() : this.runCanvas())?.diagram()?.fit());
  }

  onLoaded(diagram: BpmnDiagram): void {
    this.editor.set(diagram);
    this.selectedElement.set(null);
    this.loads.update((n) => n + 1);
  }

  async importFile(field: HTMLInputElement): Promise<void> {
    const file = field.files?.[0];
    field.value = '';
    if (!file) return;
    if (file.size > LIMITS.bytes) return this.importError.set('too-large');
    try {
      this.importError.set(this.session.import(await file.text(), file.name.replace(/\.(bpmn|xml)$/i, '')));
    } catch {
      this.importError.set('malformed');
    }
  }

  exportFile(): void {
    const { xml, name } = this.session.model();
    const url = URL.createObjectURL(new Blob([xml], { type: 'application/xml' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'processo'}.bpmn`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  saveModel(name: string): boolean {
    const { xml, variables } = this.session.model();
    const entry = { name: name.trim().slice(0, 60), xml, variables };
    const next = [...this.saved().filter((m) => m.name !== entry.name), entry];
    const ok = !!entry.name && isSaved(entry) && next.length <= MAX_SAVED && this.storage.write(LAB, 'models', next);
    this.saveFailed.set(!ok);
    if (ok) this.saved.set(next);
    return ok;
  }

  openSaved(model: SavedModel): void {
    const error = this.session.import(model.xml, model.name);
    this.importError.set(error);
    if (!error) this.session.setInitial(model.variables);
  }

  removeSaved(model: SavedModel): void {
    const next = this.saved().filter((m) => m !== model);
    this.saved.set(next);
    if (next.length) this.storage.write(LAB, 'models', next);
    else this.storage.remove(LAB, 'models');
  }

  setInitial(e: { name: string; value: Value }): void {
    this.session.setInitial({ ...this.session.model().variables, [e.name]: e.value });
  }

  goTo(id: string): void {
    this.setMode('edit');
    this.editor()?.select(id);
  }

  // ---------- Execução ----------

  start(): void {
    if (this.session.launch(this.count()) && !this.session.playing()) this.session.play();
  }

  togglePlay(): void {
    if (this.session.playing()) return this.session.pause();
    if (!this.session.engine()) this.session.launch(this.count());
    this.session.play();
  }

  setOption(patch: { strategy?: Strategy; autoAnalysts?: boolean; failureRate?: number; speed?: number }): void {
    const { speed, ...options } = patch;
    if (speed) this.session.speed.set(speed);
    this.session.setOptions(options);
    const o = this.session.options();
    this.storage.write(LAB, 'prefs', { strategy: o.strategy, auto: o.autoAnalysts, speed: this.session.speed() } satisfies Prefs);
  }

  failNext(): void {
    this.session.act((e) => (e.failNext = true));
  }

  mean(v: number | null): string {
    return v === null ? '—' : formatMinutes(v);
  }

  percent(v: number): string {
    return `${Math.round(v * 100)}%`;
  }

  /** Nenhum token pronto, serviço ou temporizador: o próximo evento depende de uma pessoa */
  private onlyPeople(): boolean {
    const engine = this.session.engine();
    return !!engine && !engine.options.autoAnalysts && engine.instances.every((i) => i.tokens.every((k) => k.state === 'task' || k.state === 'join' || k.state === 'incident')) && engine.instances.some((i) => i.tokens.some((k) => k.state === 'task'));
  }

  // ---------- Demonstração rápida ----------

  private demoStart(): void {
    this.setMode('run');
    this.session.openScenario('documents');
    this.session.setOptions({ autoAnalysts: false, failureRate: 0 });
    this.session.launch(1);
  }

  /** Avança evento a evento até o processo depender de uma pessoa ou terminar */
  private async demoAdvance(): Promise<void> {
    const engine = this.session.engine();
    while (engine && engine === this.session.engine() && this.quick.active() && this.session.step()) await new Promise((r) => setTimeout(r, 700));
  }

  /** Quem pula etapas chega aqui antes da animação: conclui o que faltava sem esperar */
  private demoCatchUp(): void {
    while (this.session.step());
  }

  private demoApprove(): void {
    this.demoCatchUp();
    this.session.act((e) => {
      const task = e.tasks.find((x) => x.state === 'progress' || x.state === 'pending');
      if (task) e.completeTask(task.id, true);
    });
  }
}
