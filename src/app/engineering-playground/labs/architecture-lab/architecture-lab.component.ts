import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { CodeRef } from '../../shared/lab-code.component';
import { LabPageComponent } from '../../shared/lab-page.component';
import { LabStorageService, isNumber, isOneOf } from '../../shared/lab-storage.service';
import { labText } from '../../shared/lab-text';
import { prefersReducedMotion } from '../../shared/step-player';
import { ArchChartComponent } from './arch-chart.component';
import { ArchDiagramComponent, DiagramEdge, DiagramNode } from './arch-diagram.component';
import { SNIPPETS } from './architecture-lab.snippets';
import { ARCH_GUIDE, ARCH_TEXT } from './architecture.content';
import { SCENARIOS, defaultSettings } from './scenarios';
import { Dot, Metrics, SeriesPoint, Simulation, StationView } from './sim.engine';
import { LB_STRATEGIES, LbStrategy, OUTCOMES, Scenario, Settings, SimEvent } from './sim.model';

const LAB = 'architecture';
export const SPEEDS = [0.1, 0.25, 0.5, 1, 2, 5] as const;
/** Intervalo (tempo real) entre atualizações de métricas, diagrama e log */
const REFRESH_MS = 200;
/** Maior passo de tempo real por quadro: aba em segundo plano não gera "salto" */
const MAX_FRAME_MS = 100;

@Component({
  selector: 'app-architecture-lab',
  imports: [LabPageComponent, ArchDiagramComponent, ArchChartComponent],
  templateUrl: './architecture-lab.component.html',
  styleUrl: './architecture-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArchitectureLabComponent {
  readonly i18n = inject(I18nService);
  private readonly storage = inject(LabStorageService);

  readonly t = labText(ARCH_TEXT);
  readonly guide = ARCH_GUIDE;
  readonly snippets = SNIPPETS;
  readonly scenarios = SCENARIOS;
  readonly speeds = SPEEDS;
  readonly strategies = LB_STRATEGIES;
  readonly outcomes = OUTCOMES;
  readonly reducedMotion = prefersReducedMotion();
  readonly code: CodeRef[] = [
    { id: 'sim-engine', title: { pt: 'Motor de eventos discretos', en: 'Discrete-event engine' } },
    { id: 'sim-hops', title: { pt: 'Caminho da requisição', en: 'Request path' } },
    { id: 'sim-station', title: { pt: 'Estação: balanceamento, fila e rejeição', en: 'Station: balancing, queue and rejection' } },
    { id: 'sim-failure', title: { pt: 'Falha, fallback e retry com backoff', en: 'Failure, fallback and retry with backoff' } },
    { id: 'circuit-breaker', title: { pt: 'Circuit Breaker', en: 'Circuit Breaker' } },
    { id: 'lru-cache', title: { pt: 'Cache LRU com TTL', en: 'LRU cache with TTL' } },
    { id: 'autoscale', title: { pt: 'Autoescala', en: 'Autoscaling' } },
    { id: 'metrics', title: { pt: 'Métricas a partir de eventos', en: 'Metrics from events' } },
    { id: 'scenarios', title: { pt: 'Cenários', en: 'Scenarios' } },
    { id: 'sim-loop', title: { pt: 'Laço de animação', en: 'Animation loop' } },
    { id: 'dot-route', title: { pt: 'Rota do tráfego animado (BFS)', en: 'Animated traffic route (BFS)' } },
  ];

  readonly scenarioId = signal<string>(
    this.storage.read(
      LAB,
      'scenario',
      isOneOf(SCENARIOS.map((s) => s.id)),
      SCENARIOS[0].id,
    ),
  );
  readonly scenario = computed<Scenario>(() => SCENARIOS.find((s) => s.id === this.scenarioId()) ?? SCENARIOS[0]);
  readonly speed = signal<number>(this.storage.read(LAB, 'speed', (v): v is number => isNumber(v) && (SPEEDS as readonly number[]).includes(v), 0.25));
  readonly settings = signal<Settings>(defaultSettings(this.scenario()));
  readonly features = signal({ breaker: true, retry: true, jitter: true, autoscale: true });

  readonly running = signal(false);
  readonly started = signal(false);
  readonly clock = signal(0);
  readonly metrics = signal<Metrics | null>(null);
  readonly series = signal<SeriesPoint[]>([]);
  readonly events = signal<SimEvent[]>([]);
  readonly dots = signal<Dot[]>([]);
  readonly nodes = signal<DiagramNode[]>([]);
  readonly canKill = signal(false);
  readonly canRecover = signal(false);

  private sim!: Simulation;
  private raf = 0;
  private lastFrame = 0;
  private lastRefresh = 0;

  readonly focusName = computed(() => this.nodeName(this.scenario().focus));
  readonly edges = computed<DiagramEdge[]>(() => this.scenario().edges.map(([from, to, mode]) => ({ from, to, async: mode === 'async' })));
  readonly multiInstance = computed(() => this.nodes().some((n) => (n.view?.instances.length ?? 0) > 1));
  readonly breakerBadge = computed(() => {
    const m = this.metrics();
    const sc = this.scenario();
    if (!m?.breaker || !sc.breaker) return null;
    const plan = sc.requestTypes[0].plan;
    const at = plan.findIndex((h) => h.type === 'breaker');
    const before = plan[at - 1];
    const after = plan[at + 1];
    if (!before || !after || !('station' in before) || !('station' in after)) return null;
    return { from: before.station, to: after.station, state: m.breaker, text: this.t().breakerBadge(this.t().breakerStates[m.breaker]) };
  });
  readonly chartTimes = computed(() => this.series().map((p) => p.t));
  readonly typeRows = computed(() => {
    const m = this.metrics();
    if (!m || this.scenario().requestTypes.length < 2) return [];
    return this.scenario().requestTypes.map((rt) => ({ label: this.i18n.t(rt.label), ...m.byType[rt.id] }));
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
    this.build();
  }

  // ── Ciclo da simulação ──

  /** Cria uma simulação nova para o cenário e os parâmetros atuais (semente fixa: reproduzível) */
  private build(): void {
    this.sim = new Simulation(this.scenario(), this.settings());
    Object.assign(this.sim.features, this.features());
    this.started.set(false);
    this.dots.set([]);
    this.refresh();
  }

  toggle(): void {
    if (this.running()) this.stop();
    else this.play();
  }

  play(): void {
    if (this.running() || typeof requestAnimationFrame === 'undefined') return;
    this.running.set(true);
    this.started.set(true);
    this.lastFrame = performance.now();
    this.raf = requestAnimationFrame((ts) => this.frame(ts));
  }

  stop(): void {
    this.running.set(false);
    if (this.raf && typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  reset(): void {
    this.stop();
    this.build();
  }

  // #region snippet:sim-loop
  /** Um quadro: avança o relógio simulado (tempo real × velocidade) e atualiza a tela */
  private frame(ts: number): void {
    const dt = Math.min(MAX_FRAME_MS, Math.max(0, ts - this.lastFrame));
    this.lastFrame = ts;
    this.sim.advance(dt * this.speed());
    if (!this.reducedMotion) this.dots.set(this.sim.dots());
    if (ts - this.lastRefresh >= REFRESH_MS) {
      this.lastRefresh = ts;
      this.refresh();
    }
    if (this.running()) this.raf = requestAnimationFrame((t) => this.frame(t));
  }
  // #endregion

  private refresh(): void {
    const sim = this.sim;
    const tx = this.t();
    const m = sim.metrics();
    this.metrics.set(m);
    this.clock.set(sim.now);
    this.series.set([...sim.series]);
    this.events.set([...sim.events]);
    const backlog = m.backlog;
    this.nodes.set(
      this.scenario().nodes.map((n) => {
        const view = sim.stationView(n.id);
        let status = '';
        let load: number | null = null;
        if (n.kind === 'client') status = tx.perSecond(this.fmt(this.settings().rps, 0));
        else if (n.mirrorQueueOf) {
          status = tx.messages(backlog);
          load = Math.min(1, backlog / 200);
        } else if (n.kind === 'cache' && m.cacheHitRatio !== null) {
          status = tx.hit(Math.round(m.cacheHitRatio * 100));
          load = view?.utilization ?? 0;
        } else if (view) {
          status = `${tx.util(Math.round(view.utilization * 100))} · ${tx.queueShort(view.queue)}`;
          load = view.utilization;
        }
        return { id: n.id, kind: n.kind, kindLabel: tx.kinds[n.kind], label: this.i18n.t(n.label), x: n.x, y: n.y, view, status, load };
      }),
    );
    const focus = sim.stationView(this.scenario().focus);
    this.canKill.set(!!focus?.instances.some((i) => i.alive && !i.draining));
    this.canRecover.set(!!focus?.instances.some((i) => !i.alive));
  }

  // ── Interações ──

  selectScenario(id: string): void {
    this.scenarioId.set(id);
    this.storage.write(LAB, 'scenario', id);
    this.settings.set(defaultSettings(this.scenario()));
    const wasRunning = this.running();
    this.reset();
    if (wasRunning) this.play();
  }

  setSpeed(value: string): void {
    const v = Number(value);
    if (!(SPEEDS as readonly number[]).includes(v)) return;
    this.speed.set(v);
    this.storage.write(LAB, 'speed', v);
  }

  /** Atualiza um parâmetro numérico e o aplica à simulação em andamento */
  set(key: Exclude<keyof Settings, 'lb'>, event: Event, scale = 1, log = false): void {
    const raw = Number((event.target as HTMLInputElement).value);
    if (!Number.isFinite(raw)) return;
    this.settings.update((s) => ({ ...s, [key]: raw / scale }));
    this.sim.apply(this.settings(), { log });
    this.refresh();
  }

  setLb(value: string): void {
    if (!(LB_STRATEGIES as readonly string[]).includes(value)) return;
    this.settings.update((s) => ({ ...s, lb: value as LbStrategy }));
    this.sim.apply(this.settings(), { log: true });
    this.refresh();
  }

  setFeature(key: 'breaker' | 'retry' | 'jitter' | 'autoscale', on: boolean): void {
    this.features.update((f) => ({ ...f, [key]: on }));
    this.sim.features[key] = on;
    this.refresh();
  }

  kill(): void {
    this.sim.killInstance();
    this.refresh();
  }

  recover(): void {
    this.sim.recoverInstance();
    this.refresh();
  }

  // ── Formatação ──

  nodeName(id: string): string {
    const n = this.scenario().nodes.find((x) => x.id === id);
    return n ? this.i18n.t(n.label) : id;
  }

  readonly eventName = (id: string) => this.nodeName(id);

  fmt(v: number, digits = 1): string {
    if (!Number.isFinite(v)) return this.t().none;
    return v.toLocaleString(this.i18n.lang() === 'en' ? 'en-US' : 'pt-BR', { maximumFractionDigits: digits, minimumFractionDigits: digits });
  }

  ms(v: number): string {
    return Number.isFinite(v) ? `${this.fmt(v, 0)} ms` : this.t().none;
  }

  pct(v: number): string {
    return `${this.fmt(v * 100, 1)}%`;
  }

  /** Escalas pequenas (ex.: topo do eixo em 1) precisam de uma casa decimal para não repetir rótulos */
  private adaptive(v: number): string {
    return this.fmt(v, Math.abs(v) < 10 && v % 1 !== 0 ? 1 : 0);
  }
  readonly fmtRate = (v: number) => this.adaptive(v);
  readonly fmtMs = (v: number) => this.adaptive(v);
  readonly fmtPct = (v: number) => this.adaptive(v) + '%';
  readonly timeLabel = (ms: number) => `${this.fmt(ms / 1000, 0)} s`;
  readonly labelThroughput = (last: string) => this.t().chartLabel(this.t().chartThroughput, last);
  readonly labelP95 = (last: string) => this.t().chartLabel(this.t().chartP95, last);
  readonly labelErrors = (last: string) => this.t().chartLabel(this.t().chartErrors, last);

  throughputSeries = computed(() => this.series().map((p) => p.throughput));
  p95Series = computed(() => this.series().map((p) => p.p95));
  errorSeries = computed(() => this.series().map((p) => p.errorRate * 100));

  instancesCell(v: StationView): string {
    const alive = v.instances.filter((i) => i.alive && !i.draining && !i.warming).length;
    const warming = v.instances.filter((i) => i.warming).length;
    return this.t().instancesCell(alive, v.instances.length, warming);
  }

  successRate(m: Metrics): string {
    const total = OUTCOMES.reduce((s, o) => s + m.window[o], 0);
    return total ? this.pct((m.window.ok + m.window.fallback) / total) : this.t().none;
  }
}
