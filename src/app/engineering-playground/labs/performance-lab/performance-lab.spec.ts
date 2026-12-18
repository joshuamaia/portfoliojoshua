import { clearStoredPreferences, useLang } from '../../../testing/test-icons';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EXPERIMENT, EXPERIMENTS, expensive, sanitizeConfig, workerSetup } from './experiments';
import { BoundedCache, PerfRequest, binarySearch, crunch, debounce, linearSearch, memoize, throttle, visibleRange } from './perf.core';
import { PerformanceLabComponent } from './performance-lab.component';
import { SNIPPETS } from './performance-lab.snippets';
import { INFO } from './performance.content';
import { Setup, runBenchmark, watchLongTasks } from './runner';
import { difference, droppedFrames, opsPerSecond, summarize } from './stats';

const signal = () => new AbortController().signal;

describe('Performance Lab: métricas', () => {
  beforeEach(() => clearStoredPreferences());

  it('resumo: mediana, média, p95, variação e amostra vazia', () => {
    const s = summarize([1, 2, 3, 4, 100]);
    expect([s.runs, s.total, s.mean, s.median, s.p95, s.min, s.max]).toEqual([5, 110, 22, 3, 100, 1, 100]);
    expect(summarize([2, 4]).median).toBe(3);
    expect(summarize([5, 5, 5]).variation).toBe(0);
    expect(summarize([]).median).toBe(0);
  });

  it('ops/s, diferença percentual e quadros perdidos', () => {
    expect(opsPerSecond(100, 2)).toBe(50_000);
    expect(opsPerSecond(100, 0)).toBe(0);
    expect(difference(10, 5)).toBe(-50);
    expect(difference(10, 15)).toBe(50);
    expect(difference(0, 5)).toBeNull();
    expect(droppedFrames([16, 16, 16, 16, 64], 16)).toBe(3);
    expect(droppedFrames([], 16)).toBe(0);
  });

  it('sem suporte a Long Tasks, informa null em vez de inventar um número', () => {
    const original = Object.getOwnPropertyDescriptor(PerformanceObserver, 'supportedEntryTypes')!;
    Object.defineProperty(PerformanceObserver, 'supportedEntryTypes', { configurable: true, get: () => [] });
    expect(watchLongTasks().stop()).toBeNull();
    Object.defineProperty(PerformanceObserver, 'supportedEntryTypes', original);
  });
});

describe('Performance Lab: executor', () => {
  beforeEach(() => clearStoredPreferences());

  it('descarta o aquecimento, alterna a ordem, confere resultados e libera recursos', async () => {
    const order: string[] = [];
    let disposed = 0;
    const setup: Setup = { prep: [], operations: 1, once: true, dispose: () => disposed++, variants: ['a', 'b'].map((id) => ({ id, run: () => (order.push(id), 7) })) };
    const r = await runBenchmark(setup, { repetitions: 3, warmup: 1, signal: signal() });
    expect(order.join('')).toBe('abbaabba');
    expect(r.variants.map((v) => v.samples.length)).toEqual([3, 3]);
    expect(r.consistent).toBeTrue();
    expect(disposed).toBe(1);
  });

  it('aponta versões que chegam a resultados diferentes', async () => {
    const r = await runBenchmark({ prep: [], operations: 1, once: true, variants: [{ id: 'a', run: () => 1 }, { id: 'b', run: () => 2 }] }, { repetitions: 1, warmup: 0, signal: signal() });
    expect(r.consistent).toBeFalse();
  });

  it('cancelar interrompe entre amostras e libera recursos', async () => {
    const control = new AbortController();
    let runs = 0;
    let disposed = 0;
    const setup: Setup = { prep: [], operations: 1, once: true, dispose: () => disposed++, variants: [{ id: 'a', run: () => (++runs === 3 && control.abort(), runs) }] };
    await expectAsync(runBenchmark(setup, { repetitions: 50, warmup: 0, signal: control.signal })).toBeRejected();
    expect(runs).toBe(3);
    expect(disposed).toBe(1);
  });
});

describe('Performance Lab: algoritmos', () => {
  beforeEach(() => clearStoredPreferences());

  it('buscas, memoização e cache devolvem o mesmo que a versão direta', () => {
    const sorted = [1, 3, 5, 7, 9];
    for (let i = 0; i <= 10; i++) expect(binarySearch(sorted, i)).toBe(linearSearch(sorted, i));
    let calls = 0;
    const fast = memoize((n: number) => (calls++, expensive(n)));
    expect(fast(5)).toBe(expensive(5));
    expect(fast(5)).toBe(expensive(5));
    expect(calls).toBe(1);
    const cache = new BoundedCache<number, number>(2);
    for (const k of [1, 2, 1, 3, 1, 2]) expect(cache.get(k, (x) => x * 10)).toBe(k * 10);
    expect([cache.hits, cache.misses]).toEqual([2, 4]); // 3 expulsou o 2, usado há mais tempo
  });

  it('dividir o processamento não muda a soma; faixa visível respeita os limites', () => {
    const values = Float64Array.from({ length: 50 }, (_, i) => i * 997);
    expect(crunch(values.subarray(0, 20), 2) + crunch(values.subarray(20), 2)).toBe(crunch(values, 2));
    expect(visibleRange(0, 280, 28, 1000)).toEqual({ from: 0, to: 14 });
    expect(visibleRange(28_000, 280, 28, 1000)).toEqual({ from: 996, to: 1000 });
    expect(visibleRange(0, 280, 28, 0)).toEqual({ from: 0, to: 0 });
  });

  it('debounce executa uma vez no fim; throttle, em ritmo fixo com a última garantida', async () => {
    const count = { debounce: 0, throttle: 0 };
    const d = debounce(() => count.debounce++, 60);
    const t = throttle(() => count.throttle++, 60);
    for (let i = 0; i < 10; i++) {
      d.call();
      t.call();
      await new Promise((r) => setTimeout(r, 12));
    }
    await new Promise((r) => setTimeout(r, 120));
    expect(count.debounce).toBe(1);
    expect(count.throttle).toBeGreaterThanOrEqual(2);
    expect(count.throttle).toBeLessThan(10);
  });

  it('a configuração só aceita valores oferecidos', () => {
    expect(sanitizeConfig(EXPERIMENT['array-map'], { records: 1e9, operations: 10 })).toEqual({ records: 10_000, operations: 10, complexity: 2, repetitions: 10 });
  });

  it('workers: divide, transfere, soma e encerra; cancelar rejeita e encerra', async () => {
    let alive = 0;
    const fake = (silent: boolean) => () => {
      alive++;
      const w = { onmessage: null as ((e: { data: unknown }) => void) | null, postMessage: (m: PerfRequest) => silent || queueMicrotask(() => w.onmessage?.({ data: { sum: crunch(m.values, m.complexity), values: m.values } })), terminate: () => alive-- };
      return w as unknown as Worker;
    };
    const config = { records: 1000, complexity: 1, workers: 3, repetitions: 5 };
    const r = await runBenchmark(await workerSetup(config, signal(), fake(false)), { repetitions: 2, warmup: 1, signal: signal() });
    expect(r.consistent).toBeTrue();
    expect(alive).toBe(0);
    const control = new AbortController();
    const pending = workerSetup(config, control.signal, fake(true));
    control.abort();
    await expectAsync(pending).toBeRejected();
    expect(alive).toBe(0);
  });
});

describe('PerformanceLabComponent', () => {
  let fixture: ComponentFixture<PerformanceLabComponent>;
  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    clearStoredPreferences();
    Object.keys(localStorage).filter((k) => k.startsWith('engPlayground:v1:performance')).forEach((k) => localStorage.removeItem(k));
    await TestBed.configureTestingModule({ imports: [PerformanceLabComponent], providers: [provideRouter([])] }).compileComponents();
    fixture = TestBed.createComponent(PerformanceLabComponent);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
  });
  afterEach(() => fixture.nativeElement.remove());

  for (const id of EXPERIMENTS) {
    it(`executa "${id}" com a menor carga, com resultados consistentes`, async () => {
      const c = fixture.componentInstance;
      c.select(id, false);
      for (const p of EXPERIMENT[id].params) c.setParam(p.id, String(p.options[0]));
      fixture.detectChanges();
      await c.run();
      fixture.detectChanges();
      expect(c.status()).toBe('idle');
      expect(c.result()!.consistent).toBeTrue();
      expect(c.rows().length).toBe(EXPERIMENT[id].variants.length);
      expect(el().querySelectorAll('.bc-row').length).toBe(EXPERIMENT[id].variants.length);
      expect(c.past().length).toBe(1);
      expect(SNIPPETS[INFO[id].snippet]).toBeDefined();
      expect(el().querySelector('.pf-stage')!.childElementCount).toBe(0);
    });
  }

  it('medidas estruturais: menos nós, menos linhas criadas, menos filhos verificados', async () => {
    const c = fixture.componentInstance;
    const extra = async (id: (typeof EXPERIMENTS)[number], key: string) => {
      c.select(id, false);
      for (const p of EXPERIMENT[id].params) c.setParam(p.id, String(p.options[0]));
      fixture.detectChanges();
      await c.run();
      return c.result()!.variants.map((v) => v.extra[key]);
    };
    const [full, virtual] = await extra('virtual', 'nodes');
    expect(virtual).toBeLessThan(full / 3);
    const [object, byId] = await extra('track', 'created');
    expect(object).toBe(100);
    expect(byId).toBeLessThanOrEqual(1);
    const [eager, onPush] = await extra('onpush', 'checks');
    expect(eager).toBeGreaterThanOrEqual(50);
    expect(onPush).toBe(0);
  });

  it('cancela sem registrar; histórico é salvo e apagado; textos em inglês', async () => {
    const c = fixture.componentInstance;
    const running = c.run();
    c.cancel();
    await running;
    expect(c.status()).toBe('cancelled');
    expect(c.history()).toEqual([]);
    c.setParam('records', '100');
    c.setParam('repetitions', '5');
    await c.run();
    expect(localStorage.getItem('engPlayground:v1:performance:history')).toContain('array-map');
    useLang('en');
    fixture.detectChanges();
    expect(el().textContent).toContain('Values measured just now');
    c.clearHistory();
    expect(localStorage.getItem('engPlayground:v1:performance:history')).toBeNull();
  });
});
