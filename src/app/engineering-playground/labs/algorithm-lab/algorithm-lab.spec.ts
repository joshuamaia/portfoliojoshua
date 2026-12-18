import { clearStoredPreferences } from '../../../testing/test-icons';
import { DestroyRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LAB_STORAGE_PREFIX } from '../../shared/lab-storage.service';
import { StepPlayer } from '../../shared/step-player';
import { seededRng } from '../system-design/quiz.engine';
import { AlgorithmLabComponent } from './algorithm-lab.component';
import { SNIPPETS } from './algorithm-lab.snippets';
import { ALGORITHM_INFO, ALGORITHM_TEXT } from './algorithm.content';
import { formatMs } from './format';
import { GraphPanelComponent } from './graph-panel.component';
import { MinQueue, bfs, dfs, pathTo } from './graph-core';
import { HEAVY, PATH_ALGORITHMS, emptyGrid, findPath, generateMaze, gridNeighbors, pathCost, randomWeights } from './grid';
import { binarySearch, linearSearch } from './search';
import { SortingPanelComponent } from './sorting-panel.component';
import { DATASETS, SORT_ALGORITHMS, SortStep, makeData, runSort, timeSort } from './sorting';

/** Reaplica os passos sobre a entrada: a animação precisa chegar exatamente ao resultado do algoritmo */
function replay(input: number[], steps: SortStep[]): number[] {
  const a = input.slice();
  for (const s of steps) {
    if (s.t === 'swap') [a[s.i], a[s.j]] = [a[s.j], a[s.i]];
    else if (s.t === 'write') a[s.i] = s.v;
  }
  return a;
}

describe('Algorithm Lab — ordenação', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  const rng = seededRng(2026);
  const cases: number[][] = [[], [7], [2, 1], [3, 3, 3], [5, 4, 3, 2, 1], [1, 2, 3, 4, 5], ...Array.from({ length: 25 }, (_, k) => makeData(DATASETS[k % 4], 1 + Math.floor(rng() * 80), rng))];

  for (const algo of SORT_ALGORITHMS) {
    it(`${algo}: ordena corretamente, e os passos reproduzem o resultado`, () => {
      for (const input of cases) {
        const run = runSort(algo, input);
        const expected = input.slice().sort((a, b) => a - b);
        expect(run.sorted).withContext(`${algo} ${input}`).toEqual(expected);
        expect(replay(input, run.steps)).withContext(`replay ${algo}`).toEqual(expected);
        // Toda posição termina marcada como "posição final" exatamente uma vez
        const sorted = run.steps.filter((s) => s.t === 'sorted').map((s) => (s as { i: number }).i);
        expect(sorted.slice().sort((a, b) => a - b)).withContext(`sorted ${algo}`).toEqual(input.map((_, i) => i));
        expect(run.comparisons).toBe(run.steps.filter((s) => s.t === 'compare').length);
        expect(run.moves).toBe(run.steps.filter((s) => s.t === 'swap' || s.t === 'write').length);
      }
    });
  }

  it('não altera o vetor de entrada', () => {
    const input = [3, 1, 2];
    runSort('quick', input);
    expect(input).toEqual([3, 1, 2]);
  });

  it('os algoritmos marcados como estáveis preservam a ordem de empates', () => {
    // valor = chave * 100 + ordem original; compara-se só a chave
    const input = [3, 1, 2, 3, 1, 2, 1, 3].map((k, i) => k * 100 + i);
    const key = (v: number) => Math.floor(v / 100);
    for (const algo of SORT_ALGORITHMS.filter((a) => ALGORITHM_INFO[a].stable)) {
      const out = runSort(algo, input, key).sorted;
      for (let i = 1; i < out.length; i++) {
        if (key(out[i]) === key(out[i - 1])) expect(out[i] % 100).withContext(algo).toBeGreaterThan(out[i - 1] % 100);
      }
    }
  });

  it('as contagens refletem a complexidade (melhor caso do Bubble, n(n−1)/2 do Selection)', () => {
    const sorted = Array.from({ length: 50 }, (_, i) => i);
    expect(runSort('bubble', sorted).comparisons).toBe(49);
    expect(runSort('insertion', sorted).comparisons).toBe(49);
    expect(runSort('selection', sorted).comparisons).toBe((50 * 49) / 2);
    const reversed = sorted.slice().reverse();
    expect(runSort('merge', reversed).comparisons).toBeLessThan(runSort('bubble', reversed).comparisons / 3);
  });

  it('gera os quatro tipos de dados no tamanho pedido e mede o tempo sem animação', () => {
    for (const d of DATASETS) {
      const data = makeData(d, 40, seededRng(1));
      expect(data.length).toBe(40);
      expect(data.every((v) => v >= 5 && v <= 100)).toBeTrue();
    }
    const reversed = makeData('reversed', 20, seededRng(2));
    expect(reversed).toEqual(reversed.slice().sort((a, b) => b - a));
    const t = timeSort('heap', makeData('random', 50, seededRng(3)), 2, 50);
    expect(t.runs).toBeGreaterThan(0);
    expect(t.ms).toBeGreaterThanOrEqual(0);
    expect(formatMs(0.0123)).toBe('12.3 µs');
    expect(formatMs(3.456)).toBe('3.46 ms');
  });
});

describe('Algorithm Lab — busca', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  it('busca linear encontra a primeira ocorrência ou devolve −1', () => {
    expect(linearSearch([4, 8, 8, 1], 8).index).toBe(1);
    expect(linearSearch([4, 8, 8, 1], 8).comparisons).toBe(2);
    expect(linearSearch([4, 8], 5).index).toBe(-1);
    expect(linearSearch([], 5).index).toBe(-1);
  });

  it('busca binária encontra a primeira ocorrência em O(log n) comparações', () => {
    const a = Array.from({ length: 1000 }, (_, i) => Math.floor(i / 3));
    for (const target of [0, 1, 150, 333]) {
      const r = binarySearch(a, target);
      expect(r.index).toBe(a.indexOf(target));
      expect(r.comparisons).toBeLessThanOrEqual(Math.ceil(Math.log2(a.length)) + 1);
    }
    expect(binarySearch(a, 5000).index).toBe(-1);
    expect(binarySearch([], 1).index).toBe(-1);
    const steps = binarySearch([1, 3, 5, 7, 9], 7).steps;
    expect(steps[0]).toEqual({ t: 'range', lo: 0, hi: 4 });
    expect(steps[steps.length - 1]).toEqual({ t: 'done', index: 3 });
  });
});

describe('Algorithm Lab — grafos', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  //   0 — 1 — 2
  //   |       |
  //   3 — 4   5
  const adj: Record<number, number[]> = { 0: [1, 3], 1: [0, 2], 2: [1, 5], 3: [0, 4], 4: [3], 5: [2] };
  const nb = (n: number) => adj[n];

  it('BFS visita por camadas e reconstrói o caminho mais curto', () => {
    const t = bfs(0, nb, 5);
    expect(t.order).toEqual([0, 1, 3, 2, 4, 5]);
    expect(pathTo(t.parent, 0, 5)).toEqual([0, 1, 2, 5]);
    expect(bfs(0, nb).order.length).toBe(6);
  });

  it('DFS segue em profundidade na ordem dos vizinhos', () => {
    expect(dfs(0, nb).order).toEqual([0, 1, 2, 5, 3, 4]);
    const t = dfs(0, nb, 4);
    expect(t.found).toBeTrue();
    expect(pathTo(t.parent, 0, 4)).toEqual([0, 3, 4]);
    expect(dfs(0, nb, 99).found).toBeFalse();
  });

  it('a fila de prioridade devolve sempre o menor', () => {
    const q = new MinQueue();
    [5, 1, 4, 2, 3].forEach((p, i) => q.push(i, p));
    const out: number[] = [];
    while (q.size) out.push(q.pop()!);
    expect(out).toEqual([1, 3, 4, 2, 0]);
    expect(q.pop()).toBeUndefined();
  });

  it('na grade, todos encontram caminho; Dijkstra e A* têm o mesmo custo mínimo e o A* visita menos', () => {
    const g = emptyGrid(15, 31);
    const rng = seededRng(5);
    for (let i = 0; i < g.walls.length; i++) if (rng() < 0.2) g.walls[i] = 1;
    const start = 7 * 31 + 3;
    const end = 7 * 31 + 27;
    g.walls[start] = g.walls[end] = 0;
    g.weights.set(randomWeights(g, rng, 0.3));
    const results = Object.fromEntries(PATH_ALGORITHMS.map((a) => [a, findPath(a, g, start, end)]));
    for (const a of PATH_ALGORITHMS) {
      const p = results[a].path;
      expect(p[0]).withContext(a).toBe(start);
      expect(p[p.length - 1]).withContext(a).toBe(end);
      for (let k = 1; k < p.length; k++) expect(gridNeighbors(g)(p[k - 1])).withContext(`${a} contíguo`).toContain(p[k]);
      expect(results[a].cost).toBe(pathCost(g, p));
    }
    expect(results['astar'].cost).toBe(results['dijkstra'].cost);
    expect(results['dijkstra'].cost!).toBeLessThanOrEqual(results['bfs'].cost!);
    expect(results['astar'].visited.length).toBeLessThan(results['dijkstra'].visited.length);
  });

  it('BFS minimiza passos e Dijkstra contorna células caras', () => {
    // Corredor reto com uma célula pesada no meio e um desvio livre
    const g = emptyGrid(3, 5);
    for (const i of [5, 6, 7, 8, 9]) g.walls[i] = 0;
    g.weights[7] = HEAVY;
    const bfsPath = findPath('bfs', g, 5, 9);
    const dij = findPath('dijkstra', g, 5, 9);
    expect(bfsPath.path.length - 1).toBe(4);
    expect(dij.cost).toBeLessThan(bfsPath.cost!);
  });

  it('sem caminho, todos informam custo nulo', () => {
    const g = emptyGrid(5, 5);
    for (let r = 0; r < 5; r++) g.walls[r * 5 + 2] = 1;
    for (const a of PATH_ALGORITHMS) {
      const r = findPath(a, g, 0, 4);
      expect(r.path).withContext(a).toEqual([]);
      expect(r.cost).toBeNull();
    }
  });

  it('o labirinto é perfeito: todas as salas alcançáveis e cantos ligados', () => {
    const rows = 15;
    const cols = 31;
    const walls = generateMaze(rows, cols, seededRng(8));
    const g = { ...emptyGrid(rows, cols), walls };
    const reach = new Set(bfs(0, gridNeighbors(g)).order);
    for (let r = 0; r < rows; r += 2) for (let c = 0; c < cols; c += 2) expect(reach.has(r * cols + c)).toBeTrue();
    expect(findPath('bfs', g, 0, rows * cols - 1).path.length).toBeGreaterThan(0);
    // Árvore: arestas = vértices − 1 (sem ciclos)
    const open = [...walls.keys()].filter((i) => !walls[i]);
    const edges = open.reduce((n, i) => n + gridNeighbors(g)(i).length, 0) / 2;
    expect(edges).toBe(open.length - 1);
  });
});

describe('Algorithm Lab — reprodutor de passos', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  const destroy = { onDestroy: () => () => {} } as unknown as DestroyRef;

  it('avança, conclui e avisa o fim', () => {
    const applied: number[] = [];
    let finished = 0;
    const p = new StepPlayer((i) => applied.push(i), destroy, () => finished++);
    p.load(3);
    p.stepOnce();
    expect(applied).toEqual([0]);
    expect(p.started()).toBeTrue();
    p.finish();
    expect(applied).toEqual([0, 1, 2]);
    expect(p.done()).toBeTrue();
    expect(finished).toBe(1);
    p.stepOnce();
    expect(applied.length).toBe(3);
    p.load(2);
    expect(p.index()).toBe(0);
    expect(p.done()).toBeFalse();
  });
});

describe('Algorithm Lab — componentes', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  const clear = () => Object.keys(localStorage).filter((k) => k.startsWith(LAB_STORAGE_PREFIX)).forEach((k) => localStorage.removeItem(k));
  beforeEach(() => {
    clear();
    TestBed.configureTestingModule({ imports: [AlgorithmLabComponent], providers: [provideRouter([])] });
  });
  afterEach(clear);

  it('todos os trechos de código exibidos existem no fonte', () => {
    const c = TestBed.createComponent(AlgorithmLabComponent).componentInstance;
    for (const ref of c.code) expect(SNIPPETS[ref.id]).withContext(ref.id).toBeDefined();
  });

  it('troca de aba com o teclado e lembra a aba escolhida', () => {
    const fixture = TestBed.createComponent(AlgorithmLabComponent);
    fixture.detectChanges();
    const list: HTMLElement = fixture.nativeElement.querySelector('[role="tablist"]');
    list.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.tab()).toBe('search');
    expect(fixture.nativeElement.querySelector('app-search-panel')).not.toBeNull();
    list.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-graph-panel')).not.toBeNull();
    expect(TestBed.createComponent(AlgorithmLabComponent).componentInstance.tab()).toBe('graphs');
  });

  it('painel de ordenação: concluir deixa as barras ordenadas e anuncia o resultado', () => {
    const fixture = TestBed.createComponent(SortingPanelComponent);
    fixture.detectChanges();
    const c = fixture.componentInstance;
    c.setAlgorithm('merge');
    c.player.finish();
    fixture.detectChanges();
    const values = c.frame().values;
    expect(values).toEqual(c.data().slice().sort((a, b) => a - b));
    expect(c.frame().comparisons).toBe(c.run()!.comparisons);
    expect(fixture.nativeElement.querySelectorAll('.sp-bars .sp-sorted').length).toBe(values.length);
    expect(fixture.nativeElement.textContent).toContain(ALGORITHM_TEXT['pt-BR'].sortDone(c.run()!.comparisons, c.run()!.moves));
    c.prepare();
    expect(c.frame().values).toEqual(c.data());
  });

  it('painel de grafos: desenhar parede pelo teclado recalcula o caminho', () => {
    const fixture = TestBed.createComponent(GraphPanelComponent);
    fixture.detectChanges();
    const c = fixture.componentInstance;
    const before = c.result()!.path.length;
    expect(before).toBeGreaterThan(0);
    const grid: HTMLElement = fixture.nativeElement.querySelector('.gp-grid');
    c.cursor.set(c.start() + 1);
    grid.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(c.grid().walls[c.start() + 1]).toBe(1);
    expect(c.result()!.path).not.toContain(c.start() + 1);
    grid.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(c.cursor()).toBe(c.start());
    expect(c.cursorText()).toContain(ALGORITHM_TEXT['pt-BR'].cellKinds.start);
    c.player.finish();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.gp-grid .gp-path').length).toBe(c.result()!.path.length - 2);
  });
});
