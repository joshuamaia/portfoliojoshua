/**
 * Núcleo de grafos genérico: funciona com qualquer função de vizinhança. É usado pela grade
 * do Algorithm Lab e pelo grafo do Data Structure Lab (mesma implementação de BFS e DFS).
 */
export type Neighbors = (node: number) => readonly number[];

export interface Traversal {
  /** Nós na ordem em que foram visitados */
  order: number[];
  /** Pai de cada nó alcançado (para reconstruir caminhos) */
  parent: Map<number, number>;
  found: boolean;
}

// #region snippet:bfs
/** Busca em largura: visita por camadas; em grafos sem peso, o primeiro caminho até o alvo é o mais curto */
export function bfs(start: number, neighbors: Neighbors, goal?: number): Traversal {
  const order: number[] = [];
  const parent = new Map<number, number>();
  const seen = new Set<number>([start]);
  const queue: number[] = [start];
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    order.push(node);
    if (node === goal) return { order, parent, found: true };
    for (const next of neighbors(node)) {
      if (seen.has(next)) continue;
      seen.add(next);
      parent.set(next, node);
      queue.push(next);
    }
  }
  return { order, parent, found: goal === undefined };
}
// #endregion

// #region snippet:dfs
/** Busca em profundidade iterativa (pilha explícita), visitando vizinhos na mesma ordem da versão recursiva */
export function dfs(start: number, neighbors: Neighbors, goal?: number): Traversal {
  const order: number[] = [];
  const parent = new Map<number, number>();
  const seen = new Set<number>();
  const stack: number[] = [start];
  while (stack.length) {
    const node = stack.pop()!;
    if (seen.has(node)) continue;
    seen.add(node);
    order.push(node);
    if (node === goal) return { order, parent, found: true };
    const list = neighbors(node);
    for (let k = list.length - 1; k >= 0; k--) {
      const next = list[k];
      if (seen.has(next)) continue;
      parent.set(next, node);
      stack.push(next);
    }
  }
  return { order, parent, found: goal === undefined };
}
// #endregion

/** Reconstrói o caminho start → end a partir dos pais (vazio se end não foi alcançado) */
export function pathTo(parent: ReadonlyMap<number, number>, start: number, end: number): number[] {
  if (start === end) return [start];
  if (!parent.has(end)) return [];
  const path = [end];
  let node = end;
  while (node !== start) {
    const p = parent.get(node);
    if (p === undefined) return [];
    path.push(p);
    node = p;
  }
  return path.reverse();
}

/** Fila de prioridade mínima (heap binário) para Dijkstra e A* */
export class MinQueue {
  private readonly nodes: number[] = [];
  private readonly prio: number[] = [];

  get size(): number {
    return this.nodes.length;
  }

  push(node: number, priority: number): void {
    this.nodes.push(node);
    this.prio.push(priority);
    let i = this.nodes.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.prio[p] <= priority) break;
      this.swap(i, p);
      i = p;
    }
  }

  pop(): number | undefined {
    if (!this.nodes.length) return undefined;
    const top = this.nodes[0];
    const lastNode = this.nodes.pop()!;
    const lastPrio = this.prio.pop()!;
    if (this.nodes.length) {
      this.nodes[0] = lastNode;
      this.prio[0] = lastPrio;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < this.nodes.length && this.prio[l] < this.prio[m]) m = l;
        if (r < this.nodes.length && this.prio[r] < this.prio[m]) m = r;
        if (m === i) break;
        this.swap(i, m);
        i = m;
      }
    }
    return top;
  }

  private swap(i: number, j: number): void {
    [this.nodes[i], this.nodes[j]] = [this.nodes[j], this.nodes[i]];
    [this.prio[i], this.prio[j]] = [this.prio[j], this.prio[i]];
  }
}
