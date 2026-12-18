export const SORT_ALGORITHMS = ['bubble', 'selection', 'insertion', 'merge', 'quick', 'heap'] as const;
export type SortAlgorithm = (typeof SORT_ALGORITHMS)[number];

/** Um passo observável da execução real (a animação só reproduz esta lista) */
export type SortStep =
  | { t: 'compare'; i: number; j: number }
  | { t: 'swap'; i: number; j: number }
  | { t: 'write'; i: number; v: number }
  | { t: 'pivot'; i: number }
  | { t: 'sorted'; i: number };

export interface SortRun {
  sorted: number[];
  steps: SortStep[];
  comparisons: number;
  /** Trocas + escritas no vetor */
  moves: number;
}

// #region snippet:sort-ops
/**
 * Operações primitivas sobre o vetor. Toda comparação e movimentação passa por aqui,
 * então os contadores e os passos são exatamente o que o algoritmo fez.
 * Sem lista de passos (steps = null) o custo extra é só o dos contadores (usado na medição de tempo).
 */
class Ops {
  comparisons = 0;
  moves = 0;

  constructor(
    readonly a: number[],
    private readonly steps: SortStep[] | null,
    private readonly key: (v: number) => number,
  ) {}

  /** a[i] < a[j] */
  less(i: number, j: number): boolean {
    this.comparisons++;
    this.steps?.push({ t: 'compare', i, j });
    return this.key(this.a[i]) < this.key(this.a[j]);
  }

  /** Compara valores fora do vetor (auxiliar do merge), registrando as posições de origem */
  lessValues(x: number, y: number, i: number, j: number): boolean {
    this.comparisons++;
    this.steps?.push({ t: 'compare', i, j });
    return this.key(x) < this.key(y);
  }

  swap(i: number, j: number): void {
    if (i === j) return;
    this.moves++;
    this.steps?.push({ t: 'swap', i, j });
    const tmp = this.a[i];
    this.a[i] = this.a[j];
    this.a[j] = tmp;
  }

  write(i: number, v: number): void {
    this.moves++;
    this.steps?.push({ t: 'write', i, v });
    this.a[i] = v;
  }

  pivot(i: number): void {
    this.steps?.push({ t: 'pivot', i });
  }

  sorted(i: number): void {
    this.steps?.push({ t: 'sorted', i });
  }
}
// #endregion

// #region snippet:bubble
function bubble(o: Ops): void {
  const n = o.a.length;
  for (let end = n - 1; end > 0; end--) {
    let swapped = false;
    for (let j = 0; j < end; j++) {
      if (o.less(j + 1, j)) {
        o.swap(j, j + 1);
        swapped = true;
      }
    }
    o.sorted(end);
    // Nenhuma troca: o restante já está em ordem (melhor caso O(n))
    if (!swapped) {
      for (let k = end - 1; k >= 0; k--) o.sorted(k);
      return;
    }
  }
  if (n) o.sorted(0);
}
// #endregion

function selection(o: Ops): void {
  const n = o.a.length;
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    for (let j = i + 1; j < n; j++) if (o.less(j, min)) min = j;
    o.swap(i, min);
    o.sorted(i);
  }
  if (n) o.sorted(n - 1);
}

function insertion(o: Ops): void {
  const n = o.a.length;
  for (let i = 1; i < n; i++) {
    for (let j = i; j > 0 && o.less(j, j - 1); j--) o.swap(j, j - 1);
  }
  for (let k = 0; k < n; k++) o.sorted(k);
}

// #region snippet:merge
function merge(o: Ops): void {
  const sort = (lo: number, hi: number): void => {
    if (hi - lo < 1) return;
    const mid = (lo + hi) >>> 1;
    sort(lo, mid);
    sort(mid + 1, hi);
    const aux = o.a.slice(lo, hi + 1);
    let i = lo;
    let j = mid + 1;
    for (let k = lo; k <= hi; k++) {
      if (i > mid) o.write(k, aux[j++ - lo]);
      else if (j > hi) o.write(k, aux[i++ - lo]);
      // Só pega da direita se for estritamente menor: mantém a estabilidade
      else if (o.lessValues(aux[j - lo], aux[i - lo], j, i)) o.write(k, aux[j++ - lo]);
      else o.write(k, aux[i++ - lo]);
    }
  };
  sort(0, o.a.length - 1);
  for (let k = 0; k < o.a.length; k++) o.sorted(k);
}
// #endregion

// #region snippet:quick
/** Quicksort (partição de Lomuto) com pivô do meio e pilha explícita, para não depender da recursão */
function quick(o: Ops): void {
  const stack: [number, number][] = [[0, o.a.length - 1]];
  while (stack.length) {
    const [lo, hi] = stack.pop()!;
    if (lo > hi) continue;
    if (lo === hi) {
      o.sorted(lo);
      continue;
    }
    o.swap((lo + hi) >>> 1, hi);
    o.pivot(hi);
    let i = lo;
    for (let j = lo; j < hi; j++) {
      if (o.less(j, hi)) o.swap(i++, j);
    }
    o.swap(i, hi);
    o.sorted(i);
    stack.push([i + 1, hi], [lo, i - 1]);
  }
}
// #endregion

function heap(o: Ops): void {
  const n = o.a.length;
  const siftDown = (start: number, end: number) => {
    let root = start;
    for (;;) {
      const left = 2 * root + 1;
      if (left >= end) return;
      let child = left;
      if (left + 1 < end && o.less(left, left + 1)) child = left + 1;
      if (!o.less(root, child)) return;
      o.swap(root, child);
      root = child;
    }
  };
  for (let i = (n >>> 1) - 1; i >= 0; i--) siftDown(i, n);
  for (let end = n - 1; end > 0; end--) {
    o.swap(0, end);
    o.sorted(end);
    siftDown(0, end);
  }
  if (n) o.sorted(0);
}

const IMPL: Record<SortAlgorithm, (o: Ops) => void> = { bubble, selection, insertion, merge, quick, heap };

/** Executa a ordenação real, registrando os passos para a animação */
export function runSort(algorithm: SortAlgorithm, input: readonly number[], key: (v: number) => number = (v) => v): SortRun {
  const steps: SortStep[] = [];
  const o = new Ops(input.slice(), steps, key);
  IMPL[algorithm](o);
  return { sorted: o.a, steps, comparisons: o.comparisons, moves: o.moves };
}

/** Tempo médio do algoritmo puro (sem registrar passos), repetindo até somar ~budgetMs */
export function timeSort(algorithm: SortAlgorithm, input: readonly number[], budgetMs = 6, maxRuns = 2000): { ms: number; runs: number } {
  const t0 = performance.now();
  let runs = 0;
  do {
    IMPL[algorithm](new Ops(input.slice(), null, (v) => v));
    runs++;
  } while (performance.now() - t0 < budgetMs && runs < maxRuns);
  return { ms: (performance.now() - t0) / runs, runs };
}

export const DATASETS = ['random', 'nearly', 'reversed', 'few'] as const;
export type Dataset = (typeof DATASETS)[number];

/** Dados de entrada (valores de 5 a 100, para as barras) */
export function makeData(kind: Dataset, n: number, rng: () => number): number[] {
  const rand = () => 5 + Math.floor(rng() * 96);
  switch (kind) {
    case 'random':
      return Array.from({ length: n }, rand);
    case 'reversed':
      return Array.from({ length: n }, rand).sort((a, b) => b - a);
    case 'few': {
      const values = [20, 45, 70, 95];
      return Array.from({ length: n }, () => values[Math.floor(rng() * values.length)]);
    }
    case 'nearly': {
      const a = Array.from({ length: n }, rand).sort((x, y) => x - y);
      for (let k = 0; k < Math.max(1, Math.floor(n / 10)); k++) {
        const i = Math.floor(rng() * n);
        const j = Math.min(n - 1, i + 1 + Math.floor(rng() * 3));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }
  }
}
