import { Maze } from './maze-chase.maze';

export type Algorithm = 'bfs' | 'astar';

export interface SearchRequest {
  start: number;
  goal: number;
  /** Pode atravessar a porta e a base (sentinelas capturadas ou saindo da base) */
  canUseHouse: boolean;
  /** Casa de onde a entidade veio: não pode ser o primeiro passo (sem meia-volta), salvo se for a única saída */
  forbidden: number | null;
}

/** Métricas reais de cada busca, exibidas no Modo Desenvolvedor */
export interface SearchResult {
  /** Casas do caminho, da primeira após a origem até o destino (vazio se origem = destino ou sem caminho) */
  path: number[];
  found: boolean;
  visited: number[];
  cost: number;
  timeMs: number;
}

export interface Pathfinder {
  readonly algorithm: Algorithm;
  search(maze: Maze, request: SearchRequest): SearchResult;
}

// #region snippet:queue
/** Fila FIFO sobre array com ponteiro de leitura: enfileirar e desenfileirar em O(1), sem shift() */
export class Queue<T> {
  private items: T[] = [];
  private head = 0;

  get size(): number {
    return this.items.length - this.head;
  }

  push(item: T): void {
    this.items.push(item);
  }

  shift(): T | undefined {
    if (this.head >= this.items.length) return undefined;
    const item = this.items[this.head++];
    if (this.head > 64 && this.head * 2 > this.items.length) {
      this.items = this.items.slice(this.head);
      this.head = 0;
    }
    return item;
  }
}
// #endregion

// #region snippet:priority-queue
/**
 * Fila de prioridade (heap binário mínimo). Inserção e remoção em O(log n).
 * Empates são desfeitos pela ordem de inserção, o que torna o A* determinístico.
 */
export class PriorityQueue<T> {
  private readonly heap: { item: T; priority: number; order: number }[] = [];
  private counter = 0;

  get size(): number {
    return this.heap.length;
  }

  push(item: T, priority: number): void {
    this.heap.push({ item, priority, order: this.counter++ });
    let i = this.heap.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!this.less(i, parent)) break;
      this.swap(i, parent);
      i = parent;
    }
  }

  pop(): T | undefined {
    const top = this.heap[0];
    const last = this.heap.pop();
    if (!top || !last) return undefined;
    if (this.heap.length) {
      this.heap[0] = last;
      let i = 0;
      for (;;) {
        const left = i * 2 + 1;
        const right = left + 1;
        let smallest = i;
        if (left < this.heap.length && this.less(left, smallest)) smallest = left;
        if (right < this.heap.length && this.less(right, smallest)) smallest = right;
        if (smallest === i) break;
        this.swap(i, smallest);
        i = smallest;
      }
    }
    return top.item;
  }

  private less(a: number, b: number): boolean {
    const x = this.heap[a];
    const y = this.heap[b];
    return x.priority < y.priority || (x.priority === y.priority && x.order < y.order);
  }

  private swap(a: number, b: number): void {
    [this.heap[a], this.heap[b]] = [this.heap[b], this.heap[a]];
  }
}
// #endregion

// #region snippet:reconstruct-path
/** Reconstrói o caminho seguindo os "pais" do destino até a origem */
export function reconstructPath(parents: Int32Array, start: number, goal: number): number[] {
  const path: number[] = [];
  for (let node = goal; node !== start; node = parents[node]) {
    path.push(node);
    if (path.length > parents.length) throw new Error('Ciclo na reconstrução do caminho');
  }
  return path.reverse();
}
// #endregion

// #region snippet:heuristic
/**
 * Distância Manhattan com "volta" horizontal quando o labirinto tem túneis.
 * Passar pelo túnel custa (largura − |dx|) passos horizontais, então
 * min(|dx|, largura − |dx|) + |dy| nunca superestima o custo real: a heurística é admissível
 * (e consistente), e o A* continua encontrando caminhos de custo mínimo.
 */
export function heuristic(maze: Maze, from: number, to: number): number {
  const fx = from % maze.cols;
  const tx = to % maze.cols;
  const dy = Math.abs((from - fx) / maze.cols - (to - tx) / maze.cols);
  const dx = Math.abs(fx - tx);
  return (maze.tunnelRows.size ? Math.min(dx, maze.cols - dx) : dx) + dy;
}
// #endregion

/** Primeiros passos permitidos a partir da origem (regra de não dar meia-volta) */
function firstSteps(maze: Maze, request: SearchRequest, buffer: number[]): number[] {
  const all = maze.neighbors(request.start, request.canUseHouse, buffer);
  if (request.forbidden === null || all.length <= 1) return all;
  const allowed = all.filter((n) => n !== request.forbidden);
  return allowed.length ? allowed : all;
}

function emptyResult(found: boolean, timeMs: number, visited: number[] = []): SearchResult {
  return { path: [], found, visited, cost: 0, timeMs };
}

// #region snippet:bfs
/** BFS: explora em camadas de distância; em grafo de custo uniforme, o primeiro encontro é o caminho mínimo */
export class BfsPathfinder implements Pathfinder {
  readonly algorithm = 'bfs' as const;
  private readonly buffer: number[] = [];

  constructor(private readonly now: () => number = () => performance.now()) {}

  search(maze: Maze, request: SearchRequest): SearchResult {
    const started = this.now();
    const { start, goal } = request;
    if (start === goal) return emptyResult(true, this.now() - started, [start]);
    const parents = new Int32Array(maze.cells.length).fill(-1);
    const seen = new Uint8Array(maze.cells.length);
    const visited: number[] = [start];
    const queue = new Queue<number>();
    seen[start] = 1;
    for (const next of firstSteps(maze, request, this.buffer)) {
      seen[next] = 1;
      parents[next] = start;
      queue.push(next);
    }
    while (queue.size) {
      const node = queue.shift()!;
      visited.push(node);
      if (node === goal) {
        const path = reconstructPath(parents, start, goal);
        return { path, found: true, visited, cost: path.length, timeMs: this.now() - started };
      }
      for (const next of maze.neighbors(node, request.canUseHouse, this.buffer)) {
        if (seen[next]) continue;
        seen[next] = 1;
        parents[next] = node;
        queue.push(next);
      }
    }
    return emptyResult(false, this.now() - started, visited);
  }
}
// #endregion

// #region snippet:astar
/** A*: expande primeiro o nó com menor f = g (custo até aqui) + h (estimativa até o destino) */
export class AStarPathfinder implements Pathfinder {
  readonly algorithm = 'astar' as const;
  private readonly buffer: number[] = [];

  constructor(private readonly now: () => number = () => performance.now()) {}

  search(maze: Maze, request: SearchRequest): SearchResult {
    const started = this.now();
    const { start, goal } = request;
    if (start === goal) return emptyResult(true, this.now() - started, [start]);
    const size = maze.cells.length;
    const parents = new Int32Array(size).fill(-1);
    const cost = new Float64Array(size).fill(Infinity);
    const closed = new Uint8Array(size);
    const visited: number[] = [start];
    const open = new PriorityQueue<number>();
    cost[start] = 0;
    closed[start] = 1;
    for (const next of firstSteps(maze, request, this.buffer)) {
      cost[next] = 1;
      parents[next] = start;
      open.push(next, 1 + heuristic(maze, next, goal));
    }
    while (open.size) {
      const node = open.pop()!;
      if (closed[node]) continue;
      closed[node] = 1;
      visited.push(node);
      if (node === goal) {
        const path = reconstructPath(parents, start, goal);
        return { path, found: true, visited, cost: cost[goal], timeMs: this.now() - started };
      }
      for (const next of maze.neighbors(node, request.canUseHouse, this.buffer)) {
        const tentative = cost[node] + 1;
        if (closed[next] || tentative >= cost[next]) continue;
        cost[next] = tentative;
        parents[next] = node;
        open.push(next, tentative + heuristic(maze, next, goal));
      }
    }
    return emptyResult(false, this.now() - started, visited);
  }
}
// #endregion

export function createPathfinder(algorithm: Algorithm): Pathfinder {
  return algorithm === 'bfs' ? new BfsPathfinder() : new AStarPathfinder();
}
