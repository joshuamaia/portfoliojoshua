import{n as G$1,t as F}from"./chunk-C32wltt9.js";import{$n as qc,An as hD,Ar as yD,B as Go,Br as zp,Cn as fD,H as HP,I as Gc,Ir as zc,Jt as Xp,Kn as mD,Mn as hu,N as Fw,Sn as ew,T as Ew,Tn as gD,V as Gp,Wn as lh,Xt as Yc,_r as uw,f as CD,g as Ci,hr as uh,i as AD,jr as yI,kn as gu,m as Ce$1,nn as Zv,nr as qp,q as Iw,ut as Nh,vr as vD,w as Eh,xr as vh,y as D}from"./chunk-Bcj7XRho.js";import{x as C}from"./main-CLCTYVE5.js";import{n as v}from"./chunk-BAUmhYbs.js";import"./chunk-Bi9VJ6RD.js";import{a as h,r as d}from"./chunk-DScWastH.js";import{t as a}from"./chunk-BjNj0fSj.js";import{t as v$1}from"./chunk-C-2EYl5M.js";import{t as j}from"./chunk-DVZfWhbJ.js";import{t as de}from"./chunk-C1I4rFj2.js";import{i as l,n as c,r as f,t as a$1}from"./chunk-NC_SJR3f.js";import{t}from"./chunk-DotuedP5.js";var ye={bfs:{file:`src/app/engineering-playground/labs/algorithm-lab/graph-core.ts`,code:`/** Busca em largura: visita por camadas; em grafos sem peso, o primeiro caminho at\xE9 o alvo \xE9 o mais curto */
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
}`},dfs:{file:`src/app/engineering-playground/labs/algorithm-lab/graph-core.ts`,code:`/** Busca em profundidade iterativa (pilha expl\xEDcita), visitando vizinhos na mesma ordem da vers\xE3o recursiva */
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
}`},"grid-edit":{file:`src/app/engineering-playground/labs/algorithm-lab/graph-panel.component.ts`,code:`/** Aplica a ferramenta a uma c\xE9lula. O primeiro clique de um arraste decide se pinta ou apaga. */
private paint(cell: number, value: number): void {
  const g = this.grid();
  const tool = this.tool();
  if (tool === 'start' || tool === 'end') {
    const other = tool === 'start' ? this.end() : this.start();
    if (g.walls[cell] || cell === other) return;
    (tool === 'start' ? this.start : this.end).set(cell);
    this.clearVisuals();
    return;
  }
  if (cell === this.start() || cell === this.end()) return;
  const walls = g.walls.slice();
  const weights = g.weights.slice();
  if (tool === 'wall') {
    walls[cell] = value;
    weights[cell] = 1;
  } else if (tool === 'weight') {
    if (walls[cell]) return;
    weights[cell] = value;
  } else {
    walls[cell] = 0;
    weights[cell] = 1;
  }
  this.grid.set({ ...g, walls, weights });
  this.clearVisuals();
}

private paintValue(cell: number): number {
  const g = this.grid();
  if (this.tool() === 'wall') return g.walls[cell] ? 0 : 1;
  if (this.tool() === 'weight') return g.weights[cell] > 1 ? 1 : HEAVY;
  return 0;
}`},"dijkstra-astar":{file:`src/app/engineering-playground/labs/algorithm-lab/grid.ts`,code:`/**
 * Dijkstra (heuristic = 0) e A* (heur\xEDstica de Manhattan, admiss\xEDvel porque o menor custo
 * de uma c\xE9lula \xE9 1). Ambos devolvem o caminho de menor custo; o A* visita menos n\xF3s.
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
    if (closed[node]) continue; // entrada antiga da fila (j\xE1 melhorada)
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
}`},maze:{file:`src/app/engineering-playground/labs/algorithm-lab/grid.ts`,code:`/**
 * Labirinto perfeito por backtracking recursivo (DFS aleat\xF3ria, com pilha expl\xEDcita):
 * c\xE9lulas de linha e coluna pares s\xE3o "salas"; abrir uma passagem remove a parede entre duas salas.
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
}`},"linear-search":{file:`src/app/engineering-playground/labs/algorithm-lab/search.ts`,code:`export function linearSearch(a: readonly number[], target: number, steps: SearchStep[] | null = []): SearchRun {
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
}`},"binary-search":{file:`src/app/engineering-playground/labs/algorithm-lab/search.ts`,code:`/** Exige o vetor em ordem crescente; devolve a primeira ocorr\xEAncia do alvo */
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
      hi = mid - 1; // continua \xE0 esquerda para achar a primeira ocorr\xEAncia
    } else if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  steps?.push({ t: 'done', index: found });
  return { index: found, steps: steps ?? [], comparisons };
}`},"sort-replay":{file:`src/app/engineering-playground/labs/algorithm-lab/sorting-panel.component.ts`,code:`/** Reproduz o passo i sobre o estado visual (a ordena\xE7\xE3o em si j\xE1 aconteceu em runSort) */
private apply(i: number): void {
  const step = this.run()!.steps[i];
  const f = this.frame();
  const next: SortFrame = { ...f, compare: [], move: [] };
  switch (step.t) {
    case 'compare':
      next.compare = [step.i, step.j];
      next.comparisons++;
      break;
    case 'swap': {
      const values = f.values.slice();
      [values[step.i], values[step.j]] = [values[step.j], values[step.i]];
      next.values = values;
      next.move = [step.i, step.j];
      next.moves++;
      if (f.pivot === step.i) next.pivot = step.j;
      else if (f.pivot === step.j) next.pivot = step.i;
      break;
    }
    case 'write': {
      const values = f.values.slice();
      values[step.i] = step.v;
      next.values = values;
      next.move = [step.i];
      next.moves++;
      break;
    }
    case 'pivot':
      next.pivot = step.i;
      break;
    case 'sorted': {
      const sorted = f.sorted.slice();
      sorted[step.i] = 1;
      next.sorted = sorted;
      if (f.pivot === step.i) next.pivot = -1;
      break;
    }
  }
  this.frame.set(next);
}`},"sort-ops":{file:`src/app/engineering-playground/labs/algorithm-lab/sorting.ts`,code:`/**
 * Opera\xE7\xF5es primitivas sobre o vetor. Toda compara\xE7\xE3o e movimenta\xE7\xE3o passa por aqui,
 * ent\xE3o os contadores e os passos s\xE3o exatamente o que o algoritmo fez.
 * Sem lista de passos (steps = null) o custo extra \xE9 s\xF3 o dos contadores (usado na medi\xE7\xE3o de tempo).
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

  /** Compara valores fora do vetor (auxiliar do merge), registrando as posi\xE7\xF5es de origem */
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
}`},bubble:{file:`src/app/engineering-playground/labs/algorithm-lab/sorting.ts`,code:`function bubble(o: Ops): void {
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
    // Nenhuma troca: o restante j\xE1 est\xE1 em ordem (melhor caso O(n))
    if (!swapped) {
      for (let k = end - 1; k >= 0; k--) o.sorted(k);
      return;
    }
  }
  if (n) o.sorted(0);
}`},merge:{file:`src/app/engineering-playground/labs/algorithm-lab/sorting.ts`,code:`function merge(o: Ops): void {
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
      // S\xF3 pega da direita se for estritamente menor: mant\xE9m a estabilidade
      else if (o.lessValues(aux[j - lo], aux[i - lo], j, i)) o.write(k, aux[j++ - lo]);
      else o.write(k, aux[i++ - lo]);
    }
  };
  sort(0, o.a.length - 1);
  for (let k = 0; k < o.a.length; k++) o.sorted(k);
}`},quick:{file:`src/app/engineering-playground/labs/algorithm-lab/sorting.ts`,code:`/** Quicksort (parti\xE7\xE3o de Lomuto) com piv\xF4 do meio e pilha expl\xEDcita, para n\xE3o depender da recurs\xE3o */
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
}`},"step-player":{file:`src/app/engineering-playground/shared/step-player.ts`,code:`/**
 * Reprodutor de passos: aplica, no ritmo escolhido, os passos j\xE1 calculados por um algoritmo real.
 * Executar, pausar, continuar, avan\xE7ar um passo, reiniciar e velocidade. O tempo de anima\xE7\xE3o \xE9
 * medido \xE0 parte (s\xF3 enquanto toca), separado do tempo do algoritmo.
 */
export class StepPlayer {
  readonly index = signal(0);
  readonly total = signal(0);
  readonly playing = signal(false);
  /** Passos por segundo */
  readonly speed = signal(30);
  readonly animationMs = signal(0);
  readonly done = computed(() => this.total() > 0 && this.index() >= this.total());
  readonly started = computed(() => this.index() > 0);

  private frame = 0;
  private last = 0;
  private carry = 0;

  constructor(
    /** Aplica o passo de n\xFAmero i (0-based) */
    private readonly apply: (i: number) => void,
    destroyRef: DestroyRef,
    private readonly onFinish: () => void = () => {},
  ) {
    destroyRef.onDestroy(() => cancelAnimationFrame(this.frame));
  }

  /** Novo conjunto de passos (o estado visual deve ser restaurado por quem chama) */
  load(total: number): void {
    this.pause();
    this.total.set(total);
    this.index.set(0);
    this.animationMs.set(0);
    this.carry = 0;
  }

  play(): void {
    if (this.playing() || this.done()) return;
    if (prefersReducedMotion()) return this.finish();
    this.playing.set(true);
    this.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - this.last, 250);
      this.last = now;
      this.animationMs.update((ms) => ms + dt);
      this.carry += (dt * this.speed()) / 1000;
      while (this.carry >= 1 && this.index() < this.total()) {
        this.carry--;
        this.step();
      }
      if (this.done()) {
        this.playing.set(false);
        this.onFinish();
        return;
      }
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  pause(): void {
    cancelAnimationFrame(this.frame);
    this.playing.set(false);
  }

  /** Avan\xE7a um passo (pausa a reprodu\xE7\xE3o) */
  stepOnce(): void {
    this.pause();
    this.step();
    if (this.done()) this.onFinish();
  }

  /** Aplica todos os passos restantes de uma vez */
  finish(): void {
    this.pause();
    while (this.index() < this.total()) this.step();
    this.onFinish();
  }

  private step(): void {
    const i = this.index();
    if (i >= this.total()) return;
    this.apply(i);
    this.index.set(i + 1);
  }
}`}};var I={bubble:`for end from n-1 down to 1:
  swapped = false
  for j from 0 to end-1:
    if a[j+1] < a[j]: swap(j, j+1); swapped = true
  if not swapped: stop`,selection:`for i from 0 to n-2:
  min = i
  for j from i+1 to n-1:
    if a[j] < a[min]: min = j
  swap(i, min)`,insertion:`for i from 1 to n-1:
  j = i
  while j > 0 and a[j] < a[j-1]:
    swap(j, j-1); j = j - 1`,merge:`sort(lo, hi):
  if hi - lo < 1: return
  mid = (lo + hi) / 2
  sort(lo, mid); sort(mid+1, hi)
  merge(lo, mid, hi)   // take from the right only if smaller`,quick:`sort(lo, hi):
  swap(mid, hi); pivot = a[hi]
  i = lo
  for j from lo to hi-1:
    if a[j] < pivot: swap(i, j); i = i + 1
  swap(i, hi)              // pivot in its final place
  sort(lo, i-1); sort(i+1, hi)`,heap:`for i from n/2-1 down to 0: siftDown(i, n)
for end from n-1 down to 1:
  swap(0, end)
  siftDown(0, end)
siftDown(i, end): swap with the larger child while it is larger`,linear:`for i from 0 to n-1:
  if a[i] == target: return i
return -1`,binary:`lo = 0; hi = n-1; found = -1
while lo <= hi:
  mid = lo + (hi - lo) / 2
  if a[mid] == target: found = mid; hi = mid - 1
  else if a[mid] < target: lo = mid + 1
  else: hi = mid - 1
return found`,bfs:`queue = [start]; seen = {start}
while queue not empty:
  node = queue.remove()
  if node == end: stop
  for each unseen neighbor v:
    seen += v; parent[v] = node; queue.add(v)`,dfs:`stack = [start]
while stack not empty:
  node = stack.pop()
  if node seen: continue
  seen += node
  if node == end: stop
  push unseen neighbors (parent[v] = node)`,dijkstra:`dist[start] = 0; queue.push(start, 0)
while queue not empty:
  node = queue.popMin()
  if node closed: continue
  close node; if node == end: stop
  for each neighbor v:
    d = dist[node] + cost(v)
    if d < dist[v]: dist[v] = d; parent[v] = node; queue.push(v, d)`,astar:`same as Dijkstra, with priority:
  f(v) = dist[v] + h(v)
  h(v) = |row(v) - row(end)| + |col(v) - col(end)|`};var B={bubble:{name:{pt:`Bubble Sort`,en:`Bubble Sort`},best:`O(n)`,average:`O(n²)`,worst:`O(n²)`,space:`O(1)`,stable:!0,explanation:{pt:`Percorre o vetor trocando pares vizinhos fora de ordem; a cada passada o maior valor restante "borbulha" para o fim. Se uma passada não troca nada, o vetor já está ordenado.`,en:`Walks the array swapping out-of-order neighbors; each pass "bubbles" the largest remaining value to the end. If a pass swaps nothing, the array is already sorted.`},pseudocode:{pt:`para fim de n-1 at\xE9 1:
  trocou = falso
  para j de 0 at\xE9 fim-1:
    se a[j+1] < a[j]: troca(j, j+1); trocou = verdadeiro
  se n\xE3o trocou: pare`,en:I.bubble}},selection:{name:{pt:`Selection Sort`,en:`Selection Sort`},best:`O(n²)`,average:`O(n²)`,worst:`O(n²)`,space:`O(1)`,stable:!1,explanation:{pt:`Encontra o menor elemento da parte não ordenada e o coloca na próxima posição. Faz sempre n(n−1)/2 comparações, mas no máximo n−1 trocas.`,en:`Finds the smallest element of the unsorted part and puts it in the next position. Always makes n(n−1)/2 comparisons, but at most n−1 swaps.`},pseudocode:{pt:`para i de 0 at\xE9 n-2:
  min = i
  para j de i+1 at\xE9 n-1:
    se a[j] < a[min]: min = j
  troca(i, min)`,en:I.selection}},insertion:{name:{pt:`Insertion Sort`,en:`Insertion Sort`},best:`O(n)`,average:`O(n²)`,worst:`O(n²)`,space:`O(1)`,stable:!0,explanation:{pt:`Insere cada elemento na posição correta da parte já ordenada à esquerda. Muito eficiente para vetores pequenos ou quase ordenados.`,en:`Inserts each element into the right place in the sorted part on its left. Very efficient for small or nearly sorted arrays.`},pseudocode:{pt:`para i de 1 at\xE9 n-1:
  j = i
  enquanto j > 0 e a[j] < a[j-1]:
    troca(j, j-1); j = j - 1`,en:I.insertion}},merge:{name:{pt:`Merge Sort`,en:`Merge Sort`},best:`O(n log n)`,average:`O(n log n)`,worst:`O(n log n)`,space:`O(n)`,stable:!0,explanation:{pt:`Divide o vetor ao meio recursivamente e intercala as metades ordenadas usando um vetor auxiliar. Tempo garantido, ao custo de memória extra.`,en:`Recursively splits the array in half and merges the sorted halves using an auxiliary array. Guaranteed time, at the cost of extra memory.`},pseudocode:{pt:`ordena(lo, hi):
  se hi - lo < 1: retorne
  meio = (lo + hi) / 2
  ordena(lo, meio); ordena(meio+1, hi)
  intercala(lo, meio, hi)   // pega da direita s\xF3 se for menor`,en:I.merge}},quick:{name:{pt:`Quick Sort`,en:`Quick Sort`},best:`O(n log n)`,average:`O(n log n)`,worst:`O(n²)`,space:`O(log n)`,stable:!1,explanation:{pt:`Escolhe um pivô (aqui, o elemento do meio), particiona menores à esquerda e maiores à direita (Lomuto) e repete em cada lado. O pivô termina na posição final.`,en:`Picks a pivot (here, the middle element), partitions smaller values left and larger right (Lomuto) and repeats on each side. The pivot ends in its final position.`},pseudocode:{pt:`ordena(lo, hi):
  troca(meio, hi); piv\xF4 = a[hi]
  i = lo
  para j de lo at\xE9 hi-1:
    se a[j] < piv\xF4: troca(i, j); i = i + 1
  troca(i, hi)              // piv\xF4 no lugar certo
  ordena(lo, i-1); ordena(i+1, hi)`,en:I.quick}},heap:{name:{pt:`Heap Sort`,en:`Heap Sort`},best:`O(n log n)`,average:`O(n log n)`,worst:`O(n log n)`,space:`O(1)`,stable:!1,explanation:{pt:`Transforma o vetor em um max-heap e, repetidamente, move a raiz (maior valor) para o fim e restaura o heap no restante.`,en:`Turns the array into a max-heap, then repeatedly moves the root (largest value) to the end and restores the heap on the rest.`},pseudocode:{pt:`para i de n/2-1 at\xE9 0: afunda(i, n)
para fim de n-1 at\xE9 1:
  troca(0, fim)
  afunda(0, fim)
afunda(i, fim): troca com o maior filho enquanto ele for maior`,en:I.heap}},linear:{name:{pt:`Busca linear`,en:`Linear search`},best:`O(1)`,average:`O(n)`,worst:`O(n)`,space:`O(1)`,explanation:{pt:`Compara o alvo com cada elemento, do início ao fim. Funciona com dados em qualquer ordem.`,en:`Compares the target with each element, from start to end. Works on data in any order.`},pseudocode:{pt:`para i de 0 at\xE9 n-1:
  se a[i] == alvo: retorne i
retorne -1`,en:I.linear}},binary:{name:{pt:`Busca binária`,en:`Binary search`},best:`O(1)`,average:`O(log n)`,worst:`O(log n)`,space:`O(1)`,explanation:{pt:`Exige dados ordenados: compara o alvo com o meio do intervalo e descarta a metade que não pode contê-lo. Aqui, continua à esquerda ao encontrar, para devolver a primeira ocorrência.`,en:`Requires sorted data: compares the target with the middle of the range and discards the half that cannot hold it. Here it keeps going left after a hit, to return the first occurrence.`},pseudocode:{pt:`lo = 0; hi = n-1; achou = -1
enquanto lo <= hi:
  meio = lo + (hi - lo) / 2
  se a[meio] == alvo: achou = meio; hi = meio - 1
  sen\xE3o se a[meio] < alvo: lo = meio + 1
  sen\xE3o: hi = meio - 1
retorne achou`,en:I.binary}},bfs:{name:{pt:`Busca em largura (BFS)`,en:`Breadth-first search (BFS)`},best:`O(V + E)`,average:`O(V + E)`,worst:`O(V + E)`,space:`O(V)`,explanation:{pt:`Explora por camadas com uma fila. Em grafos sem peso, encontra o caminho com menos passos; ignora o custo das células com peso.`,en:`Explores in layers with a queue. On unweighted graphs it finds the path with the fewest steps; it ignores the cost of weighted cells.`},pseudocode:{pt:`fila = [in\xEDcio]; visto = {in\xEDcio}
enquanto fila n\xE3o vazia:
  n\xF3 = fila.remove()
  se n\xF3 == fim: pare
  para cada vizinho v n\xE3o visto:
    visto += v; pai[v] = n\xF3; fila.adiciona(v)`,en:I.bfs}},dfs:{name:{pt:`Busca em profundidade (DFS)`,en:`Depth-first search (DFS)`},best:`O(V + E)`,average:`O(V + E)`,worst:`O(V + E)`,space:`O(V)`,explanation:{pt:`Segue um caminho até não poder mais e então retrocede (pilha). Encontra um caminho, mas não garante o mais curto.`,en:`Follows a path as far as possible, then backtracks (stack). It finds a path, but not necessarily the shortest.`},pseudocode:{pt:`pilha = [in\xEDcio]
enquanto pilha n\xE3o vazia:
  n\xF3 = pilha.remove()
  se n\xF3 visto: continue
  visto += n\xF3
  se n\xF3 == fim: pare
  empilha os vizinhos n\xE3o vistos (pai[v] = n\xF3)`,en:I.dfs}},dijkstra:{name:{pt:`Dijkstra`,en:`Dijkstra`},best:`O((V + E) log V)`,average:`O((V + E) log V)`,worst:`O((V + E) log V)`,space:`O(V)`,explanation:{pt:`Expande sempre o nó com menor custo acumulado (fila de prioridade). Encontra o caminho de menor custo com pesos não negativos.`,en:`Always expands the node with the lowest accumulated cost (priority queue). Finds the cheapest path with non-negative weights.`},pseudocode:{pt:`dist[in\xEDcio] = 0; fila.push(in\xEDcio, 0)
enquanto fila n\xE3o vazia:
  n\xF3 = fila.popMenor()
  se n\xF3 fechado: continue
  fecha n\xF3; se n\xF3 == fim: pare
  para cada vizinho v:
    d = dist[n\xF3] + custo(v)
    se d < dist[v]: dist[v] = d; pai[v] = n\xF3; fila.push(v, d)`,en:I.dijkstra}},astar:{name:{pt:`A* (A-estrela)`,en:`A* (A-star)`},best:`O(E)`,average:`O((V + E) log V)`,worst:`O((V + E) log V)`,space:`O(V)`,explanation:{pt:`Como Dijkstra, mas prioriza custo acumulado + estimativa até o fim (distância de Manhattan). A estimativa nunca superestima, então o caminho continua ótimo, visitando menos nós.`,en:`Like Dijkstra, but prioritizes accumulated cost + an estimate to the goal (Manhattan distance). The estimate never overestimates, so the path stays optimal while visiting fewer nodes.`},pseudocode:{pt:`igual a Dijkstra, com prioridade:
  f(v) = dist[v] + h(v)
  h(v) = |linha(v) - linha(fim)| + |coluna(v) - coluna(fim)|`,en:I.astar}}};var G={"pt-BR":{tabsLabel:`Tipo de algoritmo`,tabs:{sorting:`Ordenação`,search:`Busca`,graphs:`Grafos`},algorithm:`Algoritmo`,size:`Tamanho`,dataset:`Dados`,datasets:{random:`Aleatórios`,nearly:`Quase ordenados`,reversed:`Invertidos`,few:`Poucos valores distintos`},randomize:`Novos dados`,comparisons:`Comparações`,moves:`Trocas/escritas`,visited:`Nós visitados`,algoTime:`Tempo do algoritmo`,runsNote:i=>`Tempo do algoritmo: m\xE9dia de ${i} execu\xE7\xF5es reais sem anima\xE7\xE3o nem registro de passos.`,complexity:`Complexidade`,best:`Melhor`,average:`Médio`,worst:`Pior`,space:`Espaço`,stable:`Estável`,yes:`sim`,no:`não`,explanation:`Como funciona`,pseudocode:`Pseudocódigo`,legend:`Legenda`,legendCompare:`comparando`,legendMove:`movendo`,legendPivot:`pivô`,legendSorted:`posição final`,legendRange:`intervalo ativo`,legendFound:`encontrado`,barsLabel:(i,a)=>`Vetor de ${a} valores sendo ordenado por ${i}`,sortDone:(i,a)=>`Ordena\xE7\xE3o conclu\xEDda: ${i} compara\xE7\xF5es e ${a} trocas/escritas.`,stepCompare:(i,a,e,t)=>`Compara a[${i}] = ${e} com a[${a}] = ${t}`,stepSwap:(i,a)=>`Troca a[${i}] e a[${a}]`,stepWrite:(i,a)=>`Escreve ${a} em a[${i}]`,stepPivot:(i,a)=>`Piv\xF4: a[${i}] = ${a}`,stepSorted:i=>`a[${i}] est\xE1 na posi\xE7\xE3o final`,target:`Valor procurado`,targetPresent:`Alvo existente`,targetAbsent:`Alvo ausente`,sortedNote:`A busca binária usa os mesmos valores, ordenados.`,found:i=>`Encontrado na posi\xE7\xE3o ${i}.`,notFound:`Valor não encontrado.`,arrayLabel:i=>`Vetor de ${i} valores`,tool:`Ferramenta`,tools:{wall:`Parede`,weight:`Peso`,start:`Início`,end:`Fim`,erase:`Apagar`},maze:`Gerar labirinto`,randomWeights:`Pesos aleatórios`,clearWalls:`Limpar grade`,gridSize:`Grade`,sizes:{small:`Pequena (15 × 31)`,large:`Grande (21 × 41)`},gridLabel:`Grade do grafo. Setas movem o cursor; Espaço ou Enter aplica a ferramenta.`,cell:(i,a,e)=>`Linha ${i+1}, coluna ${a+1}: ${e}`,cellKinds:{empty:`livre`,wall:`parede`,weight:`peso`,start:`início`,end:`fim`},pathLength:`Passos do caminho`,pathCost:`Custo do caminho`,noPath:`Não há caminho entre início e fim.`,pathDone:(i,a,e)=>`Caminho encontrado: ${a} passos, custo ${e}, ${i} n\xF3s visitados.`,weightNote:i=>`C\xE9lulas com peso custam ${i}; as demais custam 1. BFS e DFS ignoram pesos.`,gridHelp:`Clique ou arraste na grade para aplicar a ferramenta. No teclado: foque a grade, use as setas e Espaço.`,legendWall:`parede`,legendWeight:`peso`,legendVisited:`visitado`,legendPath:`caminho`},en:{tabsLabel:`Algorithm type`,tabs:{sorting:`Sorting`,search:`Search`,graphs:`Graphs`},algorithm:`Algorithm`,size:`Size`,dataset:`Data`,datasets:{random:`Random`,nearly:`Nearly sorted`,reversed:`Reversed`,few:`Few distinct values`},randomize:`New data`,comparisons:`Comparisons`,moves:`Swaps/writes`,visited:`Visited nodes`,algoTime:`Algorithm time`,runsNote:i=>`Algorithm time: average of ${i} real runs without animation or step recording.`,complexity:`Complexity`,best:`Best`,average:`Average`,worst:`Worst`,space:`Space`,stable:`Stable`,yes:`yes`,no:`no`,explanation:`How it works`,pseudocode:`Pseudocode`,legend:`Legend`,legendCompare:`comparing`,legendMove:`moving`,legendPivot:`pivot`,legendSorted:`final position`,legendRange:`active range`,legendFound:`found`,barsLabel:(i,a)=>`Array of ${a} values being sorted by ${i}`,sortDone:(i,a)=>`Sorting finished: ${i} comparisons and ${a} swaps/writes.`,stepCompare:(i,a,e,t)=>`Compare a[${i}] = ${e} with a[${a}] = ${t}`,stepSwap:(i,a)=>`Swap a[${i}] and a[${a}]`,stepWrite:(i,a)=>`Write ${a} to a[${i}]`,stepPivot:(i,a)=>`Pivot: a[${i}] = ${a}`,stepSorted:i=>`a[${i}] is in its final position`,target:`Target value`,targetPresent:`Existing target`,targetAbsent:`Missing target`,sortedNote:`Binary search uses the same values, sorted.`,found:i=>`Found at position ${i}.`,notFound:`Value not found.`,arrayLabel:i=>`Array of ${i} values`,tool:`Tool`,tools:{wall:`Wall`,weight:`Weight`,start:`Start`,end:`End`,erase:`Erase`},maze:`Generate maze`,randomWeights:`Random weights`,clearWalls:`Clear grid`,gridSize:`Grid`,sizes:{small:`Small (15 × 31)`,large:`Large (21 × 41)`},gridLabel:`Graph grid. Arrow keys move the cursor; Space or Enter applies the tool.`,cell:(i,a,e)=>`Row ${i+1}, column ${a+1}: ${e}`,cellKinds:{empty:`empty`,wall:`wall`,weight:`weight`,start:`start`,end:`end`},pathLength:`Path steps`,pathCost:`Path cost`,noPath:`There is no path between start and end.`,pathDone:(i,a,e)=>`Path found: ${a} steps, cost ${e}, ${i} visited nodes.`,weightNote:i=>`Weighted cells cost ${i}; the others cost 1. BFS and DFS ignore weights.`,gridHelp:`Click or drag on the grid to apply the tool. With a keyboard: focus the grid, use the arrows and Space.`,legendWall:`wall`,legendWeight:`weight`,legendVisited:`visited`,legendPath:`path`}};var Se={steps:[{pt:`Escolha a aba (ordenação, busca ou grafos) e o algoritmo.`,en:`Pick the tab (sorting, search or graphs) and the algorithm.`},{pt:`Ajuste tamanho, dados e velocidade; "Executar" anima, "Passo" avança um passo por vez e "Concluir" pula para o fim.`,en:`Adjust size, data and speed; "Run" animates, "Step" advances one step at a time and "Finish" jumps to the end.`},{pt:`Nos grafos, desenhe paredes e pesos, mova início e fim ou gere um labirinto.`,en:`On graphs, draw walls and weights, move start and end or generate a maze.`},{pt:`Compare contadores, tempo do algoritmo e complexidade entre algoritmos com os mesmos dados.`,en:`Compare counters, algorithm time and complexity across algorithms on the same data.`}],concepts:[{title:{pt:`Execução real, animação reproduzida`,en:`Real execution, replayed animation`},text:{pt:`Cada algoritmo roda de verdade sobre os dados e registra comparações, trocas e visitas. A animação apenas reproduz esses passos no ritmo escolhido.`,en:`Each algorithm really runs on the data and records comparisons, swaps and visits. The animation only replays those steps at the chosen pace.`}},{title:{pt:`Tempo do algoritmo × tempo de animação`,en:`Algorithm time vs animation time`},text:{pt:`O tempo do algoritmo é medido em execuções sem registro de passos, repetidas para reduzir ruído. O tempo de animação conta só enquanto a animação toca.`,en:`Algorithm time is measured on runs without step recording, repeated to reduce noise. Animation time only counts while the animation plays.`}},{title:{pt:`Notação O`,en:`Big-O notation`},text:{pt:`Descreve como o custo cresce com a entrada. Compare Bubble Sort (O(n²)) e Merge Sort (O(n log n)) com 100 valores: a diferença de comparações é visível.`,en:`Describes how cost grows with input size. Compare Bubble Sort (O(n²)) and Merge Sort (O(n log n)) with 100 values: the difference in comparisons is visible.`}},{title:{pt:`Heurística admissível`,en:`Admissible heuristic`},text:{pt:`O A* usa a distância de Manhattan, que nunca supera o custo real (o menor custo por célula é 1). Por isso encontra o mesmo custo que Dijkstra, visitando menos nós.`,en:`A* uses Manhattan distance, which never exceeds the real cost (the minimum cell cost is 1). So it finds the same cost as Dijkstra while visiting fewer nodes.`}}],realVsSimulated:{pt:`Tudo é real: as implementações em TypeScript ordenam, buscam e percorrem os dados exibidos. Só o ritmo da animação é artificial. Os tempos dependem do seu dispositivo e do navegador.`,en:`Everything is real: the TypeScript implementations sort, search and traverse the data shown. Only the animation pace is artificial. Timings depend on your device and browser.`}};function Qe(i,a){if(i&1&&(Gc(0,`div`)(1,`dt`),uw(2),zc(),Gc(3,`dd`),uw(4),zc()()),i&2){AD();let e=Iw(0),t=Iw(1);Zv(2),vh(e.stable),Zv(2),vh(t.stable?e.yes:e.no)}}var ee=(()=>{class i{constructor(){this.i18n=D(C),this.t=v(G),this.algorithm=HP.required(),this.info=Fw(()=>B[this.algorithm()])}static{this.ɵfac=function(t){return new(t||i)}}static{this.ɵcmp=yI({type:i,selectors:[[`app-algo-info`]],inputs:{algorithm:[1,`algorithm`]},decls:34,vars:18,consts:[[1,`lab-h`],[1,`lab-stats`],[1,`ai-text`],[`tabindex`,`0`,1,`lab-code`]],template:function(t,n){if(t&1&&(Nh(0)(1),Gc(2,`h3`,0),uw(3),zc(),Gc(4,`dl`,1)(5,`div`)(6,`dt`),uw(7),zc(),Gc(8,`dd`),uw(9),zc()(),Gc(10,`div`)(11,`dt`),uw(12),zc(),Gc(13,`dd`),uw(14),zc()(),Gc(15,`div`)(16,`dt`),uw(17),zc(),Gc(18,`dd`),uw(19),zc()(),Gc(20,`div`)(21,`dt`),uw(22),zc(),Gc(23,`dd`),uw(24),zc()(),fD(25,Qe,5,2,`div`),zc(),Gc(26,`h3`,0),uw(27),zc(),Gc(28,`p`,2),uw(29),zc(),Gc(30,`h3`,0),uw(31),zc(),Gc(32,`pre`,3),uw(33),zc()),t&2){let r=Ew(n.t());Zv();let o=Ew(n.info());Zv(2),Eh(``,r.complexity,` · `,n.i18n.t(o.name)),Zv(4),vh(r.best),Zv(2),vh(o.best),Zv(3),vh(r.average),Zv(2),vh(o.average),Zv(3),vh(r.worst),Zv(2),vh(o.worst),Zv(3),vh(r.space),Zv(2),vh(o.space),Zv(),hD(o.stable!==void 0?25:-1),Zv(2),vh(r.explanation),Zv(2),vh(n.i18n.t(o.explanation)),Zv(2),vh(r.pseudocode),Zv(),qp(`aria-label`,r.pseudocode),Zv(),vh(n.i18n.t(o.pseudocode))}},styles:[`[_nghost-%COMP%]{display:grid;gap:10px}.ai-text[_ngcontent-%COMP%]{margin:0;font-size:.9rem;line-height:1.55}`]})}}return i})();var ke=[`bfs`,`dfs`,`dijkstra`,`astar`];var se=5;function ce(i,a){return{rows:i,cols:a,walls:new Uint8Array(i*a),weights:new Uint8Array(i*a).fill(1)}}function Me(i){return a=>{let e=Math.floor(a/i.cols),t=a%i.cols,n=[];return e>0&&!i.walls[a-i.cols]&&n.push(a-i.cols),t<i.cols-1&&!i.walls[a+1]&&n.push(a+1),e<i.rows-1&&!i.walls[a+i.cols]&&n.push(a+i.cols),t>0&&!i.walls[a-1]&&n.push(a-1),n}}function Ee(i,a){if(!a.length)return null;let e=0;for(let t=1;t<a.length;t++)e+=i.weights[a[t]];return e}function Ce(i,a,e,t){let n=Me(i),r=new Float64Array(i.rows*i.cols).fill(1/0),o=new Map,m=new Uint8Array(i.rows*i.cols),u=[],P=new f;for(r[a]=0,P.push(a,t(a));P.size;){let V=P.pop();if(!m[V]){if(m[V]=1,u.push(V),V===e)break;for(let q of n(V)){let H=r[V]+i.weights[q];H<r[q]&&(r[q]=H,o.set(q,V),P.push(q,H+t(q)))}}}let K=a$1(o,a,e);return{visited:u,path:K,cost:Ee(i,K)}}function Xe(i,a){let e=Math.floor(a/i.cols),t=a%i.cols;return n=>Math.abs(Math.floor(n/i.cols)-e)+Math.abs(n%i.cols-t)}function me(i,a,e,t){switch(i){case`bfs`:case`dfs`:{let n=(i===`bfs`?c:l)(e,Me(a),t),r=n.found?a$1(n.parent,e,t):[];return{visited:n.order,path:r,cost:Ee(a,r)}}case`dijkstra`:return Ce(a,e,t,()=>0);case`astar`:return Ce(a,e,t,Xe(a,t))}}function Pe(i,a,e,t,n=6,r=500){let o=performance.now(),m=0;do me(i,a,e,t),m++;while(performance.now()-o<n&&m<r);return{ms:(performance.now()-o)/m,runs:m}}function Oe(i,a,e){let t=new Uint8Array(i*a).fill(1),n=(o,m)=>o*a+m,r=[[0,0]];for(t[0]=0;r.length;){let[o,m]=r[r.length-1],u=[[-2,0],[0,2],[2,0],[0,-2]].filter(([V,q])=>{let H=o+V,de=m+q;return H>=0&&H<i&&de>=0&&de<a&&t[n(H,de)]===1});if(!u.length){r.pop();continue}let[P,K]=u[Math.floor(e()*u.length)];t[n(o+P/2,m+K/2)]=0,t[n(o+P,m+K)]=0,r.push([o+P,m+K])}return t}function Te(i,a,e=.25){let t=new Uint8Array(i.rows*i.cols).fill(1);for(let n=0;n<t.length;n++)!i.walls[n]&&a()<e&&(t[n]=se);return t}function Ye(i,a){if(i&1&&(Ci(0,`option`,5),uw(1),qc()),i&2){let e=a.$implicit,t=AD();Gp(`value`,e)(`selected`,e===t.algorithm()),Zv(),vh(t.i18n.t(t.info[e].name))}}function Ze(i,a){if(i&1&&(Ci(0,`option`,5),uw(1),qc()),i&2){let e=a.$implicit,t=AD(),n=Iw(0);Gp(`value`,e)(`selected`,e===t.size()),Zv(),vh(n.sizes[e])}}function Je(i,a){if(i&1){let e=CD();Ci(0,`button`,25),Xp(`click`,function(){let n=hu(e).$implicit,r=AD();return gu(r.tool.set(n))}),zp(1,`i`,26),uw(2),qc()}if(i&2){let e=a.$implicit,t=AD(),n=Iw(0);uh(`lab-on`,t.tool()===e),qp(`aria-checked`,t.tool()===e),Zv(),ew(`gp-swatch gp-`+e),Zv(),Yc(``,n.tools[e],` `)}}function et(i,a){if(i&1&&zp(0,`span`,26),i&2){let e=a.$implicit,t=a.$index;ew(e),qp(`data-i`,t)}}function tt(i,a){if(i&1&&(Ci(0,`p`,23),uw(1),qc()),i&2){AD();let e=Iw(0);Zv(),vh(e.noPath)}}function nt(i,a){if(i&1&&(Ci(0,`p`,20),uw(1),qc()),i&2){AD();let e=Iw(0);Zv(),vh(e.runsNote(a.runs))}}var it=[`wall`,`weight`,`start`,`end`,`erase`];var he={small:[15,31],large:[21,41]};var Ie=1;var Ae=2;var je=(()=>{class i{constructor(){this.i18n=D(C),this.t=v(G),this.algorithms=ke,this.tools=it,this.sizes=Object.keys(he),this.info=B,this.heavy=se,this.formatMs=t,this.algorithm=Go(`astar`),this.tool=Go(`wall`),this.size=Go(`small`),this.grid=Go(ce(...he.small)),this.start=Go(0),this.end=Go(0),this.result=Go(null),this.timing=Go(null),this.vis=Go(new Uint8Array(0)),this.visitedShown=Go(0),this.cursor=Go(0),this.cursorText=Go(``),this.status=Go(``),this.player=new a(e=>this.apply(e),D(Ce$1),()=>this.announce()),this.columns=Fw(()=>`repeat(${this.grid().cols}, minmax(0, 1fr))`),this.cells=Fw(()=>{let e=this.grid(),t=this.vis(),n=this.start(),r=this.end(),o=this.cursor(),m=new Array(e.rows*e.cols);for(let u=0;u<m.length;u++){let P=u===n?`gp-c gp-start`:u===r?`gp-c gp-end`:e.walls[u]?`gp-c gp-wall`:t[u]===Ae?`gp-c gp-path`:t[u]===Ie?`gp-c gp-visited`:`gp-c`;e.weights[u]>1&&!e.walls[u]&&(P+=` gp-weight`),u===o&&(P+=` gp-cursor`),m[u]=P}return m}),this.painting=null,this.resize(`small`)}resize(e){let[t,n]=he[e];this.size.set(e),this.grid.set(ce(t,n));let r=Math.floor(t/2);this.start.set(r*n+3),this.end.set(r*n+n-4),this.cursor.set(this.start()),this.prepare()}setAlgorithm(e){this.algorithm.set(e),this.prepare()}maze(){let e=this.grid();this.grid.set(G$1(F({},e),{walls:Oe(e.rows,e.cols,Math.random),weights:new Uint8Array(e.rows*e.cols).fill(1)})),this.start.set(0),this.end.set(e.rows*e.cols-1),this.prepare()}weights(){let e=this.grid();this.grid.set(G$1(F({},e),{weights:Te(e,Math.random)})),this.prepare()}clear(){this.resize(this.size())}prepare(){let e=this.grid(),t=me(this.algorithm(),e,this.start(),this.end());this.result.set(t),this.timing.set(Pe(this.algorithm(),e,this.start(),this.end())),this.vis.set(new Uint8Array(e.rows*e.cols)),this.visitedShown.set(0),this.status.set(``),this.player.load(t.visited.length+Math.max(0,t.path.length))}apply(e){let t=this.result(),n=this.vis().slice();e<t.visited.length?(n[t.visited[e]]=Ie,this.visitedShown.set(e+1)):n[t.path[e-t.visited.length]]=Ae,this.vis.set(n)}announce(){let e=this.result(),t=this.t();this.status.set(e.path.length?t.pathDone(e.visited.length,e.path.length-1,e.cost??0):t.noPath)}paint(e,t){let n=this.grid(),r=this.tool();if(r===`start`||r===`end`){let u=r===`start`?this.end():this.start();if(n.walls[e]||e===u)return;(r===`start`?this.start:this.end).set(e),this.clearVisuals();return}if(e===this.start()||e===this.end())return;let o=n.walls.slice(),m=n.weights.slice();if(r===`wall`)o[e]=t,m[e]=1;else if(r===`weight`){if(o[e])return;m[e]=t}else o[e]=0,m[e]=1;this.grid.set(G$1(F({},n),{walls:o,weights:m})),this.clearVisuals()}paintValue(e){let t=this.grid();return this.tool()===`wall`?t.walls[e]?0:1:this.tool()===`weight`?t.weights[e]>1?1:se:0}clearVisuals(){this.player.load(0),this.result.set(null),this.vis.set(new Uint8Array(this.grid().rows*this.grid().cols)),this.status.set(``)}onPointerDown(e){let t=this.cellAt(e);t<0||(e.preventDefault(),e.currentTarget.setPointerCapture?.(e.pointerId),this.painting={value:this.paintValue(t),last:t},this.cursor.set(t),this.paint(t,this.painting.value))}onPointerMove(e){if(!this.painting)return;let t=this.cellAt(e);t<0||t===this.painting.last||(this.painting.last=t,this.paint(t,this.painting.value))}onPointerUp(){this.painting&&(this.painting=null,this.prepare())}onKeydown(e){let t=this.grid(),n=this.cursor(),r={ArrowUp:-t.cols,ArrowDown:t.cols,ArrowLeft:-1,ArrowRight:1};if(e.key in r){e.preventDefault();let o=n+r[e.key],m=e.key===`ArrowLeft`||e.key===`ArrowRight`?Math.floor(o/t.cols)===Math.floor(n/t.cols):!0;o>=0&&o<t.rows*t.cols&&m&&this.cursor.set(o),this.describeCursor()}else(e.key===` `||e.key===`Enter`)&&(e.preventDefault(),this.paint(n,this.paintValue(n)),this.prepare(),this.describeCursor())}describeCursor(){let e=this.grid(),t=this.cursor(),n=this.t().cellKinds,r=t===this.start()?n.start:t===this.end()?n.end:e.walls[t]?n.wall:e.weights[t]>1?n.weight:n.empty;this.cursorText.set(this.t().cell(Math.floor(t/e.cols),t%e.cols,r))}cellAt(e){let t=document.elementFromPoint(e.clientX,e.clientY),n=t instanceof HTMLElement?t.dataset.i:void 0;return n===void 0?-1:Number(n)}static{this.ɵfac=function(t){return new(t||i)}}static{this.ɵcmp=yI({type:i,selectors:[[`app-graph-panel`]],decls:77,vars:35,consts:[[1,`lab-layout`],[1,`lab-panel`],[1,`lab-row`],[1,`lab-field`],[3,`change`],[3,`value`,`selected`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[`role`,`radiogroup`,1,`lab-row`],[`type`,`button`,`role`,`radio`,1,`btn-x`,`btn-ghost-x`,3,`lab-on`],[3,`reset`,`player`],[`role`,`application`,`tabindex`,`0`,1,`gp-grid`,`lab-focus`,3,`pointerdown`,`pointermove`,`pointerup`,`pointercancel`,`keydown`,`focus`],[`aria-hidden`,`true`,3,`class`],[`id`,`gp-cursor`,`aria-live`,`polite`,1,`visually-hidden`],[1,`gp-legend`],[1,`gp-swatch`,`gp-start`],[1,`gp-swatch`,`gp-end`],[1,`gp-swatch`,`gp-wall`],[1,`gp-swatch`,`gp-weight`],[1,`gp-swatch`,`gp-visited`],[1,`gp-swatch`,`gp-path`],[1,`lab-note`],[`role`,`status`,1,`lab-note`],[1,`lab-stats`],[1,`lab-error`],[3,`algorithm`],[`type`,`button`,`role`,`radio`,1,`btn-x`,`btn-ghost-x`,3,`click`],[`aria-hidden`,`true`]],template:function(t,n){if(t&1&&(Nh(0),Ci(1,`div`,0)(2,`section`,1)(3,`div`,2)(4,`label`,3),uw(5),Ci(6,`select`,4),Xp(`change`,function(o){return n.setAlgorithm(o.target.value)}),yD(7,Ye,2,3,`option`,5,mD),qc()(),Ci(9,`label`,3),uw(10),Ci(11,`select`,4),Xp(`change`,function(o){return n.resize(o.target.value)}),yD(12,Ze,2,3,`option`,5,mD),qc()(),Ci(14,`button`,6),Xp(`click`,function(){return n.maze()}),uw(15),qc(),Ci(16,`button`,6),Xp(`click`,function(){return n.weights()}),uw(17),qc(),Ci(18,`button`,6),Xp(`click`,function(){return n.clear()}),uw(19),qc()(),Ci(20,`div`,7),yD(21,Je,3,6,`button`,8,mD),qc(),Ci(23,`app-step-controls`,9),Xp(`reset`,function(){return n.prepare()}),qc(),Ci(24,`div`,10),Xp(`pointerdown`,function(o){return n.onPointerDown(o)})(`pointermove`,function(o){return n.onPointerMove(o)})(`pointerup`,function(){return n.onPointerUp()})(`pointercancel`,function(){return n.onPointerUp()})(`keydown`,function(o){return n.onKeydown(o)})(`focus`,function(){return n.describeCursor()}),yD(25,et,1,3,`span`,11,gD),qc(),Ci(27,`p`,12),uw(28),qc(),Ci(29,`ul`,13)(30,`li`),zp(31,`i`,14),uw(32),qc(),Ci(33,`li`),zp(34,`i`,15),uw(35),qc(),Ci(36,`li`),zp(37,`i`,16),uw(38),qc(),Ci(39,`li`),zp(40,`i`,17),uw(41),qc(),Ci(42,`li`),zp(43,`i`,18),uw(44),qc(),Ci(45,`li`),zp(46,`i`,19),uw(47),qc()(),Ci(48,`p`,20),uw(49),qc(),Ci(50,`p`,21),uw(51),qc()(),Ci(52,`aside`,1)(53,`dl`,22)(54,`div`)(55,`dt`),uw(56),qc(),Ci(57,`dd`),uw(58),qc()(),Ci(59,`div`)(60,`dt`),uw(61),qc(),Ci(62,`dd`),uw(63),qc()(),Ci(64,`div`)(65,`dt`),uw(66),qc(),Ci(67,`dd`),uw(68),qc()(),Ci(69,`div`)(70,`dt`),uw(71),qc(),Ci(72,`dd`),uw(73),qc()()(),fD(74,tt,2,1,`p`,23),fD(75,nt,2,1,`p`,20),zp(76,`app-algo-info`,24),qc()()),t&2){let r,o=Ew(n.t()),m=n.result();Zv(5),Yc(` `,o.algorithm,` `),Zv(2),vD(n.algorithms),Zv(3),Yc(` `,o.gridSize,` `),Zv(2),vD(n.sizes),Zv(3),vh(o.maze),Zv(2),vh(o.randomWeights),Zv(2),vh(o.clearWalls),Zv(),qp(`aria-label`,o.tool),Zv(),vD(n.tools),Zv(2),Gp(`player`,n.player),Zv(),lh(`grid-template-columns`,n.columns()),qp(`aria-label`,o.gridLabel)(`aria-describedby`,`gp-cursor`),Zv(),vD(n.cells()),Zv(3),vh(n.cursorText()),Zv(),qp(`aria-label`,o.legend),Zv(3),vh(o.cellKinds.start),Zv(3),vh(o.cellKinds.end),Zv(3),vh(o.legendWall),Zv(3),vh(o.legendWeight),Zv(3),vh(o.legendVisited),Zv(3),vh(o.legendPath),Zv(2),Eh(``,o.gridHelp,` `,o.weightNote(n.heavy)),Zv(2),vh(n.status()),Zv(5),vh(o.visited),Zv(2),Eh(``,n.visitedShown(),` / `,m?.visited?.length??0),Zv(3),vh(o.pathLength),Zv(2),vh(m&&m.path.length?m.path.length-1:`—`),Zv(3),vh(o.pathCost),Zv(2),vh(m?.cost??`—`),Zv(3),vh(o.algoTime),Zv(2),vh(n.timing()?n.formatMs(n.timing().ms):`—`),Zv(),hD(m&&!m.path.length?74:-1),Zv(),hD((r=n.timing())?75:-1,r),Zv(),Gp(`algorithm`,n.algorithm())}},dependencies:[j,ee],styles:[`.gp-grid[_ngcontent-%COMP%]{display:grid;gap:1px;padding:1px;border-radius:6px;background:var(--%NS%border);touch-action:none;-webkit-user-select:none;user-select:none;cursor:crosshair}.gp-swatch[_ngcontent-%COMP%]{display:inline-block;width:14px;height:14px;margin-right:6px;border:1px solid var(--%NS%border-strong);border-radius:3px;background-color:var(--%NS%surface);vertical-align:-2px}.gp-c[_ngcontent-%COMP%]{aspect-ratio:1;background:var(--%NS%surface)}.gp-wall[_ngcontent-%COMP%]{background:#1f2937}.gp-weight[_ngcontent-%COMP%]{background-image:radial-gradient(circle,#b45309 0 32%,transparent 36%)}.gp-visited[_ngcontent-%COMP%]{background-color:#bfdbfe}.gp-path[_ngcontent-%COMP%]{background-color:#facc15}.gp-start[_ngcontent-%COMP%]{background:#15803d}.gp-end[_ngcontent-%COMP%]{background:#b91c1c}.gp-cursor[_ngcontent-%COMP%]{outline:2px solid var(--%NS%accent);outline-offset:-2px}.gp-legend[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;gap:6px 16px;margin:0;padding:0;list-style:none;font-size:.82rem;color:var(--%NS%text-soft)}.gp-legend[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{display:flex;align-items:center;gap:6px}.gp-legend[_ngcontent-%COMP%]   .gp-swatch[_ngcontent-%COMP%]{margin:0}.gp-erase[_ngcontent-%COMP%]{background:repeating-linear-gradient(45deg,var(--%NS%surface) 0 3px,var(--%NS%border-strong) 3px 5px)}html[data-bs-theme="dark"][_nghost-%COMP%]   .gp-wall[_ngcontent-%COMP%], html[data-bs-theme="dark"]   [_nghost-%COMP%]   .gp-wall[_ngcontent-%COMP%]{background:#e5e7eb}html[data-bs-theme="dark"][_nghost-%COMP%]   .gp-visited[_ngcontent-%COMP%], html[data-bs-theme="dark"]   [_nghost-%COMP%]   .gp-visited[_ngcontent-%COMP%]{background-color:#1e3a8a}`]})}}return i})();var De=[`linear`,`binary`];function Ne(i,a,e=[]){let t=0;for(let n=0;n<i.length;n++)if(e?.push({t:`check`,i:n}),t++,i[n]===a)return e?.push({t:`done`,index:n}),{index:n,steps:e??[],comparisons:t};return e?.push({t:`done`,index:-1}),{index:-1,steps:e??[],comparisons:t}}function ze(i,a,e=[]){let t=0,n=i.length-1,r=-1,o=0;for(;t<=n;){e?.push({t:`range`,lo:t,hi:n});let m=t+(n-t>>>1);e?.push({t:`check`,i:m}),o++,i[m]===a?(r=m,n=m-1):i[m]<a?t=m+1:n=m-1}return e?.push({t:`done`,index:r}),{index:r,steps:e??[],comparisons:o}}function Le(i,a,e){return i===`linear`?Ne(a,e):ze(a,e)}function Fe(i,a,e,t=4,n=2e4){let r=i===`linear`?Ne:ze,o=performance.now(),m=0;do r(a,e,null),m++;while(performance.now()-o<t&&m<n);return{ms:(performance.now()-o)/m,runs:m}}function at(i,a){if(i&1&&(Ci(0,`option`,5),uw(1),qc()),i&2){let e=a.$implicit,t=AD();Gp(`value`,e)(`selected`,e===t.algorithm()),Zv(),vh(t.i18n.t(t.info[e].name))}}function ot(i,a){if(i&1&&(Ci(0,`p`,9),uw(1),qc()),i&2){AD();let e=Iw(0);Zv(),vh(e.sortedNote)}}function rt(i,a){if(i&1&&(Ci(0,`li`)(1,`b`),uw(2),qc(),Ci(3,`small`),uw(4),qc()()),i&2){let e=a.$implicit,t=a.$index,n=AD();ew(n.cellClass(t)),Zv(2),vh(e),Zv(2),vh(t)}}function st(i,a){if(i&1&&(Ci(0,`li`),zp(1,`i`,19),uw(2),qc()),i&2){AD();let e=Iw(0);Zv(2),vh(e.legendRange)}}function lt(i,a){if(i&1&&(Ci(0,`p`,9),uw(1),qc()),i&2){AD();let e=Iw(0);Zv(),vh(e.runsNote(a.runs))}}var $e=(()=>{class i{constructor(){this.i18n=D(C),this.t=v(G),this.algorithms=De,this.info=B,this.formatMs=t,this.algorithm=Go(`linear`),this.size=Go(24),this.raw=Go([]),this.values=Fw(()=>this.algorithm()===`binary`?this.raw().slice().sort((e,t)=>e-t):this.raw()),this.target=Go(0),this.run=Go(null),this.timing=Go(null),this.frame=Go(this.emptyFrame(0)),this.player=new a(e=>this.apply(e),D(Ce$1)),this.result=Fw(()=>{let e=this.frame();return e.found===null?``:e.found>=0?this.t().found(e.found):this.t().notFound}),this.randomize()}randomize(){let e=Array.from({length:99},(t,n)=>n+1);for(let t=e.length-1;t>0;t--){let n=Math.floor(Math.random()*(t+1));[e[t],e[n]]=[e[n],e[t]]}this.raw.set(e.slice(0,this.size())),this.pickTarget(!0)}pickTarget(e){let t=this.raw();if(e)this.target.set(t[Math.floor(Math.random()*t.length)]);else{let n=Array.from({length:99},(r,o)=>o+1).filter(r=>!t.includes(r));this.target.set(n[Math.floor(Math.random()*n.length)]??100)}this.prepare()}setTarget(e){Number.isFinite(e)&&(this.target.set(Math.round(e)),this.prepare())}setAlgorithm(e){this.algorithm.set(e),this.prepare()}setSize(e){this.size.set(Math.min(60,Math.max(5,Math.round(e)||5))),this.randomize()}prepare(){let e=Le(this.algorithm(),this.values(),this.target());this.run.set(e),this.timing.set(Fe(this.algorithm(),this.values(),this.target())),this.frame.set(this.emptyFrame(this.values().length)),this.player.load(e.steps.length)}emptyFrame(e){return{lo:0,hi:e-1,check:-1,checked:new Uint8Array(e),found:null,comparisons:0}}apply(e){let t=this.run().steps[e],n=this.frame();switch(t.t){case`range`:this.frame.set(G$1(F({},n),{lo:t.lo,hi:t.hi,check:-1}));break;case`check`:{let r=n.checked.slice();r[t.i]=1,this.frame.set(G$1(F({},n),{check:t.i,checked:r,comparisons:n.comparisons+1}));break}case`done`:this.frame.set(G$1(F({},n),{check:-1,found:t.index}))}}cellClass(e){let t=this.frame();return t.found!==null&&t.found===e?`sr-cell sr-found`:t.check===e?`sr-cell sr-check`:this.algorithm()===`binary`&&t.found===null&&(e<t.lo||e>t.hi)?`sr-cell sr-out`:t.checked[e]?`sr-cell sr-seen`:`sr-cell`}static{this.ɵfac=function(t){return new(t||i)}}static{this.ɵcmp=yI({type:i,selectors:[[`app-search-panel`]],decls:50,vars:25,consts:[[1,`lab-layout`],[1,`lab-panel`],[1,`lab-row`],[1,`lab-field`],[3,`change`],[3,`value`,`selected`],[`type`,`range`,`min`,`5`,`max`,`60`,`step`,`1`,3,`change`,`value`],[`type`,`number`,`min`,`0`,`max`,`999`,`inputmode`,`numeric`,3,`change`,`numValue`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[1,`lab-note`],[3,`reset`,`player`],[1,`sr-cells`],[3,`class`],[1,`sr-legend`],[1,`sr-check`],[1,`sr-found`],[`role`,`status`,1,`lab-note`],[1,`lab-stats`],[3,`algorithm`],[1,`sr-range`]],template:function(t,n){if(t&1&&(Nh(0),Ci(1,`div`,0)(2,`section`,1)(3,`div`,2)(4,`label`,3),uw(5),Ci(6,`select`,4),Xp(`change`,function(o){return n.setAlgorithm(o.target.value)}),yD(7,at,2,3,`option`,5,mD),qc()(),Ci(9,`label`,3),uw(10),Ci(11,`input`,6),Xp(`change`,function(o){return n.setSize(+o.target.value)}),qc()(),Ci(12,`label`,3),uw(13),Ci(14,`input`,7),Xp(`change`,function(o){return n.setTarget(+o.target.value)}),qc()(),Ci(15,`button`,8),Xp(`click`,function(){return n.pickTarget(!0)}),uw(16),qc(),Ci(17,`button`,8),Xp(`click`,function(){return n.pickTarget(!1)}),uw(18),qc(),Ci(19,`button`,8),Xp(`click`,function(){return n.randomize()}),uw(20),qc()(),fD(21,ot,2,1,`p`,9),Ci(22,`app-step-controls`,10),Xp(`reset`,function(){return n.prepare()}),qc(),Ci(23,`ol`,11),yD(24,rt,5,4,`li`,12,gD),qc(),Ci(26,`ul`,13)(27,`li`),zp(28,`i`,14),uw(29),qc(),fD(30,st,3,1,`li`),Ci(31,`li`),zp(32,`i`,15),uw(33),qc()(),Ci(34,`p`,16),uw(35),qc()(),Ci(36,`aside`,1)(37,`dl`,17)(38,`div`)(39,`dt`),uw(40),qc(),Ci(41,`dd`),uw(42),qc()(),Ci(43,`div`)(44,`dt`),uw(45),qc(),Ci(46,`dd`),uw(47),qc()()(),fD(48,lt,2,1,`p`,9),zp(49,`app-algo-info`,18),qc()()),t&2){let r,o=Ew(n.t()),m=n.frame();Zv(5),Yc(` `,o.algorithm,` `),Zv(2),vD(n.algorithms),Zv(3),Eh(` `,o.size,`: `,n.size(),` `),Zv(),Gp(`value`,n.size()),Zv(2),Yc(` `,o.target,` `),Zv(),Gp(`numValue`,n.target()),Zv(2),vh(o.targetPresent),Zv(2),vh(o.targetAbsent),Zv(2),vh(o.randomize),Zv(),hD(n.algorithm()===`binary`?21:-1),Zv(),Gp(`player`,n.player),Zv(),qp(`aria-label`,o.arrayLabel(n.values().length)),Zv(),vD(n.values()),Zv(2),qp(`aria-label`,o.legend),Zv(3),vh(o.legendCompare),Zv(),hD(n.algorithm()===`binary`?30:-1),Zv(3),vh(o.legendFound),Zv(2),vh(n.result()),Zv(5),vh(o.comparisons),Zv(2),Eh(``,m.comparisons,` / `,n.run()?.comparisons),Zv(3),vh(o.algoTime),Zv(2),vh(n.timing()?n.formatMs(n.timing().ms):`—`),Zv(),hD((r=n.timing())?48:-1,r),Zv(),Gp(`algorithm`,n.algorithm())}},dependencies:[v$1,j,ee],styles:[`.sr-cells[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:6px;margin:0;padding:0;list-style:none}.sr-cell[_ngcontent-%COMP%]{display:grid;place-items:center;padding:6px 2px;border:2px solid var(--%NS%border-strong);border-radius:8px;background:var(--%NS%surface);font-family:var(--%NS%font-mono)}.sr-cell[_ngcontent-%COMP%]   b[_ngcontent-%COMP%]{font-size:1rem;color:var(--%NS%heading)}.sr-cell[_ngcontent-%COMP%]   small[_ngcontent-%COMP%]{font-size:.66rem;color:var(--%NS%text-soft)}.sr-seen[_ngcontent-%COMP%]{background:var(--%NS%surface-2)}.sr-out[_ngcontent-%COMP%]{border-style:dashed;background:transparent}.sr-out[_ngcontent-%COMP%]   b[_ngcontent-%COMP%]{color:var(--%NS%text-soft);text-decoration:line-through}.sr-check[_ngcontent-%COMP%]{border-color:#d97706;background:#fef3c7}.sr-check[_ngcontent-%COMP%]   b[_ngcontent-%COMP%], .sr-check[_ngcontent-%COMP%]   small[_ngcontent-%COMP%]{color:#1f2430}.sr-found[_ngcontent-%COMP%]{border-color:#15803d;background:#dcfce7}.sr-found[_ngcontent-%COMP%]   b[_ngcontent-%COMP%], .sr-found[_ngcontent-%COMP%]   small[_ngcontent-%COMP%]{color:#14532d}.sr-legend[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;gap:6px 16px;margin:0;padding:0;list-style:none;font-size:.82rem;color:var(--%NS%text-soft)}.sr-legend[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{display:flex;align-items:center;gap:6px}.sr-legend[_ngcontent-%COMP%]   i[_ngcontent-%COMP%]{width:12px;height:12px;border:2px solid var(--%NS%border-strong);border-radius:3px}.sr-legend[_ngcontent-%COMP%]   .sr-range[_ngcontent-%COMP%]{background:var(--%NS%surface)}`]})}}return i})();var Ge=[`bubble`,`selection`,`insertion`,`merge`,`quick`,`heap`];var le=class{constructor(a,e,t){this.a=a,this.steps=e,this.key=t,this.comparisons=0,this.moves=0}less(a,e){return this.comparisons++,this.steps?.push({t:`compare`,i:a,j:e}),this.key(this.a[a])<this.key(this.a[e])}lessValues(a,e,t,n){return this.comparisons++,this.steps?.push({t:`compare`,i:t,j:n}),this.key(a)<this.key(e)}swap(a,e){if(a===e)return;this.moves++,this.steps?.push({t:`swap`,i:a,j:e});let t=this.a[a];this.a[a]=this.a[e],this.a[e]=t}write(a,e){this.moves++,this.steps?.push({t:`write`,i:a,v:e}),this.a[a]=e}pivot(a){this.steps?.push({t:`pivot`,i:a})}sorted(a){this.steps?.push({t:`sorted`,i:a})}};function dt(i){let a=i.a.length;for(let e=a-1;e>0;e--){let t=!1;for(let n=0;n<e;n++)i.less(n+1,n)&&(i.swap(n,n+1),t=!0);if(i.sorted(e),!t){for(let n=e-1;n>=0;n--)i.sorted(n);return}}a&&i.sorted(0)}function pt(i){let a=i.a.length;for(let e=0;e<a-1;e++){let t=e;for(let n=e+1;n<a;n++)i.less(n,t)&&(t=n);i.swap(e,t),i.sorted(e)}a&&i.sorted(a-1)}function ct(i){let a=i.a.length;for(let e=1;e<a;e++)for(let t=e;t>0&&i.less(t,t-1);t--)i.swap(t,t-1);for(let e=0;e<a;e++)i.sorted(e)}function mt(i){let a=(e,t)=>{if(t-e<1)return;let n=e+t>>>1;a(e,n),a(n+1,t);let r=i.a.slice(e,t+1),o=e,m=n+1;for(let u=e;u<=t;u++)o>n?i.write(u,r[m++-e]):m>t?i.write(u,r[o++-e]):i.lessValues(r[m-e],r[o-e],m,o)?i.write(u,r[m++-e]):i.write(u,r[o++-e])};a(0,i.a.length-1);for(let e=0;e<i.a.length;e++)i.sorted(e)}function ht(i){let a=[[0,i.a.length-1]];for(;a.length;){let[e,t]=a.pop();if(e>t)continue;if(e===t){i.sorted(e);continue}i.swap(e+t>>>1,t),i.pivot(t);let n=e;for(let r=e;r<t;r++)i.less(r,t)&&i.swap(n++,r);i.swap(n,t),i.sorted(n),a.push([n+1,t],[e,n-1])}}function ut(i){let a=i.a.length,e=(t,n)=>{let r=t;for(;;){let o=2*r+1;if(o>=n)return;let m=o;if(o+1<n&&i.less(o,o+1)&&(m=o+1),!i.less(r,m))return;i.swap(r,m),r=m}};for(let t=(a>>>1)-1;t>=0;t--)e(t,a);for(let t=a-1;t>0;t--)i.swap(0,t),i.sorted(t),e(0,t);a&&i.sorted(0)}var Ve={bubble:dt,selection:pt,insertion:ct,merge:mt,quick:ht,heap:ut};function qe(i,a,e=t=>t){let t=[],n=new le(a.slice(),t,e);return Ve[i](n),{sorted:n.a,steps:t,comparisons:n.comparisons,moves:n.moves}}function Re(i,a,e=6,t=2e3){let n=performance.now(),r=0;do Ve[i](new le(a.slice(),null,o=>o)),r++;while(performance.now()-n<e&&r<t);return{ms:(performance.now()-n)/r,runs:r}}var Be=[`random`,`nearly`,`reversed`,`few`];function He(i,a,e){let t=()=>5+Math.floor(e()*96);switch(i){case`random`:return Array.from({length:a},t);case`reversed`:return Array.from({length:a},t).sort((n,r)=>r-n);case`few`:{let n=[20,45,70,95];return Array.from({length:a},()=>n[Math.floor(e()*n.length)])}case`nearly`:{let n=Array.from({length:a},t).sort((r,o)=>r-o);for(let r=0;r<Math.max(1,Math.floor(a/10));r++){let o=Math.floor(e()*a),m=Math.min(a-1,o+1+Math.floor(e()*3));[n[o],n[m]]=[n[m],n[o]]}return n}}}function gt(i,a){if(i&1&&(Ci(0,`option`,5),uw(1),qc()),i&2){let e=a.$implicit,t=AD();Gp(`value`,e)(`selected`,e===t.algorithm()),Zv(),vh(t.i18n.t(t.info[e].name))}}function ft(i,a){if(i&1&&(Ci(0,`option`,5),uw(1),qc()),i&2){let e=a.$implicit,t=AD(),n=Iw(0);Gp(`value`,e)(`selected`,e===t.dataset()),Zv(),vh(n.datasets[e])}}function vt(i,a){if(i&1&&zp(0,`span`),i&2){let e=a.$implicit,t=a.$index,n=AD();ew(n.barClass(t)),lh(`height`,e/n.max()*100,`%`)}}function bt(i,a){if(i&1&&(Ci(0,`p`,19),uw(1),qc()),i&2){AD();let e=Iw(0);Zv(),vh(e.runsNote(a.runs))}}var We=(()=>{class i{constructor(){this.i18n=D(C),this.t=v(G),this.algorithms=Ge,this.datasets=Be,this.info=B,this.formatMs=t,this.algorithm=Go(`bubble`),this.size=Go(30),this.dataset=Go(`random`),this.data=Go([]),this.run=Go(null),this.timing=Go(null),this.frame=Go(this.emptyFrame([])),this.status=Go(``),this.player=new a(e=>this.apply(e),D(Ce$1),()=>this.announce()),this.max=Fw(()=>Math.max(1,...this.frame().values)),this.stepText=Fw(()=>{let e=this.player.index(),t=this.run();if(!t||e===0)return``;let n=t.steps[e-1],r=this.frame().values,o=this.t();switch(n.t){case`compare`:return o.stepCompare(n.i,n.j,r[n.i],r[n.j]);case`swap`:return o.stepSwap(n.i,n.j);case`write`:return o.stepWrite(n.i,n.v);case`pivot`:return o.stepPivot(n.i,r[n.i]);case`sorted`:return o.stepSorted(n.i)}}),this.randomize()}randomize(){this.data.set(He(this.dataset(),this.size(),Math.random)),this.prepare()}setAlgorithm(e){this.algorithm.set(e),this.prepare()}setSize(e){this.size.set(Math.min(100,Math.max(5,Math.round(e)||5))),this.randomize()}setDataset(e){this.dataset.set(e),this.randomize()}prepare(){let e=qe(this.algorithm(),this.data());this.run.set(e),this.timing.set(Re(this.algorithm(),this.data())),this.frame.set(this.emptyFrame(this.data())),this.status.set(``),this.player.load(e.steps.length)}emptyFrame(e){return{values:e.slice(),sorted:new Uint8Array(e.length),compare:[],move:[],pivot:-1,comparisons:0,moves:0}}apply(e){let t=this.run().steps[e],n=this.frame(),r=G$1(F({},n),{compare:[],move:[]});switch(t.t){case`compare`:r.compare=[t.i,t.j],r.comparisons++;break;case`swap`:{let o=n.values.slice();[o[t.i],o[t.j]]=[o[t.j],o[t.i]],r.values=o,r.move=[t.i,t.j],r.moves++,n.pivot===t.i?r.pivot=t.j:n.pivot===t.j&&(r.pivot=t.i);break}case`write`:{let o=n.values.slice();o[t.i]=t.v,r.values=o,r.move=[t.i],r.moves++;break}case`pivot`:r.pivot=t.i;break;case`sorted`:{let o=n.sorted.slice();o[t.i]=1,r.sorted=o,n.pivot===t.i&&(r.pivot=-1);break}}this.frame.set(r)}announce(){let e=this.frame();this.frame.set(G$1(F({},e),{compare:[],move:[],pivot:-1})),this.status.set(this.t().sortDone(e.comparisons,e.moves))}barClass(e){let t=this.frame();return t.move.includes(e)?`sp-bar sp-move`:t.compare.includes(e)?`sp-bar sp-compare`:t.pivot===e?`sp-bar sp-pivot`:t.sorted[e]?`sp-bar sp-sorted`:`sp-bar`}static{this.ɵfac=function(t){return new(t||i)}}static{this.ɵcmp=yI({type:i,selectors:[[`app-sorting-panel`]],decls:59,vars:27,consts:[[1,`lab-layout`],[1,`lab-panel`],[1,`lab-row`],[1,`lab-field`],[3,`change`],[3,`value`,`selected`],[`type`,`range`,`min`,`5`,`max`,`100`,`step`,`1`,3,`change`,`value`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[3,`reset`,`player`],[`role`,`img`,1,`sp-bars`],[3,`class`,`height`],[1,`sp-legend`],[1,`sp-compare`],[1,`sp-move`],[1,`sp-pivot`],[1,`sp-sorted`],[1,`lab-note`,`sp-step`],[`role`,`status`,1,`lab-note`],[1,`lab-stats`],[1,`lab-note`],[3,`algorithm`]],template:function(t,n){if(t&1&&(Nh(0),Ci(1,`div`,0)(2,`section`,1)(3,`div`,2)(4,`label`,3),uw(5),Ci(6,`select`,4),Xp(`change`,function(o){return n.setAlgorithm(o.target.value)}),yD(7,gt,2,3,`option`,5,mD),qc()(),Ci(9,`label`,3),uw(10),Ci(11,`select`,4),Xp(`change`,function(o){return n.setDataset(o.target.value)}),yD(12,ft,2,3,`option`,5,mD),qc()(),Ci(14,`label`,3),uw(15),Ci(16,`input`,6),Xp(`change`,function(o){return n.setSize(+o.target.value)}),qc()(),Ci(17,`button`,7),Xp(`click`,function(){return n.randomize()}),uw(18),qc()(),Ci(19,`app-step-controls`,8),Xp(`reset`,function(){return n.prepare()}),qc(),Ci(20,`div`,9),yD(21,vt,1,4,`span`,10,gD),qc(),Ci(23,`ul`,11)(24,`li`),zp(25,`i`,12),uw(26),qc(),Ci(27,`li`),zp(28,`i`,13),uw(29),qc(),Ci(30,`li`),zp(31,`i`,14),uw(32),qc(),Ci(33,`li`),zp(34,`i`,15),uw(35),qc()(),Ci(36,`p`,16),uw(37),qc(),Ci(38,`p`,17),uw(39),qc()(),Ci(40,`aside`,1)(41,`dl`,18)(42,`div`)(43,`dt`),uw(44),qc(),Ci(45,`dd`),uw(46),qc()(),Ci(47,`div`)(48,`dt`),uw(49),qc(),Ci(50,`dd`),uw(51),qc()(),Ci(52,`div`)(53,`dt`),uw(54),qc(),Ci(55,`dd`),uw(56),qc()()(),fD(57,bt,2,1,`p`,19),zp(58,`app-algo-info`,20),qc()()),t&2){let r,o=Ew(n.t()),m=n.frame();Zv(5),Yc(` `,o.algorithm,` `),Zv(2),vD(n.algorithms),Zv(3),Yc(` `,o.dataset,` `),Zv(2),vD(n.datasets),Zv(3),Eh(` `,o.size,`: `,n.size(),` `),Zv(),Gp(`value`,n.size()),Zv(2),vh(o.randomize),Zv(),Gp(`player`,n.player),Zv(),qp(`aria-label`,o.barsLabel(n.i18n.t(n.info[n.algorithm()].name),m.values.length)),Zv(),vD(m.values),Zv(2),qp(`aria-label`,o.legend),Zv(3),vh(o.legendCompare),Zv(3),vh(o.legendMove),Zv(3),vh(o.legendPivot),Zv(3),vh(o.legendSorted),Zv(),qp(`aria-live`,n.player.playing()?`off`:`polite`),Zv(),vh(n.stepText()),Zv(2),vh(n.status()),Zv(5),vh(o.comparisons),Zv(2),Eh(``,m.comparisons,` / `,n.run()?.comparisons),Zv(3),vh(o.moves),Zv(2),Eh(``,m.moves,` / `,n.run()?.moves),Zv(3),vh(o.algoTime),Zv(2),vh(n.timing()?n.formatMs(n.timing().ms):`—`),Zv(),hD((r=n.timing())?57:-1,r),Zv(),Gp(`algorithm`,n.algorithm())}},dependencies:[j,ee],styles:[`.sp-bars[_ngcontent-%COMP%]{display:flex;align-items:flex-end;gap:2px;height:260px;padding:8px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius);background:var(--%NS%surface-2)}.sp-bar[_ngcontent-%COMP%]{flex:1 1 0;min-width:1px;border-radius:3px 3px 0 0;background:var(--%NS%text-soft)}.sp-compare[_ngcontent-%COMP%]{background:#d97706}.sp-move[_ngcontent-%COMP%]{background:#dc2626}.sp-pivot[_ngcontent-%COMP%]{background:#7c3aed}.sp-sorted[_ngcontent-%COMP%]{background:#15803d}.sp-legend[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;gap:6px 16px;margin:0;padding:0;list-style:none;font-size:.82rem;color:var(--%NS%text-soft)}.sp-legend[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{display:flex;align-items:center;gap:6px}.sp-legend[_ngcontent-%COMP%]   i[_ngcontent-%COMP%]{width:12px;height:12px;border-radius:3px}@media(max-width:560px){.sp-bars[_ngcontent-%COMP%]{height:180px;gap:1px;padding:4px}}.sp-step[_ngcontent-%COMP%]{min-height:1.4em;font-family:var(--%NS%font-mono)}`]})}}return i})();function xt(i,a){if(i&1){let e=CD();Ci(0,`button`,4),Xp(`click`,function(){let n=hu(e).$implicit,r=AD();return gu(r.select(n))}),uw(1),qc()}if(i&2){let e=a.$implicit,t=AD(),n=Iw(0);uh(`lab-on`,t.tab()===e),Gp(`id`,`al-tab-`+e),qp(`aria-selected`,t.tab()===e)(`aria-controls`,`al-panel`)(`tabindex`,t.tab()===e?0:-1),Zv(),Yc(` `,n.tabs[e],` `)}}function wt(i,a){i&1&&zp(0,`app-sorting-panel`)}function _t(i,a){i&1&&zp(0,`app-search-panel`)}function yt(i,a){i&1&&zp(0,`app-graph-panel`)}var U=[`sorting`,`search`,`graphs`];var Dn=(()=>{class i{constructor(){this.storage=D(h),this.t=v(G),this.guide=Se,this.snippets=ye,this.tabs=U,this.tab=Go(this.storage.read(`algorithms`,`tab`,d(U),`sorting`)),this.code=[{id:`sort-ops`,title:{pt:`Operações instrumentadas`,en:`Instrumented operations`}},{id:`bubble`,title:{pt:`Bubble Sort`,en:`Bubble Sort`}},{id:`merge`,title:{pt:`Merge Sort`,en:`Merge Sort`}},{id:`quick`,title:{pt:`Quick Sort`,en:`Quick Sort`}},{id:`sort-replay`,title:{pt:`Reprodução dos passos`,en:`Replaying the steps`}},{id:`linear-search`,title:{pt:`Busca linear`,en:`Linear search`}},{id:`binary-search`,title:{pt:`Busca binária`,en:`Binary search`}},{id:`bfs`,title:{pt:`BFS`,en:`BFS`}},{id:`dfs`,title:{pt:`DFS`,en:`DFS`}},{id:`dijkstra-astar`,title:{pt:`Dijkstra e A*`,en:`Dijkstra and A*`}},{id:`maze`,title:{pt:`Geração de labirinto`,en:`Maze generation`}},{id:`grid-edit`,title:{pt:`Edição da grade`,en:`Grid editing`}},{id:`step-player`,title:{pt:`Reprodutor de passos`,en:`Step player`}}]}select(e){this.tab.set(e),this.storage.write(`algorithms`,`tab`,e)}onTabKey(e){let t=U.indexOf(this.tab()),n={ArrowRight:t+1,ArrowLeft:t-1,Home:0,End:U.length-1}[e.key];if(n===void 0)return;e.preventDefault();let r=U[(n+U.length)%U.length];this.select(r),e.currentTarget.querySelector(`#al-tab-${r}`)?.focus()}static{this.ɵfac=function(t){return new(t||i)}}static{this.ɵcmp=yI({type:i,selectors:[[`app-algorithm-lab`]],decls:9,vars:7,consts:[[`lab`,`algorithms`,3,`guide`,`code`,`snippets`],[`role`,`tablist`,1,`lab-tabs`,3,`keydown`],[`type`,`button`,`role`,`tab`,1,`btn-x`,`btn-ghost-x`,3,`id`,`lab-on`],[`id`,`al-panel`,`role`,`tabpanel`],[`type`,`button`,`role`,`tab`,1,`btn-x`,`btn-ghost-x`,3,`click`,`id`]],template:function(t,n){if(t&1&&(Nh(0),Ci(1,`app-lab-page`,0)(2,`div`,1),Xp(`keydown`,function(o){return n.onTabKey(o)}),yD(3,xt,2,7,`button`,2,mD),qc(),Ci(5,`div`,3),fD(6,wt,1,0,`app-sorting-panel`)(7,_t,1,0,`app-search-panel`)(8,yt,1,0,`app-graph-panel`),qc()()),t&2){let r,o=Ew(n.t());Zv(),Gp(`guide`,n.guide)(`code`,n.code)(`snippets`,n.snippets),Zv(),qp(`aria-label`,o.tabsLabel),Zv(),vD(n.tabs),Zv(2),qp(`aria-labelledby`,`al-tab-`+n.tab()),Zv(),hD((r=n.tab())===`sorting`?6:r===`search`?7:r===`graphs`?8:-1)}},dependencies:[de,We,$e,je],encapsulation:2})}}return i})();export{Dn as AlgorithmLabComponent};