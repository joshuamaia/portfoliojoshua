import { droppedFrames } from './stats';

export interface Variant {
  id: string;
  /** Preparo de cada amostra, fora do tempo medido */
  before?: () => void | Promise<void>;
  /** Trabalho medido; devolve um número que depende do resultado (compara as versões e evita código morto) */
  run: () => number | Promise<number>;
  after?: () => void;
  /** Medidas próprias da amostra que acabou de rodar */
  extra?: () => Record<string, number>;
}

export interface Setup {
  /** Custos de preparo, medidos à parte (ordenar, indexar, criar workers) */
  prep: { id: string; ms: number }[];
  variants: Variant[];
  /** Operações por execução, para calcular ops/s */
  operations: number;
  /** Uma execução por amostra (DOM e tarefas longas); senão, o número é calibrado */
  once?: boolean;
  dispose?: () => void;
}

export interface VariantResult {
  id: string;
  /** Execuções por amostra depois da calibração */
  iterations: number;
  samples: number[];
  extra: Record<string, number>;
  checksum: number;
}

export interface BenchResult {
  prep: Setup['prep'];
  variants: VariantResult[];
  operations: number;
  warmup: number;
  longTasks: number | null;
  droppedFrames: number;
  elapsedMs: number;
  consistent: boolean;
}

export interface RunOptions {
  repetitions: number;
  warmup: number;
  signal: AbortSignal;
  onProgress?: (ratio: number) => void;
}

/** Amostras muito curtas ficam abaixo da precisão do relógio do navegador (0,1 ms) */
const MIN_SAMPLE_MS = 4;
const MAX_ITERATIONS = 50_000;

/** Devolve o controle ao navegador: a tela atualiza, cliques e cancelamento são atendidos */
export const yieldToMain = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

const median = (values: number[]) => [...values].sort((a, b) => a - b)[values.length >> 1];

/** Conta Long Tasks (tarefas acima de 50 ms na thread principal), quando o navegador informa */
export function watchLongTasks(): { stop: () => number | null } {
  if (typeof PerformanceObserver === 'undefined' || !PerformanceObserver.supportedEntryTypes?.includes('longtask')) return { stop: () => null };
  let count = 0;
  const observer = new PerformanceObserver((list) => (count += list.getEntries().length));
  observer.observe({ type: 'longtask' });
  return {
    stop: () => {
      count += observer.takeRecords().length;
      observer.disconnect();
      return count;
    },
  };
}

/** Intervalo entre quadros com a tela em repouso (a aba oculta não anima: usa 60 Hz) */
export function frameInterval(): Promise<number> {
  return new Promise((resolve) => {
    const times: number[] = [];
    let frame = 0;
    const timeout = setTimeout(() => (cancelAnimationFrame(frame), resolve(1000 / 60)), 400);
    const tick = (now: number) => {
      times.push(now);
      if (times.length < 8) return void (frame = requestAnimationFrame(tick));
      clearTimeout(timeout);
      resolve(Math.max(4, median(times.slice(1).map((t, i) => t - times[i]))));
    };
    frame = requestAnimationFrame(tick);
  });
}

export function watchFrames(interval: number): { stop: () => number } {
  const gaps: number[] = [];
  let last = 0;
  let frame = requestAnimationFrame(function tick(now) {
    if (last) gaps.push(now - last);
    last = now;
    frame = requestAnimationFrame(tick);
  });
  return {
    stop: () => {
      cancelAnimationFrame(frame);
      return droppedFrames(gaps, interval);
    },
  };
}

// #region snippet:runner
/**
 * Executa as versões alternadas, repetição a repetição: se o dispositivo esquentar ou ficar
 * ocupado, o efeito atinge todas. As primeiras rodadas aquecem o compilador JIT e são descartadas.
 */
export async function runBenchmark(setup: Setup, options: RunOptions): Promise<BenchResult> {
  const { signal, warmup } = options;
  const interval = await frameInterval();
  const started = performance.now();
  const longTasks = watchLongTasks();
  const frames = watchFrames(interval);
  const results = setup.variants.map((v) => ({ id: v.id, samples: [] as number[], extras: [] as Record<string, number>[], checksum: 0 }));
  const iterations = setup.variants.map(() => 1);

  const sample = async (v: Variant, times: number): Promise<{ ms: number; value: number }> => {
    await v.before?.();
    let value = 0;
    const t0 = performance.now();
    for (let i = 0; i < times; i++) {
      const out = v.run();
      value = typeof out === 'number' ? out : await out;
    }
    return { ms: (performance.now() - t0) / times, value };
  };

  let completed = false;
  try {
    const rounds = warmup + options.repetitions;
    for (let round = 0; round < rounds; round++) {
      const order = round % 2 ? [...setup.variants.keys()].reverse() : [...setup.variants.keys()];
      for (const i of order) {
        signal.throwIfAborted();
        const v = setup.variants[i];
        const { ms, value } = await sample(v, iterations[i]);
        if (round < warmup) {
          // Durante o aquecimento, calibra quantas execuções somam um tempo mensurável
          if (!setup.once) iterations[i] = Math.min(MAX_ITERATIONS, Math.max(1, Math.ceil(MIN_SAMPLE_MS / Math.max(0.0001, ms))));
        } else {
          results[i].samples.push(ms);
          results[i].checksum = value;
          if (v.extra) results[i].extras.push(v.extra());
        }
        v.after?.();
        options.onProgress?.((round * setup.variants.length + order.indexOf(i) + 1) / (rounds * setup.variants.length));
        await yieldToMain();
      }
    }
    signal.throwIfAborted();
    completed = true;
  } finally {
    if (!completed) {
      longTasks.stop();
      frames.stop();
    }
    setup.dispose?.();
  }
  return {
    prep: setup.prep,
    variants: results.map((r, i) => ({ id: r.id, iterations: iterations[i], samples: r.samples, checksum: r.checksum, extra: Object.fromEntries(Object.keys(r.extras[0] ?? {}).map((k) => [k, median(r.extras.map((e) => e[k]))])) })),
    operations: setup.operations,
    warmup,
    longTasks: longTasks.stop(),
    droppedFrames: frames.stop(),
    elapsedMs: performance.now() - started,
    consistent: results.every((r) => r.checksum === results[0].checksum),
  };
}
// #endregion
