import { ComponentRef, Type, ViewContainerRef } from '@angular/core';
import { L } from '../../../i18n/i18n';
import { l } from '../../lab.model';
import { rng, zipfSampler } from '../architecture-lab/sim.parts';
import { EagerParentComponent, FullListComponent, OnPushParentComponent, ROW_HEIGHT, Row, TrackIdComponent, TrackObjectComponent, VirtualListComponent, checks } from './bench-views.component';
import { BoundedCache, PerfRequest, PerfResponse, binarySearch, crunch, debounce, linearSearch, memoize, throttle } from './perf.core';
import { Setup, Variant, yieldToMain } from './runner';

export const EXPERIMENTS = ['array-map', 'array-set', 'search', 'workers', 'memo', 'virtual', 'track', 'events', 'cache', 'onpush', 'batch', 'dom'] as const;
export type ExperimentId = (typeof EXPERIMENTS)[number];
export type Config = Record<string, number>;

export interface ParamSpec {
  id: string;
  label: L;
  options: number[];
  value: number;
}

/** Medida usada na comparação principal */
export interface Primary {
  /** 'time' usa a mediana das amostras; senão, o nome de uma medida extra */
  key: string;
}

export interface Stage {
  /** Área visível onde os experimentos de interface montam seus elementos */
  el: HTMLElement;
  views: ViewContainerRef;
}

export interface Experiment {
  id: ExperimentId;
  params: ParamSpec[];
  /** A primeira versão é a base da comparação */
  variants: { id: string; name: L }[];
  primary: Primary;
  usesStage?: boolean;
  /** Repetições fixas (o experimento de eventos acontece em tempo real) */
  fixedRuns?: { repetitions: number; warmup: number };
  setup: (c: Config, stage: Stage | null, signal: AbortSignal) => Setup | Promise<Setup>;
}

const p = (id: string, pt: string, en: string, options: number[], value: number): ParamSpec => ({ id, label: l(pt, en), options, value });
const RECORDS = (options: number[], value: number) => p('records', 'Registros', 'Records', options, value);
const OPERATIONS = (options: number[], value: number) => p('operations', 'Operações', 'Operations', options, value);
const COMPLEXITY = p('complexity', 'Complexidade dos dados (1 número, 2 texto curto, 3 texto longo)', 'Data complexity (1 number, 2 short text, 3 long text)', [1, 2, 3], 2);
export const REPETITIONS = p('repetitions', 'Repetições', 'Repetitions', [5, 10, 20, 40], 10);

type Key = number | string;
/** Mesma chave lógica em três formatos, para comparar o custo de comparação e de hash */
export const makeKey = (i: number, complexity: number): Key => (complexity === 1 ? i : complexity === 2 ? `k${i}` : `${'registro-'.repeat(8)}${i}`);

function keys(c: Config): { all: Key[]; wanted: Key[] } {
  const random = rng(42);
  const all = Array.from({ length: c['records'] }, (_, i) => makeKey(i, c['complexity']));
  // Metade das buscas não encontra nada: o pior caso também conta
  const wanted = Array.from({ length: c['operations'] }, (_, i) => makeKey(Math.floor(random() * c['records']) + (i % 2 ? c['records'] : 0), c['complexity']));
  return { all, wanted };
}

const timed = <T>(id: string, prep: Setup['prep'], fn: () => T): T => {
  const t0 = performance.now();
  const out = fn();
  prep.push({ id, ms: performance.now() - t0 });
  return out;
};

function shuffle<T>(items: T[], seed: number): T[] {
  const random = rng(seed);
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/** Função cara e pura, usada nos experimentos de memoização e cache */
export function expensive(n: number): number {
  let x = n + 1;
  for (let i = 0; i < 2000; i++) x = (x * 48271) % 2147483647;
  return x % 1000;
}

export const makeRows = (n: number, offset = 0): Row[] => Array.from({ length: n }, (_, i) => ({ id: i, name: `Item ${i}`, value: (i * 37 + offset) % 1000 }));

const nodesIn = (el: HTMLElement) => el.querySelectorAll('*').length;

function mount<T>(stage: Stage, type: Type<T>): ComponentRef<T> {
  const ref = stage.views.createComponent(type);
  stage.el.appendChild(ref.location.nativeElement);
  return ref;
}

/** Leitura de layout: obriga o navegador a concluir o cálculo, que entra no tempo medido */
const flushLayout = (el: HTMLElement) => el.offsetHeight;

interface ListLike {
  rows: { set(rows: Row[]): void };
}

/** Experimento com uma lista montada do zero a cada amostra */
function renderVariant<T extends ListLike>(id: string, stage: Stage, type: Type<T>, rows: Row[], scroll?: (ref: ComponentRef<T>) => void): Variant {
  let ref: ComponentRef<T>;
  return {
    id,
    before: () => {
      ref = mount(stage, type);
      ref.changeDetectorRef.detectChanges();
    },
    run: () => {
      ref.instance.rows.set(rows);
      ref.changeDetectorRef.detectChanges();
      flushLayout(stage.el);
      scroll?.(ref);
      return rows.length;
    },
    extra: () => ({ nodes: nodesIn(stage.el) }),
    after: () => ref.destroy(),
  };
}

function updateVariant<T extends ListLike>(id: string, stage: Stage, type: Type<T>, size: number): Variant {
  let ref: ComponentRef<T>;
  let observer: MutationObserver;
  let round = 0;
  let created = 0;
  const count = (records: MutationRecord[]) => (created += records.reduce((s, r) => s + [...r.addedNodes].filter((n) => n.nodeType === Node.ELEMENT_NODE).length, 0));
  let next: Row[] = [];
  return {
    id,
    before: () => {
      ref = mount(stage, type);
      ref.instance.rows.set(makeRows(size));
      ref.changeDetectorRef.detectChanges();
      flushLayout(stage.el);
      // Simula uma nova resposta da API: mesmos ids, objetos novos, um valor diferente e a primeira linha no fim
      const fresh = makeRows(size, ++round);
      next = [...fresh.slice(1), fresh[0]];
      created = 0;
      observer = new MutationObserver(count);
      observer.observe(ref.location.nativeElement, { childList: true });
    },
    run: () => {
      ref.instance.rows.set(next);
      ref.changeDetectorRef.detectChanges();
      flushLayout(stage.el);
      return size;
    },
    extra: () => {
      count(observer.takeRecords());
      return { created };
    },
    after: () => {
      observer.disconnect();
      ref.destroy();
    },
  };
}

// #region snippet:workers
const createWorker = (): Worker => new Worker(new URL('./perf.worker', import.meta.url), { type: 'module' });

const send = (worker: Worker, request: PerfRequest, signal: AbortSignal): Promise<PerfResponse> =>
  new Promise((resolve, reject) => {
    worker.onmessage = ({ data }: MessageEvent<PerfResponse>) => resolve(data);
    worker.onerror = (e) => reject(new Error(e.message || 'worker'));
    signal.addEventListener('abort', () => reject(signal.reason), { once: true }); // worker encerrado não responde
    // O buffer é transferido, sem cópia: a thread principal perde o acesso até a resposta
    worker.postMessage(request, [request.values.buffer]);
  });

export async function workerSetup(c: Config, signal: AbortSignal, factory: () => Worker = createWorker): Promise<Setup> {
  const prep: Setup['prep'] = [];
  const random = rng(7);
  const values = Float64Array.from({ length: c['records'] }, () => Math.floor(random() * 1e6));
  const n = c['workers'];
  const size = Math.ceil(values.length / n);
  const parts = Array.from({ length: n }, (_, i) => values.slice(i * size, (i + 1) * size));
  const t0 = performance.now();
  const pool = Array.from({ length: n }, factory);
  const dispose = () => pool.forEach((w) => w.terminate());
  signal.addEventListener('abort', dispose, { once: true });
  // Aguarda cada worker responder: carregar o script faz parte do custo de criação
  await Promise.all(pool.map((w) => send(w, { values: new Float64Array(1), complexity: 1 }, signal)));
  prep.push({ id: 'spawn', ms: performance.now() - t0 });
  return {
    prep,
    operations: values.length,
    once: true,
    dispose,
    variants: [
      { id: 'main', run: () => crunch(values, c['complexity']) },
      {
        id: 'workers',
        run: async () => {
          const replies = await Promise.all(parts.map((part, i) => send(pool[i], { values: part, complexity: c['complexity'] }, signal)));
          replies.forEach((r, i) => (parts[i] = r.values));
          return replies.reduce((s, r) => s + r.sum, 0);
        },
      },
    ],
  };
}
// #endregion

// #region snippet:events
/** Eventos reais em intervalos fixos; as três versões recebem exatamente os mesmos */
function eventsSetup(c: Config, signal: AbortSignal): Setup {
  const counts: Record<string, { calls: number; last: number }> = {};
  let lastEvent = 0;
  let played: Promise<void> | null = null;

  const play = () =>
    new Promise<void>((resolve, reject) => {
      const target = new EventTarget();
      const handlers = (['plain', 'debounce', 'throttle'] as const).map((id) => {
        const state = (counts[id] = { calls: 0, last: 0 });
        const fn = () => {
          state.calls++;
          state.last = performance.now();
        };
        return id === 'plain' ? { call: fn, cancel: () => {} } : id === 'debounce' ? debounce(fn, c['wait']) : throttle(fn, c['wait']);
      });
      for (const h of handlers) target.addEventListener('input', h.call);
      let sent = 0;
      const timer = setInterval(() => {
        target.dispatchEvent(new Event('input'));
        lastEvent = performance.now();
        if (++sent < c['events']) return;
        clearInterval(timer);
        // Espera a última execução agendada
        setTimeout(resolve, c['wait'] + 50);
      }, c['interval']);
      signal.addEventListener('abort', () => {
        clearInterval(timer);
        handlers.forEach((h) => h.cancel());
        reject(signal.reason);
      });
    });

  const variant = (id: string): Variant => ({
    id,
    run: async () => {
      await (played ??= play());
      return c['events'];
    },
    extra: () => ({ calls: counts[id].calls, delay: Math.max(0, counts[id].last - lastEvent) }),
  });
  return { prep: [], operations: c['events'], once: true, variants: ['plain', 'debounce', 'throttle'].map(variant) };
}
// #endregion

// #region snippet:batching
/** Mesma carga, de uma vez ou em lotes que devolvem o controle ao navegador */
function batchSetup(c: Config): Setup {
  const random = rng(3);
  const values = Float64Array.from({ length: c['records'] }, () => Math.floor(random() * 1e6));
  const size = c['batch'];
  const longest = { sync: 0, batched: 0 };
  return {
    prep: [],
    operations: values.length,
    once: true,
    variants: [
      {
        id: 'sync',
        run: () => {
          const t0 = performance.now();
          const sum = crunch(values, 1);
          longest.sync = performance.now() - t0;
          return sum;
        },
        extra: () => ({ longest: longest.sync }),
      },
      {
        id: 'batched',
        run: async () => {
          let sum = 0;
          longest.batched = 0;
          for (let from = 0; from < values.length; from += size) {
            const t0 = performance.now();
            sum += crunch(values.subarray(from, from + size), 1);
            longest.batched = Math.max(longest.batched, performance.now() - t0);
            await yieldToMain(); // a tela atualiza e os cliques são atendidos
          }
          return sum;
        },
        extra: () => ({ longest: longest.batched }),
      },
    ],
  };
}
// #endregion

// #region snippet:dom
/** Escrever e ler layout a cada item, ou montar tudo fora da página e inserir uma vez */
function domSetup(c: Config, stage: Stage): Setup {
  const n = c['elements'];
  const item = (i: number) => {
    const el = document.createElement('div');
    el.textContent = `Item ${i}`;
    return el;
  };
  const clear = () => stage.el.replaceChildren();
  return {
    prep: [],
    operations: n,
    once: true,
    dispose: clear,
    variants: [
      {
        id: 'single',
        before: clear,
        run: () => {
          for (let i = 0; i < n; i++) {
            stage.el.appendChild(item(i));
            flushLayout(stage.el); // leitura no meio das escritas: o layout é refeito a cada item
          }
          return stage.el.childElementCount;
        },
      },
      {
        id: 'grouped',
        before: clear,
        run: () => {
          const fragment = document.createDocumentFragment();
          for (let i = 0; i < n; i++) fragment.appendChild(item(i));
          stage.el.appendChild(fragment);
          flushLayout(stage.el);
          return stage.el.childElementCount;
        },
      },
    ],
  };
}
// #endregion

const v = (id: string, pt: string, en: string) => ({ id, name: l(pt, en) });

export const EXPERIMENT: Record<ExperimentId, Experiment> = {
  'array-map': {
    id: 'array-map',
    params: [RECORDS([100, 1_000, 10_000, 50_000], 10_000), OPERATIONS([10, 100, 500], 100), COMPLEXITY, REPETITIONS],
    variants: [v('array', 'Array.find', 'Array.find'), v('map', 'Map.get', 'Map.get')],
    primary: { key: 'time' },
    // #region snippet:array-map
    setup: (c) => {
      const prep: Setup['prep'] = [];
      const { all, wanted } = keys(c);
      const records = all.map((id, value) => ({ id, value }));
      const index = timed('index', prep, () => new Map(records.map((r) => [r.id, r])));
      return {
        prep,
        operations: wanted.length,
        variants: [
          { id: 'array', run: () => wanted.reduce<number>((s, id) => s + (records.find((r) => r.id === id)?.value ?? 1), 0) },
          { id: 'map', run: () => wanted.reduce<number>((s, id) => s + (index.get(id)?.value ?? 1), 0) },
        ],
      };
    },
    // #endregion
  },
  'array-set': {
    id: 'array-set',
    params: [RECORDS([100, 1_000, 10_000, 50_000], 10_000), OPERATIONS([10, 100, 500], 100), COMPLEXITY, REPETITIONS],
    variants: [v('array', 'Array.includes', 'Array.includes'), v('set', 'Set.has', 'Set.has')],
    primary: { key: 'time' },
    setup: (c) => {
      const prep: Setup['prep'] = [];
      const { all, wanted } = keys(c);
      const set = timed('index', prep, () => new Set(all));
      return {
        prep,
        operations: wanted.length,
        variants: [
          { id: 'array', run: () => wanted.reduce<number>((s, id) => s + (all.includes(id) ? 1 : 0), 0) },
          { id: 'set', run: () => wanted.reduce<number>((s, id) => s + (set.has(id) ? 1 : 0), 0) },
        ],
      };
    },
  },
  search: {
    id: 'search',
    params: [RECORDS([100, 1_000, 10_000, 100_000], 10_000), OPERATIONS([10, 100, 500], 100), REPETITIONS],
    variants: [v('linear', 'Busca linear (sem ordenar)', 'Linear search (unsorted)'), v('binary', 'Busca binária (ordenado)', 'Binary search (sorted)')],
    primary: { key: 'time' },
    setup: (c) => {
      const prep: Setup['prep'] = [];
      const { all, wanted } = keys({ ...c, complexity: 1 });
      const data = shuffle(all as number[], 5);
      const sorted = timed('sort', prep, () => [...data].sort((a, b) => a - b));
      return {
        prep,
        operations: wanted.length,
        variants: [
          { id: 'linear', run: () => wanted.reduce<number>((s, id) => s + (linearSearch(data, id as number) >= 0 ? 1 : 0), 0) },
          { id: 'binary', run: () => wanted.reduce<number>((s, id) => s + (binarySearch(sorted, id as number) >= 0 ? 1 : 0), 0) },
        ],
      };
    },
  },
  workers: {
    id: 'workers',
    params: [RECORDS([10_000, 50_000, 200_000], 50_000), p('complexity', 'Custo por item', 'Cost per item', [1, 5, 10], 5), p('workers', 'Workers', 'Workers', [2, 4, 8], 4), REPETITIONS],
    variants: [v('main', 'Thread principal', 'Main thread'), v('workers', 'Web Workers', 'Web Workers')],
    primary: { key: 'time' },
    setup: (c, _stage, signal) => workerSetup(c, signal),
  },
  memo: {
    id: 'memo',
    params: [OPERATIONS([100, 500, 2_000], 500), p('distinct', 'Argumentos distintos', 'Distinct arguments', [1, 10, 50, 500], 50), REPETITIONS],
    variants: [v('plain', 'Sem memoização', 'Without memoization'), v('memo', 'Com memoização', 'With memoization')],
    primary: { key: 'time' },
    setup: (c) => {
      const random = rng(11);
      const args = Array.from({ length: c['operations'] }, () => Math.floor(random() * c['distinct']));
      return {
        prep: [],
        operations: args.length,
        variants: [
          { id: 'plain', run: () => args.reduce((s, a) => s + expensive(a), 0) },
          {
            id: 'memo',
            run: () => {
              const fast = memoize(expensive); // começa vazio a cada execução
              return args.reduce((s, a) => s + fast(a), 0);
            },
          },
        ],
      };
    },
  },
  virtual: {
    id: 'virtual',
    usesStage: true,
    params: [RECORDS([100, 1_000, 5_000, 10_000], 5_000), p('repetitions', 'Repetições', 'Repetitions', [5, 10, 20], 5)],
    variants: [v('full', 'Todas as linhas', 'All rows'), v('virtual', 'Virtual Scroll', 'Virtual Scroll')],
    primary: { key: 'time' },
    setup: (c, stage) => {
      const rows = makeRows(c['records']);
      const middle = Math.floor(rows.length / 2) * ROW_HEIGHT;
      return {
        prep: [],
        operations: rows.length,
        once: true,
        variants: [
          renderVariant('full', stage!, FullListComponent, rows, () => {
            stage!.el.scrollTop = middle;
            flushLayout(stage!.el);
          }),
          renderVariant('virtual', stage!, VirtualListComponent, rows, (ref) => {
            stage!.el.scrollTop = middle;
            ref.instance.scrollTop.set(middle);
            ref.changeDetectorRef.detectChanges();
            flushLayout(stage!.el);
          }),
        ],
      };
    },
  },
  track: {
    id: 'track',
    usesStage: true,
    params: [RECORDS([100, 500, 1_000, 2_000], 1_000), p('repetitions', 'Repetições', 'Repetitions', [5, 10, 20], 10)],
    variants: [v('object', 'track linha (objeto novo)', 'track row (new object)'), v('id', 'track linha.id', 'track row.id')],
    primary: { key: 'time' },
    setup: (c, stage) => ({
      prep: [],
      operations: c['records'],
      once: true,
      variants: [updateVariant('object', stage!, TrackObjectComponent, c['records']), updateVariant('id', stage!, TrackIdComponent, c['records'])],
    }),
  },
  events: {
    id: 'events',
    params: [p('events', 'Eventos', 'Events', [20, 50, 100], 50), p('interval', 'Intervalo entre eventos (ms)', 'Interval between events (ms)', [10, 20, 30], 20), p('wait', 'Espera (ms)', 'Wait (ms)', [50, 100, 200], 100)],
    variants: [v('plain', 'Sem controle', 'No control'), v('debounce', 'Debounce', 'Debounce'), v('throttle', 'Throttle', 'Throttle')],
    primary: { key: 'calls' },
    fixedRuns: { repetitions: 1, warmup: 0 },
    setup: (c, _stage, signal) => eventsSetup(c, signal),
  },
  cache: {
    id: 'cache',
    params: [OPERATIONS([100, 500, 2_000], 500), p('distinct', 'Chaves distintas', 'Distinct keys', [50, 200, 1_000], 200), p('capacity', 'Capacidade do cache', 'Cache capacity', [10, 50, 200], 50), REPETITIONS],
    variants: [v('none', 'Sem cache', 'No cache'), v('cache', 'Cache LRU', 'LRU cache')],
    primary: { key: 'time' },
    setup: (c) => {
      const random = rng(13);
      const pick = zipfSampler(c['distinct']);
      const wanted = Array.from({ length: c['operations'] }, () => pick(random));
      let rate = 0;
      return {
        prep: [],
        operations: wanted.length,
        variants: [
          { id: 'none', run: () => wanted.reduce((s, k) => s + expensive(k), 0), extra: () => ({ hits: 0 }) },
          {
            id: 'cache',
            run: () => {
              const cache = new BoundedCache<number, number>(c['capacity']);
              const sum = wanted.reduce((s, k) => s + cache.get(k, expensive), 0);
              rate = (cache.hits / wanted.length) * 100;
              return sum;
            },
            extra: () => ({ hits: rate }),
          },
        ],
      };
    },
  },
  onpush: {
    id: 'onpush',
    usesStage: true,
    params: [p('children', 'Componentes filhos', 'Child components', [50, 200, 500, 1_000], 500), REPETITIONS],
    variants: [v('eager', 'Eager (verifica sempre)', 'Eager (always checks)'), v('onpush', 'OnPush', 'OnPush')],
    primary: { key: 'time' },
    setup: (c, stage) => {
      const items = Array.from({ length: c['children'] }, (_, i) => i);
      const refs = [mount(stage!, EagerParentComponent), mount(stage!, OnPushParentComponent)] as const;
      for (const r of refs) {
        r.instance.items.set(items);
        r.changeDetectorRef.detectChanges();
      }
      let tick = 0;
      let seen = 0;
      const variant = (id: string, ref: (typeof refs)[number]): Variant => ({
        id,
        // Muda só um número no componente pai; nenhum filho precisa de atualização
        run: () => {
          checks.count = 0;
          ref.instance.tick.set(++tick);
          ref.changeDetectorRef.detectChanges();
          seen = checks.count;
          return items.length;
        },
        extra: () => ({ checks: seen }),
      });
      return { prep: [], operations: items.length, dispose: () => refs.forEach((r) => r.destroy()), variants: [variant('eager', refs[0]), variant('onpush', refs[1])] };
    },
  },
  batch: {
    id: 'batch',
    params: [RECORDS([100_000, 300_000, 1_000_000], 300_000), p('batch', 'Tamanho do lote', 'Batch size', [5_000, 20_000, 50_000], 20_000), p('repetitions', 'Repetições', 'Repetitions', [5, 10], 5)],
    variants: [v('sync', 'De uma vez', 'All at once'), v('batched', 'Em lotes', 'In batches')],
    primary: { key: 'longest' },
    setup: (c) => batchSetup(c),
  },
  dom: {
    id: 'dom',
    usesStage: true,
    params: [p('elements', 'Elementos', 'Elements', [100, 500, 1_000, 2_000], 500), p('repetitions', 'Repetições', 'Repetitions', [5, 10, 20], 10)],
    variants: [v('single', 'Um a um, lendo o layout', 'One by one, reading layout'), v('grouped', 'Agrupado (DocumentFragment)', 'Grouped (DocumentFragment)')],
    primary: { key: 'time' },
    setup: (c, stage) => domSetup(c, stage!),
  },
};

/** Só aceita os valores oferecidos: protege o navegador de cargas excessivas */
export function sanitizeConfig(e: Experiment, input: Config): Config {
  return Object.fromEntries(e.params.map((x) => [x.id, x.options.includes(input[x.id]) ? input[x.id] : x.value]));
}
