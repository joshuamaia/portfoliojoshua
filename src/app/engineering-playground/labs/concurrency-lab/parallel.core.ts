export type ParallelRequest = { type: 'primes'; from: number; to: number } | { type: 'shared'; buffer: SharedArrayBuffer; times: number; atomic: boolean };
export type ParallelResponse = { type: 'primes'; count: number; ms: number } | { type: 'shared'; ms: number };

/** Conta primos em [from, to) por divisão sucessiva (custo de CPU proposital) */
export function countPrimes(from: number, to: number): number {
  let count = 0;
  for (let n = Math.max(2, from); n < to; n++) {
    let prime = true;
    for (let d = 2; d * d <= n; d++) {
      if (n % d === 0) {
        prime = false;
        break;
      }
    }
    if (prime) count++;
  }
  return count;
}

/** Divide [0, limit) em pedaços; os maiores números custam mais, por isso há mais pedaços que workers */
export function chunks(limit: number, parts: number): [number, number][] {
  const size = Math.ceil(limit / Math.max(1, parts));
  const out: [number, number][] = [];
  for (let from = 0; from < limit; from += size) out.push([from, Math.min(limit, from + size)]);
  return out;
}

export interface ParallelResult {
  workers: number;
  count: number;
  /** Criação dos workers até a primeira resposta de cada um */
  startMs: number;
  /** Processamento, com a comunicação incluída */
  workMs: number;
  /** Soma do tempo de CPU informado pelos workers */
  cpuMs: number;
  messages: number;
}

export const MAX_WORKERS = 8;
export const MAX_LIMIT = 4_000_000;

const createWorker = (): Worker => new Worker(new URL('./parallel.worker', import.meta.url), { type: 'module' });

function ask(worker: Worker, message: ParallelRequest): Promise<ParallelResponse> {
  return new Promise((resolve, reject) => {
    worker.onmessage = ({ data }: MessageEvent<ParallelResponse>) => resolve(data);
    worker.onerror = (e) => reject(new Error(e.message || 'worker'));
    worker.postMessage(message);
  });
}

/** Encerra os workers e rejeita a espera quando o usuário cancela ou sai da página */
async function withWorkers<T>(n: number, signal: AbortSignal, factory: () => Worker, job: (workers: Worker[]) => Promise<T>): Promise<T> {
  signal.throwIfAborted();
  const workers = Array.from({ length: n }, factory);
  let onAbort = () => {};
  const aborted = new Promise<never>((_, reject) => {
    onAbort = () => reject(signal.reason);
    signal.addEventListener('abort', onAbort);
  });
  try {
    return await Promise.race([job(workers), aborted]);
  } finally {
    signal.removeEventListener('abort', onAbort);
    for (const w of workers) w.terminate();
  }
}

// #region snippet:parallel-run
/** Divide a contagem entre `n` workers reais: quem termina um pedaço pede o próximo */
export function countInWorkers(limit: number, n: number, signal: AbortSignal, factory: () => Worker = createWorker): Promise<ParallelResult> {
  const workers = Math.min(MAX_WORKERS, Math.max(1, Math.floor(n)));
  const top = Math.min(MAX_LIMIT, Math.max(1, Math.floor(limit)));
  return withWorkers(workers, signal, factory, async (pool) => {
    const t0 = performance.now();
    await Promise.all(pool.map((w) => ask(w, { type: 'primes', from: 0, to: 20_000 }))); // aquece e mede a criação
    const t1 = performance.now();
    const queue = chunks(top, workers * 8);
    let count = 0;
    let cpuMs = 0;
    let messages = 0;
    await Promise.all(
      pool.map(async (w) => {
        for (let next = queue.pop(); next; next = queue.pop()) {
          const r = await ask(w, { type: 'primes', from: next[0], to: next[1] });
          messages += 2;
          cpuMs += r.ms;
          if (r.type === 'primes') count += r.count;
        }
      }),
    );
    return { workers, count, startMs: t1 - t0, workMs: performance.now() - t1, cpuMs, messages };
  });
}
// #endregion

/** SharedArrayBuffer só existe em páginas isoladas (cabeçalhos COOP e COEP) */
export const sharedMemoryAvailable = (): boolean => typeof SharedArrayBuffer !== 'undefined' && globalThis.crossOriginIsolated === true;

export interface SharedResult {
  expected: number;
  plain: number;
  atomic: number;
}

/** Contador compartilhado entre workers, com e sem Atomics (race condition real) */
export function sharedCounter(n: number, times: number, signal: AbortSignal, factory: () => Worker = createWorker): Promise<SharedResult> {
  return withWorkers(n, signal, factory, async (pool) => {
    const run = async (atomic: boolean) => {
      const buffer = new SharedArrayBuffer(4);
      await Promise.all(pool.map((w) => ask(w, { type: 'shared', buffer, times, atomic })));
      return new Int32Array(buffer)[0];
    };
    await run(true); // aquece os workers
    return { expected: n * times, plain: await run(false), atomic: await run(true) };
  });
}
