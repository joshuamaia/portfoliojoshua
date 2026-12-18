import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, ViewContainerRef, computed, inject, signal, viewChild } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { l } from '../../lab.model';
import { CodeRef, LabCodeComponent } from '../../shared/lab-code.component';
import { LabPageComponent } from '../../shared/lab-page.component';
import { LabStorageService, Validator, isArrayOf, isOneOf, isRecord } from '../../shared/lab-storage.service';
import { labText } from '../../shared/lab-text';
import { QuickDemo } from '../../shared/quick-demo';
import { QuickDemoComponent } from '../../shared/quick-demo.component';
import { BenchChartComponent, ChartRow } from './bench-chart.component';
import { Config, EXPERIMENT, EXPERIMENTS, ExperimentId, Stage, sanitizeConfig } from './experiments';
import { INFO, PERF_GUIDE, PERF_TEXT } from './performance.content';
import { SNIPPETS } from './performance-lab.snippets';
import { BenchResult, runBenchmark } from './runner';
import { difference, opsPerSecond, summarize } from './stats';

const LAB = 'performance';
const MAX_HISTORY = 60;
const WARMUP = 3;

interface HistoryEntry {
  experiment: ExperimentId;
  at: number;
  config: Config;
  /** Medida principal de cada versão, na ordem do experimento */
  values: number[];
}

const isConfig = (v: unknown): v is Config => isRecord(v) && Object.values(v).every((n) => Number.isFinite(n));
const isEntry: Validator<HistoryEntry> = (v): v is HistoryEntry =>
  isRecord(v) && isOneOf(EXPERIMENTS)(v['experiment']) && Number.isFinite(v['at']) && isConfig(v['config']) && Array.isArray(v['values']) && v['values'].length === EXPERIMENT[v['experiment']].variants.length && v['values'].every((n) => Number.isFinite(n));

type Status = 'idle' | 'running' | 'cancelled' | 'failed';

@Component({
  selector: 'app-performance-lab',
  imports: [LabPageComponent, LabCodeComponent, QuickDemoComponent, BenchChartComponent],
  templateUrl: './performance-lab.component.html',
  styleUrl: './performance-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PerformanceLabComponent {
  readonly i18n = inject(I18nService);
  private readonly storage = inject(LabStorageService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly stageEl = viewChild<string, ElementRef<HTMLElement>>('stage', { read: ElementRef });
  private readonly stageViews = viewChild('stage', { read: ViewContainerRef });

  readonly t = labText(PERF_TEXT);
  readonly guide = PERF_GUIDE;
  readonly experiments = EXPERIMENTS;
  readonly info = INFO;
  readonly snippets = SNIPPETS;

  readonly id = signal<ExperimentId>('array-map');
  readonly experiment = computed(() => EXPERIMENT[this.id()]);
  readonly config = signal<Config>(sanitizeConfig(EXPERIMENT['array-map'], {}));
  readonly status = signal<Status>('idle');
  readonly progress = signal(0);
  readonly result = signal<BenchResult | null>(null);
  readonly history = signal<HistoryEntry[]>(this.storage.read(LAB, 'history', isArrayOf(isEntry, MAX_HISTORY), []));
  readonly saveFailed = signal(false);
  readonly needsWorkers = computed(() => this.id() === 'workers' && typeof Worker === 'undefined');
  private control: AbortController | null = null;

  readonly codeRefs = computed<CodeRef[]>(() => [{ id: INFO[this.id()].snippet, title: INFO[this.id()].name as CodeRef['title'] }]);
  readonly engineRefs: CodeRef[] = [
    { id: 'runner', title: l('Executor: alternância, aquecimento e calibração', 'Runner: alternation, warm-up and calibration') },
    { id: 'stats', title: l('Estatísticas', 'Statistics') },
  ];

  readonly rows = computed(() => {
    const r = this.result();
    if (!r) return [];
    const key = this.experiment().primary.key;
    const names = this.experiment().variants;
    const values = r.variants.map((v) => ({ v, stats: summarize(v.samples), primary: key === 'time' ? summarize(v.samples).median : v.extra[key] }));
    return values.map(({ v, stats, primary }, i) => ({ id: v.id, name: this.i18n.t(names[i].name), stats, primary, iterations: v.iterations, extra: Object.entries(v.extra), samples: v.samples, ops: opsPerSecond(r.operations, stats.median), diff: i ? difference(values[0].primary, primary) : null }));
  });
  readonly isTime = computed(() => this.experiment().primary.key === 'time');
  readonly chart = computed<ChartRow[]>(() => this.rows().map((r) => ({ name: r.name, value: r.primary, label: this.primaryLabel(r.primary), samples: this.isTime() ? r.samples : [] })));
  readonly noisy = computed(() => this.isTime() && this.rows().some((r) => r.stats.variation > 30));

  /** Conclusão calculada a partir da medição: pode contrariar o esperado */
  readonly verdict = computed(() => {
    const rows = this.rows();
    if (rows.length < 2) return null;
    const t = this.t();
    if (!this.isTime()) {
      return rows.slice(1).map((r) => {
        const d = difference(rows[0].primary, r.primary);
        return d !== null && d < -1 ? { ok: true, text: t.fewer(r.name, this.num(-d, 0)) } : { ok: false, text: t.more(r.name) };
      });
    }
    const [a, b] = rows;
    const [fast, slow] = a.primary <= b.primary ? [a, b] : [b, a];
    const ratio = fast.primary > 0 ? slow.primary / fast.primary : 1;
    return [ratio < 1.1 ? { ok: false, text: t.same } : { ok: fast === b, text: t.faster(fast.name, this.num(ratio, ratio < 10 ? 1 : 0)) }];
  });

  readonly past = computed(() => this.history().filter((h) => h.experiment === this.id()).slice(0, 8));

  readonly quick = new QuickDemo(
    {
      title: l('Array × Map em 10 mil registros', 'Array vs. Map with 10 thousand records'),
      intro: l('Uma medição real no seu dispositivo: 100 buscas por id em cada estrutura.', 'A real measurement on your device: 100 lookups by id in each structure.'),
      steps: [
        { text: l('Os dois recebem os mesmos 10 mil registros e as mesmas 100 buscas.', 'Both receive the same 10 thousand records and the same 100 lookups.'), run: () => this.select('array-map', false), hot: 'setup', ms: 6500 },
        { text: l('Medindo agora: as primeiras rodadas são descartadas, e as versões se alternam.', 'Measuring now: the first rounds are discarded, and the versions alternate.'), run: () => this.run(false), hot: 'result', ms: 6000 },
        { text: l('Barras: a mediana de cada versão. Pontos: cada amostra medida.', 'Bars: the median of each version. Dots: each measured sample.'), hot: 'result', ms: 8000 },
        { text: l('Montar o Map também custa: o tempo aparece em Preparo, fora da comparação.', 'Building the Map has a cost too: the time shows under Preparation, outside the comparison.'), hot: 'result', ms: 8000 },
      ],
      conclusion: l('O array é percorrido item a item; o Map calcula o hash e vai direto. A diferença cresce com os dados: experimente 100 registros e compare.', 'The array is walked item by item; the Map computes the hash and goes straight there. The gap grows with the data: try 100 records and compare.'),
    },
    this.destroyRef,
    () => this.cancel(),
  );

  constructor() {
    this.destroyRef.onDestroy(() => this.cancel());
  }

  select(id: ExperimentId, restore = true): void {
    this.cancel();
    this.id.set(id);
    const saved = restore ? this.storage.read(LAB, `config:${id}`, isConfig, {}) : {};
    this.config.set(sanitizeConfig(EXPERIMENT[id], saved));
    this.clearResult();
  }

  setParam(id: string, value: string): void {
    this.config.set(sanitizeConfig(this.experiment(), { ...this.config(), [id]: Number(value) }));
    this.storage.write(LAB, `config:${this.id()}`, this.config());
    this.clearResult();
  }

  restore(): void {
    this.storage.remove(LAB, `config:${this.id()}`);
    this.select(this.id(), false);
  }

  private clearResult(): void {
    this.result.set(null);
    this.status.set('idle');
    this.progress.set(0);
  }

  cancel(): void {
    this.control?.abort();
  }

  async run(save = true): Promise<void> {
    if (this.status() === 'running' || this.needsWorkers()) return;
    const control = (this.control = new AbortController());
    const experiment = this.experiment();
    const config = this.config();
    this.result.set(null);
    this.progress.set(0);
    this.status.set('running');
    try {
      const setup = await experiment.setup(config, this.stage(), control.signal);
      const options = experiment.fixedRuns ?? { repetitions: config['repetitions'], warmup: WARMUP };
      const result = await runBenchmark(setup, { ...options, signal: control.signal, onProgress: (p) => this.control === control && this.progress.set(p) });
      if (control.signal.aborted) return;
      this.result.set(result);
      this.status.set('idle');
      if (save) this.remember(experiment.id, config);
    } catch {
      // Ao trocar de experimento, o novo já redefiniu o estado
      if (this.control === control && this.status() === 'running') this.status.set(control.signal.aborted ? 'cancelled' : 'failed');
    }
  }

  private stage(): Stage | null {
    const el = this.stageEl()?.nativeElement;
    const views = this.stageViews();
    if (!el || !views) return null;
    el.replaceChildren();
    el.scrollTop = 0;
    return { el, views };
  }

  private remember(experiment: ExperimentId, config: Config): void {
    this.history.update((h) => [{ experiment, at: Date.now(), config, values: this.rows().map((r) => r.primary) }, ...h].slice(0, MAX_HISTORY));
    this.saveFailed.set(!this.storage.write(LAB, 'history', this.history()));
  }

  clearHistory(): void {
    this.history.set([]);
    this.storage.remove(LAB, 'history');
  }

  num(v: number, digits = 2): string {
    return v.toLocaleString(this.i18n.lang(), { maximumFractionDigits: digits });
  }

  time(ms: number): string {
    return ms > 0 && ms < 0.1 ? `${this.num(ms * 1000, 2)} µs` : `${this.num(ms, ms < 10 ? 2 : 1)} ms`;
  }

  primaryLabel(v: number): string {
    const key = this.experiment().primary.key;
    return key === 'time' || key === 'longest' ? this.time(v) : this.num(v, 0);
  }

  percent(d: number | null): string {
    return d === null ? this.t().base : `${d > 0 ? '+' : ''}${this.num(d, 1)}%`;
  }

  when(at: number): string {
    return new Intl.DateTimeFormat(this.i18n.lang(), { dateStyle: 'short', timeStyle: 'short' }).format(at);
  }

  configText(c: Config): string {
    return this.experiment().params.map((p) => this.num(c[p.id] ?? p.value, 0)).join(' · ');
  }
}
