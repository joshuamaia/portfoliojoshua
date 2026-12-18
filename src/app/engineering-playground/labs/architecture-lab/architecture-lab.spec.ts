import { clearStoredPreferences } from '../../../testing/test-icons';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LAB_STORAGE_PREFIX } from '../../shared/lab-storage.service';
import { ArchitectureLabComponent } from './architecture-lab.component';
import { SNIPPETS } from './architecture-lab.snippets';
import { SCENARIOS, defaultSettings } from './scenarios';
import { Simulation } from './sim.engine';
import { Settings } from './sim.model';
import { CircuitBreaker, LruCache, nextArrival, percentile, rng, serviceTime, zipfSampler } from './sim.parts';

function run(id: string, mod: (s: Settings) => Settings = (s) => s, seconds = 40, features: Partial<Simulation['features']> = {}, seed = 42): Simulation {
  const sc = SCENARIOS.find((s) => s.id === id)!;
  const sim = new Simulation(sc, mod(defaultSettings(sc)), seed);
  Object.assign(sim.features, features);
  for (let i = 0; i < seconds * 10; i++) sim.advance(100);
  return sim;
}

describe('Architecture Lab — peças do modelo', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  it('Circuit Breaker: fechado → aberto → meio-aberto → fechado (ou reaberto)', () => {
    const cb = new CircuitBreaker({ window: 10, minCalls: 4, threshold: 0.5, openMs: 1000, halfOpenCalls: 2 });
    expect(cb.allow(0)).toBeTrue();
    cb.record(true, 0);
    cb.record(false, 0);
    cb.record(true, 0);
    expect(cb.record(false, 10)).toBe('open'); // 2/4 = 50%
    expect(cb.allow(500)).toBeFalse();
    expect(cb.allow(1010)).toBeTrue();
    expect(cb.state).toBe('half-open');
    expect(cb.allow(1011)).toBeTrue();
    expect(cb.allow(1012)).toBeFalse(); // só 2 chamadas de teste
    expect(cb.record(true, 1020)).toBeNull();
    expect(cb.record(true, 1030)).toBe('closed');
    // Em meio-aberto, uma falha reabre
    for (let i = 0; i < 4; i++) cb.record(false, 2000);
    expect(cb.state).toBe('open');
    cb.allow(3100);
    expect(cb.record(false, 3100)).toBe('open');
  });

  it('cache LRU respeita capacidade, ordem de uso e TTL', () => {
    const c = new LruCache(2, 100);
    c.set(1, 0);
    c.set(2, 0);
    expect(c.get(1, 10)).toBeTrue(); // 1 vira o mais recente
    c.set(3, 10); // expulsa 2
    expect(c.get(2, 10)).toBeFalse();
    expect(c.get(1, 50)).toBeTrue();
    expect(c.get(1, 101)).toBeFalse(); // expirou
    expect(c.size).toBe(1);
    expect(c.hits).toBe(2);
    expect(c.misses).toBe(2);
  });

  it('Zipf concentra acessos nas primeiras chaves; percentil e tempos de serviço são coerentes', () => {
    const r = rng(7);
    const sample = zipfSampler(1000);
    const counts = new Map<number, number>();
    for (let i = 0; i < 20000; i++) {
      const k = sample(r);
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    expect(counts.get(0)!).toBeGreaterThan(counts.get(9) ?? 0);
    const top10 = [...Array(10).keys()].reduce((s, k) => s + (counts.get(k) ?? 0), 0);
    expect(top10 / 20000).toBeGreaterThan(0.3);
    expect(percentile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 50)).toBe(5);
    expect(percentile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 95)).toBe(10);
    expect(Number.isNaN(percentile([], 50))).toBeTrue();
    let sum = 0;
    let gaps = 0;
    for (let i = 0; i < 20000; i++) {
      sum += serviceTime(100, r);
      gaps += nextArrival(50, r);
    }
    expect(sum / 20000).toBeGreaterThan(95);
    expect(sum / 20000).toBeLessThan(105);
    expect(gaps / 20000).toBeCloseTo(20, 0); // 50 req/s → 20 ms entre chegadas
  });
});

describe('Architecture Lab — simulação', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  it('há 8 cenários com estação em foco válida, arestas entre nós existentes e planos coerentes', () => {
    expect(SCENARIOS.length).toBeGreaterThanOrEqual(8);
    for (const sc of SCENARIOS) {
      const ids = new Set(sc.nodes.map((n) => n.id));
      expect(sc.nodes.find((n) => n.id === sc.focus)?.station).withContext(sc.id).toBeDefined();
      for (const [a, b] of sc.edges) expect(ids.has(a) && ids.has(b)).withContext(`${sc.id} ${a}-${b}`).toBeTrue();
      for (const rt of [...sc.requestTypes.map((r) => r.plan), ...Object.values(sc.asyncPlans ?? {})])
        for (const hop of rt) if ('station' in hop) expect(sc.nodes.find((n) => n.id === hop.station)?.station).withContext(`${sc.id} ${hop.station}`).toBeDefined();
    }
  });

  it('é determinística (mesma semente → mesmos números) e a vazão acompanha a taxa de chegada', () => {
    const a = run('monolith');
    const b = run('monolith');
    expect(a.metrics()).toEqual(b.metrics());
    expect(run('monolith', (s) => s, 40, {}, 7).metrics().started).not.toBe(a.metrics().started);
    const m = a.metrics();
    expect(m.throughput).toBeGreaterThan(30);
    expect(m.throughput).toBeLessThan(50);
    expect(m.p50).toBeLessThanOrEqual(m.p95);
    expect(m.p95).toBeLessThanOrEqual(m.p99);
    // Toda requisição gerada termina em algum resultado ou ainda está em andamento
    const done = Object.values(m.totals).reduce((s, x) => s + x, 0);
    expect(done + m.inflight).toBe(m.started);
  });

  it('carga perto da capacidade piora mais o p95 que o p50 (teoria das filas)', () => {
    const light = run('monolith', (s) => ({ ...s, rps: 20 })).metrics();
    const heavy = run('monolith', (s) => ({ ...s, rps: 95 })).metrics();
    expect(heavy.p95 - light.p95).toBeGreaterThan(heavy.p50 - light.p50);
  });

  it('least-connections evita o nó degradado melhor que round-robin', () => {
    const rr = run('load-balancer').metrics();
    const lc = run('load-balancer', (s) => ({ ...s, lb: 'least-connections' })).metrics();
    expect(lc.p95).toBeLessThan(rr.p95 / 2);
    expect(lc.errorRate).toBeLessThan(rr.errorRate);
  });

  it('microsserviços isolam a falha: pagamentos falhando não derrubam a navegação', () => {
    const m = run('microservices', (s) => ({ ...s, failure: 0.6 })).metrics();
    expect(m.byType['browse'].failed).toBe(0);
    expect(m.byType['checkout'].failed).toBeGreaterThan(m.byType['checkout'].ok / 2);
  });

  it('Circuit Breaker abre e troca timeouts por fallback rápido; desligado, tudo estoura o timeout', () => {
    const on = run('circuit-breaker');
    const off = run('circuit-breaker', (s) => s, 40, { breaker: false });
    expect(on.events.some((e) => e.kind === 'breaker' && e.state === 'open')).toBeTrue();
    expect(on.metrics().window.fallback).toBeGreaterThan(0);
    expect(on.metrics().p95).toBeLessThan(500);
    expect(off.metrics().window.timeout).toBeGreaterThan(off.metrics().window.ok);
    const healthy = run('circuit-breaker', (s) => ({ ...s, failure: 0 }));
    expect(healthy.metrics().breaker).toBe('closed');
  });

  it('cache aside aquece: a taxa de acerto sobe e o banco recebe menos leituras', () => {
    const cold = run('cache-aside', (s) => s, 2);
    const warm = run('cache-aside', (s) => s, 40);
    expect(warm.metrics().cacheHitRatio!).toBeGreaterThan(cold.metrics().cacheHitRatio!);
    expect(warm.metrics().cacheHitRatio!).toBeGreaterThan(0.5);
    const db = warm.stationView('db')!;
    expect(db.served).toBeLessThan(warm.metrics().started * 0.6);
  });

  it('retry eleva o sucesso, mas amplifica as tentativas por segundo', () => {
    const without = run('retry-backoff', (s) => s, 40, { retry: false }).metrics();
    const withRetry = run('retry-backoff').metrics();
    expect(without.errorRate).toBeGreaterThan(0.2);
    expect(withRetry.errorRate).toBeLessThan(0.05);
    expect(withRetry.attemptsPerSecond).toBeGreaterThan(withRetry.throughput * 1.2);
    expect(withRetry.retries).toBeGreaterThan(0);
  });

  it('orientado a eventos: cliente responde rápido e o backlog cresce quando os consumidores não dão conta', () => {
    const ok = run('event-driven').metrics();
    const over = run('event-driven', (s) => ({ ...s, rps: 30 })).metrics();
    expect(over.p95).toBeLessThan(300);
    expect(over.backlog).toBeGreaterThan(ok.backlog + 100);
    expect(over.asyncP95).toBeGreaterThan(ok.asyncP95);
  });

  it('autoescala adiciona instâncias sob carga (com aquecimento) e remove quando a carga cai', () => {
    const sim = run('autoscaling', (s) => ({ ...s, rps: 150 }), 40);
    const peak = sim.stationView('app')!.instances.length;
    expect(peak).toBeGreaterThanOrEqual(4);
    expect(sim.events.some((e) => e.kind === 'scale-out')).toBeTrue();
    expect(sim.events.some((e) => e.kind === 'warm')).toBeTrue();
    sim.apply({ ...sim.currentSettings, rps: 5 });
    for (let i = 0; i < 600; i++) sim.advance(100);
    expect(sim.stationView('app')!.instances.length).toBeLessThan(peak);
    expect(sim.events.some((e) => e.kind === 'scale-in')).toBeTrue();
    // Mudar outro parâmetro não desfaz a escala atual
    const before = sim.stationView('app')!.instances.length;
    sim.apply({ ...sim.currentSettings, timeout: 3000 });
    expect(sim.stationView('app')!.instances.length).toBe(before);
  });

  it('derrubar uma instância falha o que estava nela, registra o evento e recuperar a devolve', () => {
    const sim = run('monolith', (s) => ({ ...s, rps: 80 }), 5);
    expect(sim.killInstance()).toBeTrue();
    expect(sim.events[0].kind).toBe('instance-down');
    expect(sim.stationView('app')!.instances.filter((i) => !i.alive).length).toBe(1);
    expect(sim.recoverInstance()).toBeTrue();
    expect(sim.stationView('app')!.instances.every((i) => i.alive)).toBeTrue();
  });

  it('fila cheia rejeita (503) e timeout curto vira falha por timeout', () => {
    const full = run('monolith', (s) => ({ ...s, rps: 200, queueSize: 2 }), 10).metrics();
    expect(full.totals.rejected).toBeGreaterThan(0);
    const short = run('monolith', (s) => ({ ...s, timeout: 200 }), 10).metrics();
    expect(short.totals.timeout).toBeGreaterThan(0);
  });
});

describe('Architecture Lab — componente', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  const clear = () => Object.keys(localStorage).filter((k) => k.startsWith(LAB_STORAGE_PREFIX)).forEach((k) => localStorage.removeItem(k));
  beforeEach(() => {
    clear();
    TestBed.configureTestingModule({ imports: [ArchitectureLabComponent], providers: [provideRouter([])] });
  });
  afterEach(clear);

  it('todos os trechos de código exibidos existem no fonte', () => {
    const c = TestBed.createComponent(ArchitectureLabComponent).componentInstance;
    for (const ref of c.code) expect(SNIPPETS[ref.id]).withContext(ref.id).toBeDefined();
  });

  it('mostra o aviso de simulação educacional, o diagrama e troca de cenário lembrando a escolha', () => {
    const fixture = TestBed.createComponent(ArchitectureLabComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.al-banner')!.textContent).toContain('Simulação educacional');
    expect(el.querySelectorAll('.ad-node').length).toBe(SCENARIOS[0].nodes.length);
    fixture.componentInstance.selectScenario('cache-aside');
    fixture.detectChanges();
    expect(el.querySelectorAll('.ad-node').length).toBe(4);
    expect(TestBed.createComponent(ArchitectureLabComponent).componentInstance.scenario().id).toBe('cache-aside');
  });

  it('ajustes e ações chegam à simulação', () => {
    const fixture = TestBed.createComponent(ArchitectureLabComponent);
    fixture.detectChanges();
    const c = fixture.componentInstance;
    c.set('instances', { target: { value: '3' } } as unknown as Event, 1, true);
    fixture.detectChanges();
    expect(c.settings().instances).toBe(3);
    expect(c.nodes().find((n) => n.id === 'app')!.view!.instances.length).toBe(3);
    c.kill();
    fixture.detectChanges();
    expect(c.canRecover()).toBeTrue();
    expect(fixture.nativeElement.querySelector('.al-log li').textContent).toContain('caiu');
  });
});
