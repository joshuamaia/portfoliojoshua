import { MinQueue, Neighbors, bfs, dfs, pathTo } from './graph-core';

export const PATH_ALGORITHMS = ['bfs', 'dfs', 'dijkstra', 'astar'] as const;
export type PathAlgorithm = (typeof PATH_ALGORITHMS)[number];

/** Custo para entrar em uma célula com peso (as demais custam 1) */
export const HEAVY = 5;

export interface Grid {
  rows: number;
  cols: number;
  /** 1 = parede */
  walls: Uint8Array;
  /** Custo de entrar na célula (1 ou HEAVY) */
  weights: Uint8Array;
}

export function emptyGrid(rows: number, cols: number): Grid {
  return { rows, cols, walls: new Uint8Array(rows * cols), weights: new Uint8Array(rows * cols).fill(1) };
}

/** Vizinhos ortogonais livres, em ordem fixa (cima, direita, baixo, esquerda) */
export function gridNeighbors(g: Grid): Neighbors {
  return (n) => {
    const r = Math.floor(n / g.cols);
    const c = n % g.cols;
    const out: number[] = [];
    if (r > 0 && !g.walls[n - g.cols]) out.push(n - g.cols);
    if (c < g.cols - 1 && !g.walls[n + 1]) out.push(n + 1);
    if (r < g.rows - 1 && !g.walls[n + g.cols]) out.push(n + g.cols);
    if (c > 0 && !g.walls[n - 1]) out.push(n - 1);
    return out;
  };
}

export interface PathResult {
  visited: number[];
  path: number[];
  /** Soma dos custos das células do caminho (sem a de partida); null se não há caminho */
  cost: number | null;
}

export function pathCost(g: Grid, path: readonly number[]): number | null {
  if (!path.length) return null;
  let cost = 0;
  for (let k = 1; k < path.length; k++) cost += g.weights[path[k]];
  return cost;
}

// #region snippet:dijkstra-astar
/**
 * Dijkstra (heuristic = 0) e A* (heurística de Manhattan, admissível porque o menor custo
 * de uma célula é 1). Ambos devolvem o caminho de menor custo; o A* visita menos nós.
 */
function bestFirst(g: Grid, start: number, end: number, heuristic: (n: number) => number): PathResult {
  const neighbors = gridNeighbors(g);
  const dist = new Float64Array(g.rows * g.cols).fill(Infinity);
  const parent = new Map<number, number>();
  const closed = new Uint8Array(g.rows * g.cols);
  const visited: number[] = [];
  const open = new MinQueue();
  dist[start] = 0;
  open.push(start, heuristic(start));
  while (open.size) {
    const node = open.pop()!;
    if (closed[node]) continue; // entrada antiga da fila (já melhorada)
    closed[node] = 1;
    visited.push(node);
    if (node === end) break;
    for (const next of neighbors(node)) {
      const d = dist[node] + g.weights[next];
      if (d < dist[next]) {
        dist[next] = d;
        parent.set(next, node);
        open.push(next, d + heuristic(next));
      }
    }
  }
  const path = pathTo(parent, start, end);
  return { visited, path, cost: pathCost(g, path) };
}
// #endregion

export function manhattan(g: Grid, end: number): (n: number) => number {
  const er = Math.floor(end / g.cols);
  const ec = end % g.cols;
  return (n) => Math.abs(Math.floor(n / g.cols) - er) + Math.abs((n % g.cols) - ec);
}

export function findPath(algorithm: PathAlgorithm, g: Grid, start: number, end: number): PathResult {
  switch (algorithm) {
    case 'bfs':
    case 'dfs': {
      const t = (algorithm === 'bfs' ? bfs : dfs)(start, gridNeighbors(g), end);
      const path = t.found ? pathTo(t.parent, start, end) : [];
      return { visited: t.order, path, cost: pathCost(g, path) };
    }
    case 'dijkstra':
      return bestFirst(g, start, end, () => 0);
    case 'astar':
      return bestFirst(g, start, end, manhattan(g, end));
  }
}

export function timePath(algorithm: PathAlgorithm, g: Grid, start: number, end: number, budgetMs = 6, maxRuns = 500): { ms: number; runs: number } {
  const t0 = performance.now();
  let runs = 0;
  do {
    findPath(algorithm, g, start, end);
    runs++;
  } while (performance.now() - t0 < budgetMs && runs < maxRuns);
  return { ms: (performance.now() - t0) / runs, runs };
}

// #region snippet:maze
/**
 * Labirinto perfeito por backtracking recursivo (DFS aleatória, com pilha explícita):
 * células de linha e coluna pares são "salas"; abrir uma passagem remove a parede entre duas salas.
 */
export function generateMaze(rows: number, cols: number, rng: () => number): Uint8Array {
  const walls = new Uint8Array(rows * cols).fill(1);
  const idx = (r: number, c: number) => r * cols + c;
  const stack: [number, number][] = [[0, 0]];
  walls[0] = 0;
  while (stack.length) {
    const [r, c] = stack[stack.length - 1];
    const options = (
      [
        [-2, 0],
        [0, 2],
        [2, 0],
        [0, -2],
      ] as const
    ).filter(([dr, dc]) => {
      const nr = r + dr;
      const nc = c + dc;
      return nr >= 0 && nr < rows && nc >= 0 && nc < cols && walls[idx(nr, nc)] === 1;
    });
    if (!options.length) {
      stack.pop();
      continue;
    }
    const [dr, dc] = options[Math.floor(rng() * options.length)];
    walls[idx(r + dr / 2, c + dc / 2)] = 0;
    walls[idx(r + dr, c + dc)] = 0;
    stack.push([r + dr, c + dc]);
  }
  return walls;
}
// #endregion

/** Espalha células com peso nas posições livres (densidade de 0 a 1) */
export function randomWeights(g: Grid, rng: () => number, density = 0.25): Uint8Array {
  const weights = new Uint8Array(g.rows * g.cols).fill(1);
  for (let i = 0; i < weights.length; i++) if (!g.walls[i] && rng() < density) weights[i] = HEAVY;
  return weights;
}
