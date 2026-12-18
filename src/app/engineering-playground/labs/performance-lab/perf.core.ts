export interface PerfRequest {
  values: Float64Array<ArrayBuffer>;
  complexity: number;
}

export interface PerfResponse {
  sum: number;
  values: Float64Array<ArrayBuffer>;
}

/** Trabalho de CPU por item; `complexity` multiplica o custo. O resultado é inteiro, igual em qualquer divisão */
export function crunch(values: Float64Array, complexity: number): number {
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    let x = values[i];
    for (let k = 0; k < complexity * 20; k++) x = (x * 1103515245 + 12345) % 2147483648;
    sum += x % 1000;
  }
  return sum;
}

// #region snippet:memoize
export function memoize<A, R>(fn: (arg: A) => R): (arg: A) => R {
  const cache = new Map<A, R>();
  return (arg) => {
    const hit = cache.get(arg);
    if (hit !== undefined) return hit;
    const value = fn(arg);
    cache.set(arg, value);
    return value;
  };
}
// #endregion

// #region snippet:lru
/** Cache com limite: ao encher, descarta o item usado há mais tempo */
export class BoundedCache<K, V> {
  private readonly map = new Map<K, V>();
  hits = 0;
  misses = 0;

  constructor(private readonly capacity: number) {}

  get(key: K, load: (key: K) => V): V {
    const found = this.map.get(key);
    if (found !== undefined) {
      this.hits++;
      this.map.delete(key);
      this.map.set(key, found); // volta para o fim: usado agora
      return found;
    }
    this.misses++;
    const value = load(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) this.map.delete(this.map.keys().next().value!);
    return value;
  }
}
// #endregion

// #region snippet:binary
export function binarySearch<T>(sorted: readonly T[], target: T): number {
  let lo = 0;
  let hi = sorted.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] === target) return mid;
    if (sorted[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}
// #endregion

export function linearSearch<T>(items: readonly T[], target: T): number {
  for (let i = 0; i < items.length; i++) if (items[i] === target) return i;
  return -1;
}

// #region snippet:debounce-throttle
export interface Limited {
  call: () => void;
  cancel: () => void;
}

/** Executa só depois de `wait` ms sem novos eventos (busca enquanto digita) */
export function debounce(fn: () => void, wait: number): Limited {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    call: () => {
      clearTimeout(timer);
      timer = setTimeout(fn, wait);
    },
    cancel: () => clearTimeout(timer),
  };
}

/** Executa no máximo uma vez a cada `wait` ms, com a última chamada garantida (rolagem, arrastar) */
export function throttle(fn: () => void, wait: number): Limited {
  let last = -Infinity;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const fire = () => {
    last = performance.now();
    timer = undefined;
    fn();
  };
  return {
    call: () => {
      const rest = wait - (performance.now() - last);
      if (rest <= 0) {
        clearTimeout(timer);
        fire();
      } else timer ??= setTimeout(fire, rest);
    },
    cancel: () => clearTimeout(timer),
  };
}
// #endregion

/** Faixa de linhas visíveis no Virtual Scroll, com folga acima e abaixo */
export function visibleRange(scrollTop: number, height: number, row: number, total: number, overscan = 4): { from: number; to: number } {
  const from = Math.max(0, Math.min(total, Math.floor(scrollTop / row) - overscan));
  return { from, to: Math.min(total, Math.ceil((scrollTop + height) / row) + overscan) };
}
