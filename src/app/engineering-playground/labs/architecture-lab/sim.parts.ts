import { BreakerPolicy, BreakerState } from './sim.model';

/** Gerador pseudoaleatório determinístico (mulberry32): a mesma semente reproduz a simulação */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Tempo de serviço com cauda longa (log-normal, σ = 0.5), média igual a `mean`.
 * Latências reais não são constantes: a cauda é o que faz p99 ≫ p50.
 */
export function serviceTime(mean: number, random: () => number): number {
  const sigma = 0.5;
  const u = Math.max(1e-9, random());
  const v = random();
  const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  return mean * Math.exp(sigma * z - (sigma * sigma) / 2);
}

/** Intervalo até a próxima chegada num processo de Poisson com taxa `rps` */
export function nextArrival(rps: number, random: () => number): number {
  return (-Math.log(1 - random()) / rps) * 1000;
}

/** Percentil por ordenação (nearest-rank) */
export function percentile(sorted: readonly number[], p: number): number {
  if (!sorted.length) return NaN;
  const rank = Math.ceil((p / 100) * sorted.length);
  return sorted[Math.min(sorted.length - 1, Math.max(0, rank - 1))];
}

// #region snippet:circuit-breaker
/**
 * Circuit Breaker com janela deslizante das últimas N chamadas.
 * closed → open quando a taxa de falha passa do limite (com volume mínimo);
 * open → half-open após `openMs`; half-open deixa passar algumas chamadas de teste:
 * todas bem-sucedidas fecham o circuito, qualquer falha o reabre.
 */
export class CircuitBreaker {
  state: BreakerState = 'closed';
  private results: boolean[] = [];
  private openedAt = 0;
  private trials = 0;
  private trialSuccesses = 0;

  constructor(private readonly policy: BreakerPolicy) {}

  /** Pode chamar o serviço protegido agora? (avança open → half-open pelo relógio) */
  allow(now: number): boolean {
    if (this.state === 'open' && now - this.openedAt >= this.policy.openMs) {
      this.state = 'half-open';
      this.trials = 0;
      this.trialSuccesses = 0;
    }
    if (this.state === 'closed') return true;
    if (this.state === 'half-open' && this.trials < this.policy.halfOpenCalls) {
      this.trials++;
      return true;
    }
    return false;
  }

  /** Registra o resultado de uma chamada que passou pelo breaker; devolve o novo estado se mudou */
  record(ok: boolean, now: number): BreakerState | null {
    if (this.state === 'half-open') {
      if (!ok) return this.open(now);
      if (++this.trialSuccesses >= this.policy.halfOpenCalls) {
        this.state = 'closed';
        this.results = [];
        return 'closed';
      }
      return null;
    }
    if (this.state !== 'closed') return null;
    this.results.push(ok);
    if (this.results.length > this.policy.window) this.results.shift();
    const failures = this.results.filter((r) => !r).length;
    if (this.results.length >= this.policy.minCalls && failures / this.results.length >= this.policy.threshold) return this.open(now);
    return null;
  }

  get failureRate(): number {
    return this.results.length ? this.results.filter((r) => !r).length / this.results.length : 0;
  }

  private open(now: number): BreakerState {
    this.state = 'open';
    this.openedAt = now;
    this.results = [];
    return 'open';
  }
}
// #endregion

// #region snippet:lru-cache
/**
 * Cache LRU com TTL usando a ordem de inserção do Map: ler uma chave a move para o fim;
 * ao estourar a capacidade, a primeira chave (a menos usada recentemente) sai.
 */
export class LruCache {
  private readonly entries = new Map<number, number>();
  hits = 0;
  misses = 0;

  constructor(
    private readonly capacity: number,
    private readonly ttl: number,
  ) {}

  get(key: number, now: number): boolean {
    const expires = this.entries.get(key);
    if (expires === undefined || expires <= now) {
      if (expires !== undefined) this.entries.delete(key);
      this.misses++;
      return false;
    }
    this.entries.delete(key);
    this.entries.set(key, expires);
    this.hits++;
    return true;
  }

  set(key: number, now: number): void {
    this.entries.delete(key);
    this.entries.set(key, now + this.ttl);
    if (this.entries.size > this.capacity) this.entries.delete(this.entries.keys().next().value!);
  }

  /** Invalidação explícita (ex.: após uma escrita) */
  delete(key: number): void {
    this.entries.delete(key);
  }

  get size(): number {
    return this.entries.size;
  }
}
// #endregion

/** Amostrador Zipf (s ≈ 1.1): poucas chaves muito acessadas, cauda longa de chaves raras */
export function zipfSampler(keys: number, s = 1.1): (random: () => number) => number {
  const cdf: number[] = [];
  let sum = 0;
  for (let k = 1; k <= keys; k++) cdf.push((sum += 1 / Math.pow(k, s)));
  return (random) => {
    const target = random() * sum;
    let lo = 0;
    let hi = cdf.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
}
