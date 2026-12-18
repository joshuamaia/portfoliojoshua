import { CircuitBreaker, LruCache, nextArrival, percentile, rng, serviceTime, zipfSampler } from './sim.parts';
import { BreakerState, Hop, LbStrategy, OUTCOMES, Outcome, RequestType, Scenario, Settings, SimEvent, StationSpec } from './sim.model';

interface Instance {
  id: number;
  busy: Job[];
  queue: Job[];
  alive: boolean;
  warmUntil: number;
  draining: boolean;
  slow: number;
}

interface Station {
  id: string;
  spec: StationSpec;
  instances: Instance[];
  rr: number;
  served: number;
  /** Integral de (requisições em atendimento × tempo), para a utilização média */
  busyArea: number;
  lastChange: number;
  utilization: number;
  lastQueueFullEvent: number;
}

interface Req {
  id: number;
  type: string;
  plan: Hop[];
  hop: number;
  start: number;
  attempt: number;
  /** Incrementado a cada tentativa/encerramento: conclusões antigas são ignoradas */
  token: number;
  done: boolean;
  async: boolean;
  key: number;
  breakerUntil: number;
  /** Último nó visitado (para desenhar o trânsito) */
  at: string;
}

interface Job {
  req: Req;
  token: number;
  station: Station;
  instance: Instance;
  cancelled: boolean;
  /** Sorteado no início do atendimento: este atendimento vai falhar */
  failing: boolean;
}

type Ev =
  | { t: number; seq: number; kind: 'arrival' }
  | { t: number; seq: number; kind: 'hop'; req: Req; token: number }
  | { t: number; seq: number; kind: 'done'; job: Job }
  | { t: number; seq: number; kind: 'timeout'; req: Req; token: number }
  | { t: number; seq: number; kind: 'retry'; req: Req; token: number }
  | { t: number; seq: number; kind: 'second' };

/** Requisição em trânsito entre dois nós (o tráfego animado é a própria simulação) */
export interface Dot {
  id: number;
  from: string;
  to: string;
  /** 0..1 */
  progress: number;
  kind: 'request' | 'async' | Outcome;
}

export interface StationView {
  instances: { alive: boolean; warming: boolean; draining: boolean; busy: number; queue: number }[];
  busy: number;
  capacity: number;
  queue: number;
  utilization: number;
  served: number;
}

export interface Metrics {
  t: number;
  /** Requisições concluídas por segundo (janela de 5 s) */
  throughput: number;
  p50: number;
  p95: number;
  p99: number;
  /** Fração de respostas sem sucesso (erro, timeout, rejeição) na janela */
  errorRate: number;
  window: Record<Outcome, number>;
  totals: Record<Outcome, number>;
  started: number;
  inflight: number;
  retries: number;
  attemptsPerSecond: number;
  asyncDone: number;
  asyncFailed: number;
  /** Mensagens aguardando consumo */
  backlog: number;
  asyncP95: number;
  cacheHitRatio: number | null;
  breaker: BreakerState | null;
  /** Por tipo de requisição na janela: sucesso, resposta degradada e falha */
  byType: Record<string, { ok: number; fallback: number; failed: number }>;
}

export interface SeriesPoint {
  t: number;
  throughput: number;
  p95: number;
  errorRate: number;
  inflight: number;
  instances: number;
  queue: number;
}

export const WINDOW_MS = 5000;
export const SERIES_MAX = 60;
const EVENT_LOG_MAX = 40;
const MAX_DOTS = 80;

// #region snippet:sim-engine
/**
 * Simulação de eventos discretos: um heap de eventos ordenado pelo tempo simulado. Chegadas
 * seguem um processo de Poisson; cada estação tem N instâncias com C atendimentos simultâneos e
 * fila própria; o tempo de serviço tem cauda longa (log-normal). Métricas, gráficos e o log são
 * calculados a partir dos eventos registrados — nada é sorteado só para a tela.
 */
export class Simulation {
  now = 0;
  private seq = 0;
  private heap: Ev[] = [];
  private readonly random: () => number;
  private readonly stations = new Map<string, Station>();
  private readonly reqs = new Set<Req>();
  private readonly transit = new Map<number, { from: string; to: string; start: number; end: number; kind: Dot['kind'] }>();
  private nextId = 1;
  private settings: Settings;
  readonly breaker: CircuitBreaker | null;
  readonly cache: LruCache | null;
  private readonly sampleKey: ((r: () => number) => number) | null;
  features = { breaker: true, retry: true, jitter: true, autoscale: true };

  // Registro de conclusões (janela deslizante)
  private doneT: number[] = [];
  private doneLatency: number[] = [];
  private doneOutcome: Outcome[] = [];
  private doneType: string[] = [];
  private asyncT: number[] = [];
  private asyncLatency: number[] = [];
  private attemptsT: number[] = [];
  readonly totals: Record<Outcome, number> = { ok: 0, fallback: 0, error: 0, timeout: 0, rejected: 0 };
  started = 0;
  retries = 0;
  asyncDone = 0;
  asyncFailed = 0;
  readonly series: SeriesPoint[] = [];
  readonly events: SimEvent[] = [];
  private upStreak = 0;
  private downStreak = 0;

  constructor(
    readonly scenario: Scenario,
    settings: Settings,
    seed = 42,
  ) {
    this.random = rng(seed);
    this.settings = { ...settings };
    for (const n of scenario.nodes) {
      if (!n.station) continue;
      const spec = { ...n.station };
      const st: Station = { id: n.id, spec, instances: [], rr: 0, served: 0, busyArea: 0, lastChange: 0, utilization: 0, lastQueueFullEvent: -Infinity };
      for (let i = 0; i < spec.instances; i++) st.instances.push(this.newInstance(st, 0));
      this.stations.set(n.id, st);
    }
    this.breaker = scenario.breaker ? new CircuitBreaker(scenario.breaker) : null;
    this.cache = scenario.cache ? new LruCache(scenario.cache.capacity, scenario.cache.ttl) : null;
    this.sampleKey = scenario.cache ? zipfSampler(scenario.cache.keys) : null;
    this.apply(settings, { initial: true });
    this.push({ t: nextArrival(this.settings.rps, this.random), seq: 0, kind: 'arrival' });
    this.push({ t: 1000, seq: 0, kind: 'second' });
  }

  /** Avança o relógio simulado em `dt` ms processando todos os eventos até lá */
  advance(dt: number): void {
    const end = this.now + dt;
    let guard = 200_000;
    while (this.heap.length && this.heap[0].t <= end && guard-- > 0) {
      const ev = this.pop()!;
      this.account(ev.t);
      this.now = ev.t;
      this.handle(ev);
    }
    this.account(end);
    this.now = end;
  }
  // #endregion

  // ── Ajustes e ações do usuário ──

  /** Aplica novos parâmetros; instâncias só são reconciliadas quando o número pedido muda */
  apply(s: Settings, opts: { log?: boolean; initial?: boolean } = {}): void {
    const resize = opts.initial || s.instances !== this.settings.instances;
    this.settings = { ...s };
    const focus = this.stations.get(this.scenario.focus);
    if (focus) {
      focus.spec.latency = s.latency;
      focus.spec.failure = s.failure;
      focus.spec.capacity = s.capacity;
      focus.spec.queueSize = s.queueSize;
      const active = resize ? focus.instances.filter((i) => !i.draining) : [];
      if (resize) for (let i = active.length; i < s.instances; i++) focus.instances.push(this.newInstance(focus, this.now));
      if (resize) for (let i = active.length - 1; i >= s.instances; i--) active[i].draining = true;
      this.reap(focus);
    }
    if (opts.log) this.log({ t: this.now, kind: 'settings' });
  }

  get currentSettings(): Settings {
    return { ...this.settings };
  }

  /** Derruba uma instância da estação em foco: o que estava nela falha */
  killInstance(): boolean {
    const st = this.stations.get(this.scenario.focus);
    const inst = st?.instances.find((i) => i.alive && !i.draining);
    if (!st || !inst) return false;
    inst.alive = false;
    for (const job of [...inst.busy, ...inst.queue]) {
      job.cancelled = true;
      this.fail(job.req, 'error');
    }
    inst.busy = [];
    inst.queue = [];
    this.log({ t: this.now, kind: 'instance-down', station: st.id, instances: this.aliveCount(st) });
    return true;
  }

  recoverInstance(): boolean {
    const st = this.stations.get(this.scenario.focus);
    const inst = st?.instances.find((i) => !i.alive);
    if (!st || !inst) return false;
    inst.alive = true;
    inst.warmUntil = this.now + (this.scenario.autoscale?.warmup ?? 1000);
    this.log({ t: this.now, kind: 'instance-up', station: st.id, instances: this.aliveCount(st) });
    return true;
  }

  // ── Núcleo ──

  private handle(ev: Ev): void {
    switch (ev.kind) {
      case 'arrival':
        this.arrive();
        this.push({ t: this.now + nextArrival(this.settings.rps, this.random), seq: 0, kind: 'arrival' });
        break;
      case 'hop':
        if (ev.token === ev.req.token && !ev.req.done) this.runHop(ev.req);
        break;
      case 'done':
        this.finishJob(ev.job);
        break;
      case 'timeout':
        // Prazo total do cliente (inclui retentativas); o trabalho em andamento nas estações continua
        if (!ev.req.done) this.complete(ev.req, 'timeout');
        break;
      case 'retry':
        if (ev.token === ev.req.token && !ev.req.done) {
          ev.req.attempt++;
          ev.req.hop = 0;
          this.attemptsT.push(this.now);
          this.travel(ev.req, 'client', this.firstStation(ev.req.plan));
        }
        break;
      case 'second':
        this.everySecond();
        this.push({ t: this.now + 1000, seq: 0, kind: 'second' });
        break;
    }
  }

  private arrive(): void {
    const type = this.pickType();
    const req: Req = {
      id: this.nextId++,
      type: type.id,
      plan: type.plan,
      hop: 0,
      start: this.now,
      attempt: 1,
      token: 0,
      done: false,
      async: false,
      key: this.sampleKey ? this.sampleKey(this.random) : 0,
      breakerUntil: -1,
      at: 'client',
    };
    this.reqs.add(req);
    this.started++;
    this.attemptsT.push(this.now);
    this.push({ t: this.now + this.settings.timeout, seq: 0, kind: 'timeout', req, token: -1 });
    this.travel(req, 'client', this.firstStation(req.plan));
  }

  private pickType(): RequestType {
    const types = this.scenario.requestTypes;
    let r = this.random() * types.reduce((s, x) => s + x.weight, 0);
    for (const t of types) if ((r -= t.weight) <= 0) return t;
    return types[types.length - 1];
  }

  private firstStation(plan: Hop[]): string {
    const h = plan.find((x) => x.type !== 'breaker');
    return h && 'station' in h ? h.station : 'client';
  }

  /** Agenda a chegada da requisição ao próximo passo após o atraso de rede */
  private travel(req: Req, from: string, to: string, kind: Dot['kind'] = req.async ? 'async' : 'request'): void {
    const end = this.now + this.scenario.network;
    if (from !== to) this.addTransit(req.id, from, to, kind, end);
    this.push({ t: end, seq: 0, kind: 'hop', req, token: req.token });
  }

  private addTransit(id: number, from: string, to: string, kind: Dot['kind'], end: number): void {
    if (this.transit.size >= MAX_DOTS * 4) return;
    this.transit.set(id * 4 + (this.seq++ % 4), { from, to, start: this.now, end, kind });
  }

  // #region snippet:sim-hops
  /** Executa o passo atual da requisição */
  private runHop(req: Req): void {
    if (req.breakerUntil >= 0 && req.hop >= req.breakerUntil) {
      this.breakerResult(true);
      req.breakerUntil = -1;
    }
    const hop = req.plan[req.hop];
    if (!hop) return this.complete(req, 'ok');
    switch (hop.type) {
      case 'breaker':
        const before = this.breaker?.state;
        const allowed = !this.breaker || !this.features.breaker || this.breaker.allow(this.now);
        if (this.breaker && this.breaker.state !== before) this.log({ t: this.now, kind: 'breaker', state: this.breaker.state });
        if (allowed) {
          req.breakerUntil = this.breaker && this.features.breaker ? hop.until : -1;
          return this.next(req);
        }
        // Circuito aberto: falha rápida com resposta degradada, sem chamar o serviço
        return this.complete(req, 'fallback');
      case 'fill':
        this.cache?.set(req.key, this.now);
        return this.next(req);
      default:
        return this.enqueue(req, this.stations.get(hop.station)!);
    }
  }

  private next(req: Req): void {
    const from = req.at;
    req.hop++;
    const hop = req.plan[req.hop];
    if (hop && 'station' in hop && hop.type !== 'fill') this.travel(req, from, hop.station);
    else this.runHop(req);
  }
  // #endregion

  // #region snippet:sim-station
  /** Escolhe a instância (balanceador), atende, enfileira ou rejeita */
  private enqueue(req: Req, st: Station): void {
    req.at = st.id;
    const inst = this.choose(st, this.multi(st) ? this.settings.lb : 'round-robin');
    if (!inst) return this.fail(req, 'rejected');
    const job: Job = { req, token: req.token, station: st, instance: inst, cancelled: false, failing: false };
    if (inst.busy.length < st.spec.capacity) this.start(job);
    else if (inst.queue.length < st.spec.queueSize) inst.queue.push(job);
    else {
      if (this.now - st.lastQueueFullEvent > 1000) {
        st.lastQueueFullEvent = this.now;
        this.log({ t: this.now, kind: 'queue-full', station: st.id });
      }
      this.fail(req, 'rejected');
    }
  }

  private choose(st: Station, strategy: LbStrategy): Instance | null {
    const ready = st.instances.filter((i) => i.alive && !i.draining && i.warmUntil <= this.now);
    if (!ready.length) return null;
    switch (strategy) {
      case 'least-connections':
        return ready.reduce((best, i) => (i.busy.length + i.queue.length < best.busy.length + best.queue.length ? i : best));
      case 'random':
        return ready[Math.floor(this.random() * ready.length)];
      default:
        return ready[st.rr++ % ready.length];
    }
  }
  // #endregion

  private multi(st: Station): boolean {
    return st.instances.length > 1;
  }

  private start(job: Job): void {
    job.instance.busy.push(job);
    const failing = this.random() < job.station.spec.failure;
    const slowFail = failing && job.station.spec.failSlow ? job.station.spec.failSlow : 1;
    const t = serviceTime(job.station.spec.latency * job.instance.slow * slowFail, this.random);
    job.failing = failing;
    this.push({ t: this.now + t, seq: 0, kind: 'done', job });
  }

  private finishJob(job: Job): void {
    if (job.cancelled) return; // instância derrubada: o atendimento já foi contado como falha
    const inst = job.instance;
    const idx = inst.busy.indexOf(job);
    if (idx >= 0) inst.busy.splice(idx, 1);
    job.station.served++;
    // Próximo da fila desta instância
    while (inst.queue.length && inst.busy.length < job.station.spec.capacity) {
      const nextJob = inst.queue.shift()!;
      if (!nextJob.cancelled) this.start(nextJob);
    }
    this.reap(job.station);
    const req = job.req;
    if (job.cancelled || job.token !== req.token || req.done) return; // trabalho desperdiçado (cliente desistiu)
    if (job.failing) return this.fail(req, 'error');
    const hop = req.plan[req.hop];
    if (hop?.type === 'cache') {
      if (this.cache?.get(req.key, this.now)) {
        req.hop = hop.skipTo - 1;
      }
      return this.next(req);
    }
    if (hop?.type === 'publish') {
      this.spawnAsync(hop.asyncPlan, job.station.id);
      return this.next(req);
    }
    this.next(req);
  }

  private spawnAsync(planId: string, from: string): void {
    const plan = this.scenario.asyncPlans?.[planId];
    if (!plan) return;
    const req: Req = { id: this.nextId++, type: planId, plan, hop: 0, start: this.now, attempt: 1, token: 0, done: false, async: true, key: 0, breakerUntil: -1, at: from };
    this.reqs.add(req);
    const mirror = this.scenario.nodes.find((n) => n.mirrorQueueOf === this.firstStation(plan));
    if (mirror) {
      this.addTransit(req.id, from, mirror.id, 'async', this.now + this.scenario.network);
      req.at = mirror.id;
    }
    this.travel(req, req.at, this.firstStation(plan));
  }

  // #region snippet:sim-failure
  /** Falha de um passo: breaker → fallback; política de retry → nova tentativa com backoff */
  private fail(req: Req, cause: Outcome): void {
    if (req.done) return;
    if (req.breakerUntil >= 0 && req.hop < req.breakerUntil) {
      this.breakerResult(false);
      return this.complete(req, 'fallback');
    }
    const policy = this.scenario.retry;
    if (policy && this.features.retry && !req.async && req.attempt < policy.maxAttempts) {
      const exp = policy.baseDelay * Math.pow(2, req.attempt - 1);
      const delay = policy.jitter && this.features.jitter ? this.random() * exp : exp;
      req.token++;
      this.retries++;
      this.addTransit(req.id, req.at, 'client', 'error', this.now + this.scenario.network);
      this.push({ t: this.now + delay, seq: 0, kind: 'retry', req, token: req.token });
      return;
    }
    this.complete(req, cause);
  }
  // #endregion

  private breakerResult(ok: boolean): void {
    const changed = this.breaker?.record(ok, this.now);
    if (changed) this.log({ t: this.now, kind: 'breaker', state: changed });
  }

  private complete(req: Req, outcome: Outcome): void {
    req.done = true;
    req.token++;
    this.reqs.delete(req);
    if (req.async) {
      if (outcome !== 'ok') {
        this.asyncFailed++;
        return;
      }
      this.asyncDone++;
      this.asyncT.push(this.now);
      this.asyncLatency.push(this.now - req.start);
      return;
    }
    this.totals[outcome]++;
    this.doneT.push(this.now);
    this.doneLatency.push(this.now - req.start);
    this.doneOutcome.push(outcome);
    this.doneType.push(req.type);
    if (outcome !== 'timeout') this.addTransit(req.id, req.at, 'client', outcome, this.now + this.scenario.network);
  }

  // ── Escala, utilização e amostragem ──

  private newInstance(st: Station, warmUntil: number): Instance {
    const n = st.instances.length;
    return { id: n, busy: [], queue: [], alive: true, warmUntil, draining: false, slow: st.spec.slowFactors?.[n] ?? 1 };
  }

  private reap(st: Station): void {
    st.instances = st.instances.filter((i) => !(i.draining && i.busy.length === 0 && i.queue.length === 0));
  }

  private aliveCount(st: Station): number {
    return st.instances.filter((i) => i.alive && !i.draining).length;
  }

  private account(t: number): void {
    for (const st of this.stations.values()) {
      let busy = 0;
      for (const i of st.instances) busy += i.busy.length;
      st.busyArea += busy * (t - st.lastChange);
      st.lastChange = t;
    }
  }

  private everySecond(): void {
    for (const st of this.stations.values()) {
      const cap = st.instances.filter((i) => i.alive && !i.draining && i.warmUntil <= this.now).length * st.spec.capacity;
      st.utilization = cap ? Math.min(1, st.busyArea / (cap * 1000)) : 0;
      st.busyArea = 0;
    }
    this.autoscale();
    this.trim();
    const m = this.metrics();
    const focus = this.stations.get(this.scenario.focus)!;
    this.series.push({
      t: this.now,
      throughput: m.throughput,
      p95: Number.isFinite(m.p95) ? m.p95 : 0,
      errorRate: m.errorRate,
      inflight: m.inflight,
      instances: this.aliveCount(focus),
      queue: focus.instances.reduce((s, i) => s + i.queue.length, 0),
    });
    if (this.series.length > SERIES_MAX) this.series.shift();
  }

  // #region snippet:autoscale
  /** Autoescala horizontal pela utilização média do último segundo, com aquecimento e drenagem */
  private autoscale(): void {
    const policy = this.scenario.autoscale;
    const st = this.stations.get(this.scenario.focus);
    if (!policy || !st || !this.features.autoscale) return;
    const active = st.instances.filter((i) => i.alive && !i.draining);
    for (const i of active) {
      if (i.warmUntil > 0 && i.warmUntil <= this.now) {
        i.warmUntil = 0;
        this.log({ t: this.now, kind: 'warm', station: st.id, instances: active.length });
      }
    }
    const warming = active.some((i) => i.warmUntil > this.now);
    this.upStreak = st.utilization > policy.high ? this.upStreak + 1 : 0;
    this.downStreak = st.utilization < policy.low ? this.downStreak + 1 : 0;
    if (this.upStreak >= policy.upChecks && active.length < policy.max && !warming) {
      st.instances.push(this.newInstance(st, this.now + policy.warmup));
      this.upStreak = 0;
      this.log({ t: this.now, kind: 'scale-out', station: st.id, instances: active.length + 1 });
    } else if (this.downStreak >= policy.downChecks && active.length > Math.max(policy.min, this.settings.instances)) {
      active[active.length - 1].draining = true;
      this.downStreak = 0;
      this.reap(st);
      this.log({ t: this.now, kind: 'scale-in', station: st.id, instances: active.length - 1 });
    }
  }
  // #endregion

  private trim(): void {
    const cut = this.now - WINDOW_MS;
    let i = 0;
    while (i < this.doneT.length && this.doneT[i] < cut) i++;
    this.doneT.splice(0, i);
    this.doneLatency.splice(0, i);
    this.doneOutcome.splice(0, i);
    this.doneType.splice(0, i);
    let j = 0;
    while (j < this.asyncT.length && this.asyncT[j] < cut) j++;
    this.asyncT.splice(0, j);
    this.asyncLatency.splice(0, j);
    let k = 0;
    while (k < this.attemptsT.length && this.attemptsT[k] < cut) k++;
    this.attemptsT.splice(0, k);
    for (const [id, tr] of this.transit) if (tr.end <= this.now) this.transit.delete(id);
  }

  private log(e: SimEvent): void {
    this.events.unshift(e);
    if (this.events.length > EVENT_LOG_MAX) this.events.pop();
  }

  // ── Leituras para a interface ──

  // #region snippet:metrics
  /** Métricas da janela dos últimos 5 s simulados, derivadas apenas dos eventos registrados */
  metrics(): Metrics {
    const cut = this.now - WINDOW_MS;
    const span = Math.min(WINDOW_MS, Math.max(1, this.now)) / 1000;
    const window = { ok: 0, fallback: 0, error: 0, timeout: 0, rejected: 0 } as Record<Outcome, number>;
    const lat: number[] = [];
    const byType: Metrics['byType'] = {};
    for (const rt of this.scenario.requestTypes) byType[rt.id] = { ok: 0, fallback: 0, failed: 0 };
    for (let i = this.doneT.length - 1; i >= 0 && this.doneT[i] >= cut; i--) {
      const o = this.doneOutcome[i];
      window[o]++;
      const bt = byType[this.doneType[i]];
      if (bt) bt[o === 'ok' ? 'ok' : o === 'fallback' ? 'fallback' : 'failed']++;
      if (this.doneOutcome[i] === 'ok' || this.doneOutcome[i] === 'fallback') lat.push(this.doneLatency[i]);
    }
    lat.sort((a, b) => a - b);
    const count = OUTCOMES.reduce((s, o) => s + window[o], 0);
    const asyncLat = this.asyncLatency.filter((_, i) => this.asyncT[i] >= cut).sort((a, b) => a - b);
    const lookups = this.cache ? this.cache.hits + this.cache.misses : 0;
    return {
      t: this.now,
      throughput: count / span,
      p50: percentile(lat, 50),
      p95: percentile(lat, 95),
      p99: percentile(lat, 99),
      errorRate: count ? (window.error + window.timeout + window.rejected) / count : 0,
      window,
      totals: { ...this.totals },
      started: this.started,
      inflight: [...this.reqs].filter((r) => !r.async).length,
      retries: this.retries,
      attemptsPerSecond: this.attemptsT.filter((t) => t >= cut).length / span,
      asyncDone: this.asyncDone,
      asyncFailed: this.asyncFailed,
      backlog: [...this.reqs].filter((r) => r.async).length,
      asyncP95: percentile(asyncLat, 95),
      cacheHitRatio: this.cache && lookups ? this.cache.hits / lookups : this.cache ? 0 : null,
      breaker: this.breaker && this.features.breaker ? this.breaker.state : null,
      byType,
    };
  }
  // #endregion

  stationView(id: string): StationView | null {
    const st = this.stations.get(id);
    if (!st) return null;
    const instances = st.instances.map((i) => ({
      alive: i.alive,
      warming: i.alive && i.warmUntil > this.now,
      draining: i.draining,
      busy: i.busy.length,
      queue: i.queue.length,
    }));
    return {
      instances,
      busy: instances.reduce((s, i) => s + i.busy, 0),
      capacity: st.spec.capacity * st.instances.filter((i) => i.alive && !i.draining).length,
      queue: instances.reduce((s, i) => s + i.queue, 0),
      utilization: st.utilization,
      served: st.served,
    };
  }

  dots(): Dot[] {
    const out: Dot[] = [];
    for (const [id, tr] of this.transit) {
      if (tr.end <= this.now || tr.start > this.now) continue;
      out.push({ id, from: tr.from, to: tr.to, progress: (this.now - tr.start) / (tr.end - tr.start), kind: tr.kind });
      if (out.length >= MAX_DOTS) break;
    }
    return out;
  }

  // ── Heap de eventos ──

  private push(ev: Ev): void {
    ev.seq = this.seq++;
    const h = this.heap;
    h.push(ev);
    let i = h.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.before(h[p], ev)) break;
      h[i] = h[p];
      i = p;
    }
    h[i] = ev;
  }

  private pop(): Ev | undefined {
    const h = this.heap;
    if (!h.length) return undefined;
    const top = h[0];
    const last = h.pop()!;
    if (h.length) {
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        const cand = (j: number) => j < h.length && this.before(h[j], m === i ? last : h[m]);
        if (cand(l)) m = l;
        if (cand(r)) m = r;
        if (m === i) break;
        h[i] = h[m];
        i = m;
      }
      h[i] = last;
    }
    return top;
  }

  private before(a: Ev, b: Ev): boolean {
    return a.t < b.t || (a.t === b.t && a.seq < b.seq);
  }
}
