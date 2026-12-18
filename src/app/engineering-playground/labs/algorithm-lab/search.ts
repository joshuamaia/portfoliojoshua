export const SEARCH_ALGORITHMS = ['linear', 'binary'] as const;
export type SearchAlgorithm = (typeof SEARCH_ALGORITHMS)[number];

export type SearchStep = { t: 'range'; lo: number; hi: number } | { t: 'check'; i: number } | { t: 'done'; index: number };

export interface SearchRun {
  index: number;
  steps: SearchStep[];
  comparisons: number;
}

// #region snippet:linear-search
export function linearSearch(a: readonly number[], target: number, steps: SearchStep[] | null = []): SearchRun {
  let comparisons = 0;
  for (let i = 0; i < a.length; i++) {
    steps?.push({ t: 'check', i });
    comparisons++;
    if (a[i] === target) {
      steps?.push({ t: 'done', index: i });
      return { index: i, steps: steps ?? [], comparisons };
    }
  }
  steps?.push({ t: 'done', index: -1 });
  return { index: -1, steps: steps ?? [], comparisons };
}
// #endregion

// #region snippet:binary-search
/** Exige o vetor em ordem crescente; devolve a primeira ocorrência do alvo */
export function binarySearch(a: readonly number[], target: number, steps: SearchStep[] | null = []): SearchRun {
  let lo = 0;
  let hi = a.length - 1;
  let found = -1;
  let comparisons = 0;
  while (lo <= hi) {
    steps?.push({ t: 'range', lo, hi });
    const mid = lo + ((hi - lo) >>> 1);
    steps?.push({ t: 'check', i: mid });
    comparisons++;
    if (a[mid] === target) {
      found = mid;
      hi = mid - 1; // continua à esquerda para achar a primeira ocorrência
    } else if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  steps?.push({ t: 'done', index: found });
  return { index: found, steps: steps ?? [], comparisons };
}
// #endregion

export function runSearch(algorithm: SearchAlgorithm, a: readonly number[], target: number): SearchRun {
  return algorithm === 'linear' ? linearSearch(a, target) : binarySearch(a, target);
}

export function timeSearch(algorithm: SearchAlgorithm, a: readonly number[], target: number, budgetMs = 4, maxRuns = 20000): { ms: number; runs: number } {
  const fn = algorithm === 'linear' ? linearSearch : binarySearch;
  const t0 = performance.now();
  let runs = 0;
  do {
    fn(a, target, null);
    runs++;
  } while (performance.now() - t0 < budgetMs && runs < maxRuns);
  return { ms: (performance.now() - t0) / runs, runs };
}
