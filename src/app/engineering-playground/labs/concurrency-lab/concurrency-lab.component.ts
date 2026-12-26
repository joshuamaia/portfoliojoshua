import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { l } from '../../lab.model';
import { CodeRef, LabCodeComponent } from '../../shared/lab-code.component';
import { LabPageComponent } from '../../shared/lab-page.component';
import { LabStorageService, Validator, isOneOf, isRecord } from '../../shared/lab-storage.service';
import { labText } from '../../shared/lab-text';
import { QuickDemo } from '../../shared/quick-demo';
import { QuickDemoComponent } from '../../shared/quick-demo.component';
import { StepControlsComponent } from '../../shared/step-controls.component';
import { StepPlayer } from '../../shared/step-player';
import { SNIPPETS } from './concurrency-lab.snippets';
import { CONCURRENCY_GUIDE, CONCURRENCY_TEXT, INFO } from './concurrency.content';
import { JAVA } from './concurrency.java';
import { SimEvent } from './kernel';
import { ParallelBenchComponent } from './parallel-bench.component';
import { Params, SCENARIO, SCENARIOS, ScenarioId, runScenario, sanitize } from './scenarios';
import { TaskTimelineComponent } from './task-timeline.component';
import { WaitGraphComponent } from './wait-graph.component';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

const LAB = 'concurrency';

interface Settings {
  scenario: ScenarioId;
  params: Params;
}

const isScenario = isOneOf(SCENARIOS);
const isSettings: Validator<Settings> = (v): v is Settings => isRecord(v) && isScenario(v['scenario']) && isRecord(v['params']) && Object.values(v['params']).every((n) => Number.isFinite(n));

@Component({
  selector: 'app-concurrency-lab',
  imports: [NumberValueDirective, LabPageComponent, LabCodeComponent, QuickDemoComponent, StepControlsComponent, TaskTimelineComponent, WaitGraphComponent, ParallelBenchComponent],
  templateUrl: './concurrency-lab.component.html',
  styleUrl: './concurrency-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConcurrencyLabComponent {
  readonly i18n = inject(I18nService);
  private readonly storage = inject(LabStorageService);
  private readonly destroyRef = inject(DestroyRef);

  readonly t = labText(CONCURRENCY_TEXT);
  readonly guide = CONCURRENCY_GUIDE;
  readonly scenarios = SCENARIOS;
  readonly info = INFO;

  readonly id = signal<ScenarioId>('race');
  readonly scenario = computed(() => SCENARIO[this.id()]);
  readonly params = signal<Params>(sanitize(SCENARIO.race, {}));
  readonly strategy = signal('none');
  readonly seed = signal(7);
  readonly comparing = signal(false);

  readonly run = computed(() => runScenario(this.id(), this.params(), this.strategy(), this.seed()));
  /** Versão sem proteção, para comparar lado a lado */
  readonly baseline = computed(() => (this.comparing() && this.protected() ? runScenario(this.id(), this.params(), this.scenario().strategies[0].id, this.seed()) : null));
  readonly protected = computed(() => this.strategy() !== this.scenario().strategies[0].id);
  readonly current = computed(() => this.scenario().strategies.find((s) => s.id === this.strategy())!);

  readonly player = new StepPlayer(() => {}, this.destroyRef);
  readonly frame = computed(() => this.run().frames[Math.min(this.player.index(), this.run().ticks) - 1] ?? null);
  readonly finished = computed(() => this.player.index() >= this.run().ticks);
  readonly metrics = computed(() => this.scenario().metrics(this.run(), this.params(), this.strategy()));
  readonly verdict = computed(() => this.scenario().verdict(this.run(), this.params(), this.strategy()));
  readonly hasSeed = computed(() => this.scenario().build(this.params(), this.strategy(), 1).policy === 'random');
  readonly events = computed(() => {
    const upTo = this.run().frames.slice(0, this.player.index());
    const out: SimEvent[] = [];
    for (let i = upTo.length - 1; i >= 0 && out.length < 14; i--) out.push(...[...upTo[i].events].reverse());
    return out.slice(0, 14);
  });
  readonly varList = computed(() => Object.entries(this.frame()?.vars ?? {}).map(([k, v]) => ({ name: this.varName(k), value: v === '' ? '—' : v })));

  /** Todas as estratégias com os mesmos parâmetros e a mesma semente */
  readonly comparison = computed(() => {
    const s = this.scenario();
    const columns = s.strategies.map((x) => ({ strategy: x, metrics: s.metrics(runScenario(s.id, this.params(), x.id, this.seed()), this.params(), x.id) }));
    return { columns, rows: columns[0].metrics.map((row, i) => ({ label: row.label, cells: columns.map((c) => c.metrics[i]) })) };
  });

  readonly codeRefs = computed<CodeRef[]>(() => [
    { id: INFO[this.id()].snippet, title: l(CONCURRENCY_TEXT['pt-BR'].tsTitle, CONCURRENCY_TEXT.en.tsTitle) },
    { id: 'java', title: l(CONCURRENCY_TEXT['pt-BR'].javaTitle, CONCURRENCY_TEXT.en.javaTitle), java: true },
  ]);
  readonly snippets = computed(() => ({ ...SNIPPETS, java: { file: 'Java', code: JAVA[this.id()] } }));
  readonly engineRefs: CodeRef[] = [
    { id: 'scheduler', title: l('Escalonador: quem executa em cada tique', 'Scheduler: who runs at each tick') },
    { id: 'wait-graph', title: l('Detecção de deadlock no grafo de espera', 'Deadlock detection in the wait-for graph') },
    { id: 'victim', title: l('Recuperação com escolha de vítima', 'Recovery by choosing a victim') },
    { id: 'parallel-worker', title: l('Web Worker da medição real', 'Web Worker of the real measurement') },
  ];
  readonly engineSnippets = SNIPPETS;

  readonly quick = new QuickDemo(
    {
      title: l('Race condition com e sem sincronização', 'Race condition with and without synchronization'),
      intro: l('Quatro tarefas somam no mesmo contador. Veja quantas atualizações se perdem e o que muda com um mutex.', 'Four tasks add to the same counter. See how many updates are lost and what a mutex changes.'),
      steps: [
        { text: l('Quatro tarefas vão somar 5 vezes cada: o total esperado é 20.', 'Four tasks will add 5 times each: the expected total is 20.'), run: () => this.preset('none'), hot: 'setup', ms: 6000 },
        { text: l('Sem sincronização, elas leem o mesmo valor. As células com "!" são gravações que apagaram outra.', 'Without synchronization, they read the same value. Cells marked "!" are writes that erased another one.'), run: () => this.player.play(), hot: 'timeline', ms: 10000 },
        { text: l('O total final é menor que 20: cada diferença é uma atualização perdida.', 'The final total is below 20: each missing unit is a lost update.'), run: () => this.player.finish(), hot: 'result', ms: 7500 },
        { text: l('Com o mutex, só uma tarefa por vez lê e grava. As demais esperam (área listrada).', 'With the mutex, only one task at a time reads and writes. The others wait (striped area).'), run: () => (this.preset('mutex'), this.player.play()), hot: 'timeline', ms: 11000 },
        { text: l('O total chega a 20, com mais tempo de espera: esse é o custo da sincronização.', 'The total reaches 20, with more waiting time: that is the cost of synchronization.'), run: () => this.player.finish(), hot: 'result', ms: 7500 },
      ],
      conclusion: l('Ler, somar e gravar precisam acontecer juntos. O mutex garante isso, em troca de espera; uma operação atômica resolve o mesmo caso sem fila.', 'Reading, adding and writing must happen together. The mutex guarantees that in exchange for waiting; an atomic operation solves the same case without a queue.'),
    },
    this.destroyRef,
    () => this.player.pause(),
  );

  constructor() {
    this.player.speed.set(5);
    const saved = this.storage.read<Settings | null>(LAB, 'settings', (v): v is Settings => isSettings(v), null);
    if (saved) {
      this.id.set(saved.scenario);
      this.params.set(sanitize(SCENARIO[saved.scenario], saved.params));
      this.strategy.set(SCENARIO[saved.scenario].strategies[0].id);
    }
    this.reload();
  }

  /** Recarrega a execução; o resultado já foi calculado e o reprodutor só percorre os tiques */
  reload(): void {
    this.player.load(Math.max(this.run().ticks, this.baseline()?.ticks ?? 0));
  }

  private preset(strategy: string): void {
    this.select('race', false);
    this.seed.set(7);
    this.strategy.set(strategy);
    this.reload();
  }

  select(id: ScenarioId, save = true): void {
    this.id.set(id);
    this.params.set(sanitize(SCENARIO[id], {}));
    this.strategy.set(SCENARIO[id].strategies[0].id);
    this.comparing.set(false);
    this.reload();
    if (save) this.save();
  }

  setParam(id: string, value: string): void {
    this.params.set(sanitize(this.scenario(), { ...this.params(), [id]: Number(value) }));
    this.reload();
    this.save();
  }

  setStrategy(id: string): void {
    this.strategy.set(id);
    this.reload();
  }

  toggleProtection(on: boolean): void {
    const s = this.scenario().strategies;
    this.setStrategy(on ? (s.find((x) => x.safe) ?? s[1]).id : s[0].id);
  }

  toggleCompare(on: boolean): void {
    this.comparing.set(on);
    if (on && !this.protected()) this.toggleProtection(true);
    else this.reload();
  }

  newSeed(): void {
    this.seed.update((n) => (n % 9999) + 1);
    this.reload();
  }

  restore(): void {
    this.seed.set(7);
    this.select(this.id(), false);
    this.storage.remove(LAB, 'settings');
  }

  private save(): void {
    this.storage.write(LAB, 'settings', { scenario: this.id(), params: this.params() } satisfies Settings);
  }

  resourceName(id: string): string {
    return this.t().names[id] ?? this.varName(id);
  }

  varName(id: string): string {
    return this.t().varNames[id] ?? (id.startsWith('row') ? `${this.t().row} ${id.slice(3)}` : id);
  }

  eventText(e: SimEvent): string {
    return this.t().event[e.kind](e.task, e.target ? this.resourceName(e.target) : '');
  }
}
