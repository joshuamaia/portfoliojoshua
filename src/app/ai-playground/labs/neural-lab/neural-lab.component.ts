import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { DATASETS, DatasetId, Point, makeDataset } from '../../core/nn/datasets';
import { Activation, InitScheme, LossFn, NN_LIMITS, NetworkConfig, Optimizer, validateConfig } from '../../core/nn/mlp';
import { AiLabPageComponent } from '../../shared/ai-lab-page.component';
import { labPairs } from '../../shared/ai-text';
import { CODE, CONFIG_ERRORS, DATASET_NAMES, EDUCATION, TEXT } from './neural.content';
import { DOMAIN, EpochRecord, Trainer, downsample, fitDiagnosis, predictionGrid } from './neural.trainer';
import { SNIPPETS } from './neural-lab.snippets';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

const FRAME_BUDGET_MS = 12;
const GRID = 30;
const PLOT = 300;
const CHART = { w: 300, h: 140, pad: 24 };
const LEARNING_RATES = [0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1];

const toPx = (v: number) => ((v - DOMAIN.min) / (DOMAIN.max - DOMAIN.min)) * PLOT;

@Component({
  selector: 'app-neural-lab',
  imports: [NumberValueDirective, AiLabPageComponent, DecimalPipe],
  templateUrl: './neural-lab.component.html',
  styleUrl: './neural-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NeuralLabComponent {
  readonly i18n = inject(I18nService);
  readonly t = labPairs(TEXT);
  readonly education = EDUCATION;
  readonly code = CODE;
  readonly snippets = SNIPPETS;
  readonly datasets = DATASETS;
  readonly datasetNames = DATASET_NAMES;
  readonly limits = NN_LIMITS;
  readonly activations: Activation[] = ['relu', 'tanh', 'sigmoid', 'linear'];
  readonly optimizers: Optimizer[] = ['sgd', 'momentum', 'adam'];
  readonly inits: InitScheme[] = ['xavier', 'he', 'small'];
  readonly rates = LEARNING_RATES;
  readonly plot = PLOT;
  readonly chart = CHART;

  readonly datasetId = signal<DatasetId>('xor');
  readonly points = signal(200);
  readonly noise = signal(0.05);
  readonly seed = signal(1);
  readonly hidden = signal<number[]>([4]);
  readonly activation = signal<Activation>('tanh');
  readonly lossChoice = signal<LossFn>('bce');
  readonly optimizer = signal<Optimizer>('adam');
  readonly init = signal<InitScheme>('xavier');
  readonly lr = signal(0.03);
  readonly batch = signal(16);
  readonly maxEpochs = signal(300);
  readonly manual = signal<Point[]>([]);
  readonly manualClass = signal<0 | 1>(1);
  readonly manualX = signal(0);
  readonly manualY = signal(0);
  readonly running = signal(false);
  readonly message = signal('');
  readonly selected = signal(0);
  /** Incrementado a cada quadro de treino: os computeds abaixo releem a rede (mutável) */
  readonly version = signal(0);
  private trainer: Trainer | null = null;
  private frame = 0;

  readonly meta = computed(() => DATASETS.find((d) => d.id === this.datasetId())!);
  readonly classification = computed(() => this.meta().classification);
  readonly config = computed<NetworkConfig>(() => ({
    inputs: this.datasetId().startsWith('regression') ? 1 : 2,
    hidden: this.hidden(),
    activation: this.activation(),
    output: this.classification() ? 'sigmoid' : 'linear',
    loss: this.classification() ? this.lossChoice() : 'mse',
    optimizer: this.optimizer(),
    learningRate: this.lr(),
    batchSize: this.batch(),
    init: this.init(),
    seed: this.seed(),
  }));
  readonly errors = computed(() => validateConfig(this.config()).map((e) => this.i18n.t(CONFIG_ERRORS[e])));
  readonly data = computed(() => {
    const d = makeDataset(this.datasetId(), this.points(), this.noise(), this.seed());
    return { ...d, train: [...d.train, ...this.manual()] };
  });

  readonly state = computed(() => {
    this.version();
    const tr = this.trainer;
    if (!tr) return null;
    const last = tr.history[tr.history.length - 1];
    return { tr, last, epoch: tr.epoch, params: tr.net.parameters };
  });

  readonly boundary = computed(() => {
    const s = this.state();
    if (!s || !this.classification()) return null;
    const grid = predictionGrid(s.tr.net, GRID);
    const size = PLOT / GRID;
    return grid.flatMap((row, r) => row.map((p, c) => ({ x: c * size, y: r * size, size, p })));
  });

  readonly curve = computed(() => {
    const s = this.state();
    if (!s || this.classification()) return '';
    return Array.from({ length: 61 }, (_, i) => {
      const x = DOMAIN.min + (i / 60) * (DOMAIN.max - DOMAIN.min);
      const y = Math.max(DOMAIN.min - 1, Math.min(DOMAIN.max + 1, s.tr.net.predict([x])));
      return `${i ? 'L' : 'M'}${toPx(x).toFixed(1)} ${(PLOT - toPx(y)).toFixed(1)}`;
    }).join(' ');
  });

  readonly plotPoints = computed(() => {
    const d = this.data();
    const map = (p: Point, validation: boolean) =>
      d.classification ? { x: toPx(p.x[0]), y: PLOT - toPx(p.x[1]), cls: p.y, validation } : { x: toPx(p.x[0]), y: PLOT - toPx(p.y), cls: 1, validation };
    return [...d.train.map((p) => map(p, false)), ...d.validation.map((p) => map(p, true))];
  });

  readonly charts = computed(() => {
    const s = this.state();
    if (!s) return null;
    const hist = downsample(s.tr.history, 200);
    const maxEpoch = Math.max(1, s.epoch);
    const xOf = (e: number) => CHART.pad + (e / maxEpoch) * (CHART.w - CHART.pad - 6);
    const line = (vals: number[], min: number, max: number) =>
      hist.map((h, i) => `${i ? 'L' : 'M'}${xOf(h.epoch).toFixed(1)} ${(CHART.h - CHART.pad - ((Math.min(max, Math.max(min, vals[i])) - min) / (max - min || 1)) * (CHART.h - CHART.pad - 8)).toFixed(1)}`).join(' ');
    const lossMax = Math.max(...hist.map((h) => Math.max(h.train.loss, h.validation.loss)).filter(Number.isFinite), 0.01);
    const metric = (h: EpochRecord, which: 'train' | 'validation') => (this.classification() ? (h[which].accuracy ?? 0) : Math.max(0, h[which].r2 ?? 0));
    return {
      lossMax,
      loss: { train: line(hist.map((h) => h.train.loss), 0, lossMax), val: line(hist.map((h) => h.validation.loss), 0, lossMax) },
      metric: { train: line(hist.map((h) => metric(h, 'train')), 0, 1), val: line(hist.map((h) => metric(h, 'validation')), 0, 1) },
      maxEpoch,
    };
  });

  readonly diagnosis = computed(() => {
    const s = this.state();
    return s ? fitDiagnosis(s.tr.history) : 'early';
  });

  /** Geometria do diagrama de pesos: nós por camada e uma linha por conexão */
  readonly network = computed(() => {
    const s = this.state();
    if (!s) return null;
    const sizes = s.tr.net.sizes;
    const w = 420;
    const h = 200;
    const colX = (l: number) => 30 + (l / (sizes.length - 1)) * (w - 60);
    const rowY = (n: number, i: number) => (h / (n + 1)) * (i + 1);
    const maxW = Math.max(0.01, ...s.tr.net.weights.flat(2).map(Math.abs));
    const links = s.tr.net.weights.flatMap((layer, l) =>
      layer.flatMap((row, j) => row.map((wt, i) => ({ x1: colX(l), y1: rowY(sizes[l], i), x2: colX(l + 1), y2: rowY(sizes[l + 1], j), width: 0.5 + (Math.abs(wt) / maxW) * 4, positive: wt >= 0 }))),
    );
    const nodes = sizes.flatMap((n, l) => Array.from({ length: n }, (_, i) => ({ x: colX(l), y: rowY(n, i), l })));
    return { links, nodes, w, h, sizes: sizes.join('-') };
  });

  readonly forward = computed(() => {
    const s = this.state();
    const v = this.data().validation;
    if (!s || !v.length) return null;
    const i = Math.min(this.selected(), v.length - 1);
    const pass = s.tr.net.forward(v[i].x);
    return { point: v[i], layers: pass.a, update: s.tr.lastUpdate };
  });

  readonly expected = computed(() => {
    const s = this.state();
    if (!s) return [];
    return this.data()
      .validation.slice(0, 8)
      .map((p) => {
        const pred = s.tr.net.predict(p.x);
        return { x: p.x, y: p.y, pred, ok: this.classification() ? (pred >= 0.5 ? 1 : 0) === p.y : Math.abs(pred - p.y) < 0.15 };
      });
  });

  constructor() {
    // Mudou dados ou arquitetura: rede nova (pesos iniciais pela semente)
    effect(() => {
      const config = this.config();
      const data = this.data();
      untracked(() => this.rebuild(config, data));
    });
    inject(DestroyRef).onDestroy(() => this.pause());
  }

  fmt(template: string, values: Record<string, string | number>): string {
    return Object.entries(values).reduce((s, [k, v]) => s.replace(`{${k}}`, String(v)), template);
  }

  private rebuild(config: NetworkConfig, data: ReturnType<typeof makeDataset>): void {
    this.pause();
    this.message.set('');
    this.trainer = validateConfig(config).length ? null : new Trainer(config, data);
    this.version.update((v) => v + 1);
  }

  reset(): void {
    this.rebuild(this.config(), this.data());
  }

  setDataset(id: DatasetId): void {
    this.manual.set([]);
    this.datasetId.set(id);
    if (!DATASETS.find((d) => d.id === id)!.classification) this.lossChoice.set('mse');
    else if (this.lossChoice() === 'mse') this.lossChoice.set('bce');
  }

  addLayer(): void {
    if (this.hidden().length < NN_LIMITS.layers) this.hidden.update((h) => [...h, 4]);
  }

  removeLayer(): void {
    this.hidden.update((h) => h.slice(0, -1));
  }

  setNeurons(layer: number, delta: number): void {
    this.hidden.update((h) => h.map((n, i) => (i === layer ? Math.max(1, Math.min(NN_LIMITS.neurons, n + delta)) : n)));
  }

  // #region snippet:train-loop
  /** Treina várias épocas por quadro dentro de um orçamento de tempo, para a página continuar responsiva */
  train(): void {
    if (!this.trainer || this.running()) return;
    if (this.trainer.epoch >= this.maxEpochs()) {
      this.message.set(this.t().finished);
      return;
    }
    this.running.set(true);
    this.message.set('');
    const tick = () => {
      const tr = this.trainer;
      if (!tr || !this.running()) return;
      const start = performance.now();
      while (performance.now() - start < FRAME_BUDGET_MS && tr.epoch < this.maxEpochs()) {
        const rec = tr.runEpoch();
        if (!Number.isFinite(rec.train.loss)) {
          this.message.set(this.t().diverged);
          this.pause();
          break;
        }
      }
      this.version.update((v) => v + 1);
      if (tr.epoch >= this.maxEpochs()) {
        this.message.set(this.t().finished);
        this.pause();
      }
      if (this.running()) this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }
  // #endregion

  pause(): void {
    cancelAnimationFrame(this.frame);
    this.running.set(false);
  }

  stepOnce(): void {
    if (!this.trainer || this.running()) return;
    const rec = this.trainer.runEpoch();
    if (!Number.isFinite(rec.train.loss)) this.message.set(this.t().diverged);
    this.version.update((v) => v + 1);
  }

  /** Clique no gráfico: converte a posição para o domínio e adiciona um ponto de treino */
  plotClick(event: MouseEvent, svg: Element): void {
    const rect = svg.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * PLOT;
    const py = ((event.clientY - rect.top) / rect.height) * PLOT;
    const x = DOMAIN.min + (px / PLOT) * (DOMAIN.max - DOMAIN.min);
    const y = DOMAIN.max - (py / PLOT) * (DOMAIN.max - DOMAIN.min);
    this.addManual(x, y);
  }

  addManual(x: number, y: number): void {
    if (!Number.isFinite(x) || !Number.isFinite(y) || this.manual().length >= 100 || this.data().train.length >= NN_LIMITS.points) return;
    const cx = Math.max(DOMAIN.min, Math.min(DOMAIN.max, x));
    const cy = Math.max(DOMAIN.min, Math.min(DOMAIN.max, y));
    const p: Point = this.classification() ? { x: [cx, cy], y: this.manualClass() } : { x: [cx], y: cy };
    this.manual.update((m) => [...m, p]);
  }

  vec = (values: readonly number[], digits: number) => values.map((v) => v.toFixed(digits)).join(', ');
  barWidth = (u: number, all: readonly number[]) => (u / (Math.max(...all) || 1)) * 100;

  metricLabel(): string {
    return this.classification() ? this.t().accChart : this.t().r2Chart;
  }

  diagnosisText(): string {
    const t = this.t();
    const d = this.diagnosis();
    return d === 'early' ? t.diag_early : d === 'underfit' ? t.diag_underfit : d === 'overfit' ? t.diag_overfit : d === 'gap' ? t.diag_gap : t.diag_good;
  }

  shade(p: number): string {
    // Probabilidade da classe 1: mais roxo; da classe 0: mais azul (forma dos pontos também distingue as classes)
    const strength = Math.round(Math.abs(p - 0.5) * 2 * 45);
    return `color-mix(in srgb, ${p >= 0.5 ? 'var(--accent)' : 'var(--accent-2)'} ${strength}%, var(--surface))`;
  }
}
