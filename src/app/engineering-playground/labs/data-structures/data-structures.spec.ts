import { clearStoredPreferences } from '../../../testing/test-icons';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LAB_STORAGE_PREFIX } from '../../shared/lab-storage.service';
import { bfs, dfs } from '../algorithm-lab/graph-core';
import { seededRng } from '../system-design/quiz.engine';
import { Bst, bstModel, count, fromValues, height, traversal } from './bst';
import { DS_TEXT, STRUCTURE_INFO } from './ds.content';
import { OPS, STRUCTURES } from './ds.model';
import { REGISTRY } from './ds.registry';
import { DataStructuresComponent } from './data-structures.component';
import { SNIPPETS } from './data-structures.snippets';
import { GraphState, adjacency, graphModel } from './graph-ds';
import { HASH_CAPS, HashState, hashModel, hashOf } from './hash-table';
import { isHeap, maxHeapModel, minHeapModel } from './heap';
import { ListState, doublyModel, singlyModel } from './linked-list';
import { ARRAY_CAP, RING_CAP, Ring, STACK_CAP, arrayModel, circularModel, queueModel, stackModel } from './linear';

const inOrderOk = (root: Bst) => {
  const v = traversal(root, 'in');
  return v.every((x, i) => i === 0 || v[i - 1] < x);
};

describe('Data Structure Lab — estruturas lineares', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  it('vetor: insere no meio deslocando, remove por índice, atualiza e respeita a capacidade', () => {
    let a = [1, 2, 3];
    const ins = arrayModel.ops.insert!(a, { value: 9, position: 1 });
    expect(ins.state).toEqual([1, 9, 2, 3]);
    expect(ins.frames.length).toBe(3); // 2 deslocamentos + resultado
    a = arrayModel.ops.remove!(ins.state, { position: 0 }).state;
    expect(a).toEqual([9, 2, 3]);
    expect(arrayModel.ops.update!(a, { position: 2, newValue: 7 }).state).toEqual([9, 2, 7]);
    expect(arrayModel.ops.remove!(a, { position: 9 }).error).toBeTrue();
    expect(arrayModel.ops.search!(a, { value: 3 }).output).toEqual(['2']);
    expect(arrayModel.ops.search!(a, { value: 50 }).output).toEqual([]);
    const fullArr = Array.from({ length: ARRAY_CAP }, (_, i) => i);
    expect(arrayModel.ops.insert!(fullArr, { value: 1 }).error).toBeTrue();
    expect(arrayModel.ops.insert!(a, {}).error).toBeTrue();
  });

  it('pilha: LIFO com overflow e underflow', () => {
    let s = stackModel.empty();
    for (const v of [1, 2, 3]) s = stackModel.ops.insert!(s, { value: v }).state;
    const pop = stackModel.ops.remove!(s, {});
    expect(pop.output).toEqual(['3']);
    expect(pop.state).toEqual([1, 2]);
    expect(stackModel.ops.remove!([], {}).error).toBeTrue();
    expect(stackModel.ops.insert!(Array(STACK_CAP).fill(1), { value: 2 }).error).toBeTrue();
    expect(stackModel.ops.traverse!([1, 2, 3], {}).output).toEqual(['3', '2', '1']);
  });

  it('fila: FIFO', () => {
    let q = queueModel.ops.insert!([5, 6], { value: 7 }).state;
    expect(q).toEqual([5, 6, 7]);
    const r = queueModel.ops.remove!(q, {});
    expect(r.output).toEqual(['5']);
    q = r.state;
    expect(q).toEqual([6, 7]);
    expect(queueModel.ops.remove!([], {}).error).toBeTrue();
  });

  it('fila circular: índices dão a volta e cheia/vazia são detectadas', () => {
    let q: Ring = circularModel.empty();
    for (let i = 0; i < RING_CAP; i++) q = circularModel.ops.insert!(q, { value: i + 10 }).state;
    expect(q.size).toBe(RING_CAP);
    expect(circularModel.ops.insert!(q, { value: 1 }).error).toBeTrue();
    for (let i = 0; i < 3; i++) q = circularModel.ops.remove!(q, {}).state;
    expect(q.head).toBe(3);
    q = circularModel.ops.insert!(q, { value: 99 }).state;
    expect(q.slots[0]).toBe(99); // tail deu a volta
    expect(circularModel.ops.traverse!(q, {}).output).toEqual(['13', '14', '15', '16', '17', '99']);
    let e: Ring = circularModel.empty();
    expect(circularModel.ops.remove!(e, {}).error).toBeTrue();
    e = circularModel.random(seededRng(1));
    expect(e.slots.filter((x) => x !== null).length).toBe(e.size);
  });
});

describe('Data Structure Lab — listas ligadas', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  const values = (s: ListState) => s.nodes.map((n) => n.value);

  it('insere em head, meio e tail; remove, busca e atualiza', () => {
    let s = singlyModel.scenario();
    s = singlyModel.ops.insert!(s, { value: 1, position: 0 }).state;
    s = singlyModel.ops.insert!(s, { value: 2, position: 2 }).state;
    s = singlyModel.ops.insert!(s, { value: 3 }).state;
    expect(values(s)).toEqual([1, 5, 2, 22, 13, 40, 3]);
    s = singlyModel.ops.remove!(s, { value: 22 }).state;
    expect(values(s)).toEqual([1, 5, 2, 13, 40, 3]);
    expect(singlyModel.ops.remove!(s, { value: 777 }).error).toBeTrue();
    expect(singlyModel.ops.search!(s, { value: 13 }).output).toEqual(['3']);
    s = singlyModel.ops.update!(s, { position: 1, newValue: 50 }).state;
    expect(values(s)[1]).toBe(50);
    expect(new Set(s.nodes.map((n) => n.id)).size).toBe(s.nodes.length);
  });

  it('a lista dupla alcança posições do fim pelo tail (menos passos)', () => {
    const s = doublyModel.scenario(); // 5 nós
    const fromTail = doublyModel.ops.update!(s, { position: 4, newValue: 1 }).frames.length;
    const singly = singlyModel.ops.update!({ ...s }, { position: 4, newValue: 1 }).frames.length;
    expect(fromTail).toBeLessThan(singly);
  });
});

describe('Data Structure Lab — árvore binária de busca', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  it('insere mantendo a ordem, rejeita duplicatas e percorre nas quatro ordens', () => {
    const root = bstModel.scenario();
    expect(traversal(root, 'in')).toEqual([20, 30, 35, 40, 50, 60, 70, 80]);
    expect(traversal(root, 'pre')).toEqual([50, 30, 20, 40, 35, 70, 60, 80]);
    expect(traversal(root, 'post')).toEqual([20, 35, 40, 30, 60, 80, 70, 50]);
    expect(traversal(root, 'level')).toEqual([50, 30, 70, 20, 40, 60, 80, 35]);
    expect(bstModel.ops.insert!(root, { value: 40 }).error).toBeTrue();
    const r = bstModel.ops.insert!(root, { value: 45 });
    expect(inOrderOk(r.state as Bst)).toBeTrue();
    expect(count(r.state as Bst)).toBe(9);
  });

  it('remove nos três casos (folha, um filho, dois filhos) preservando a ordem', () => {
    let root = bstModel.scenario();
    root = bstModel.ops.remove!(root, { value: 20 }).state; // folha
    root = bstModel.ops.remove!(root, { value: 40 }).state; // um filho (35)
    root = bstModel.ops.remove!(root, { value: 50 }).state; // dois filhos: sucessor 60 vira raiz
    expect(root!.value).toBe(60);
    expect(traversal(root, 'in')).toEqual([30, 35, 60, 70, 80]);
    expect(inOrderOk(root)).toBeTrue();
    expect(bstModel.ops.remove!(root, { value: 999 }).error).toBeTrue();
  });

  it('busca segue o caminho da raiz e atualiza removendo e reinserindo', () => {
    const root = bstModel.scenario();
    const s = bstModel.ops.search!(root, { value: 35 });
    expect(s.output).toEqual(['35']);
    expect(s.frames.length).toBe(5); // 50, 30, 40, 35 + resultado
    const u = bstModel.ops.update!(root, { value: 35, newValue: 65 });
    expect(traversal(u.state as Bst, 'in')).toEqual([20, 30, 40, 50, 60, 65, 70, 80]);
  });

  it('inserção ordenada degenera a árvore (altura = n)', () => {
    expect(height(fromValues([10, 20, 30, 40, 50]))).toBe(5);
    expect(height(fromValues([30, 20, 40, 10, 50]))).toBe(3);
  });
});

describe('Data Structure Lab — heaps', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  for (const [name, model, min] of [
    ['min', minHeapModel, true],
    ['max', maxHeapModel, false],
  ] as const) {
    it(`${name}-heap: mantém a propriedade e extrai em ordem`, () => {
      let h = model.empty();
      const rng = seededRng(min ? 4 : 5);
      const values = Array.from({ length: 12 }, () => 1 + Math.floor(rng() * 99));
      for (const v of values) {
        h = model.ops.insert!(h, { value: v }).state;
        expect(isHeap(h, min)).toBeTrue();
      }
      const out: number[] = [];
      while (h.length) {
        const r = model.ops.remove!(h, {});
        out.push(Number(r.output![0]));
        h = r.state;
        expect(isHeap(h, min)).toBeTrue();
      }
      expect(out).toEqual(values.slice().sort((a, b) => (min ? a - b : b - a)));
      expect(model.ops.remove!([], {}).error).toBeTrue();
    });
  }

  it('atualizar uma chave reorganiza o heap', () => {
    const h = minHeapModel.scenario();
    const r = minHeapModel.ops.update!(h, { value: h[h.length - 1], newValue: 0 });
    expect(r.state[0]).toBe(0);
    expect(isHeap(r.state, true)).toBeTrue();
    expect(r.frames.some((f) => Object.values(f.marks).includes('swap'))).toBeTrue();
  });
});

describe('Data Structure Lab — tabela hash', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  const keys = (s: HashState) => s.buckets.flat().sort((a, b) => a - b);

  it('cada chave fica no bucket h(k) = k mod capacidade, com colisões encadeadas', () => {
    let s = hashModel.empty();
    for (const k of [3, 10, 17]) s = hashModel.ops.insert!(s, { value: k }).state;
    expect(s.buckets[3]).toEqual([3, 10, 17]);
    expect(hashModel.ops.insert!(s, { value: 10 }).error).toBeTrue();
    expect(hashModel.ops.search!(s, { value: 17 }).output).toEqual(['3']);
    s = hashModel.ops.remove!(s, { value: 10 }).state;
    expect(s.buckets[3]).toEqual([3, 17]);
  });

  it('faz rehash para 17 buckets quando o fator de carga passa de 1', () => {
    let s = hashModel.empty();
    for (let k = 1; k <= 8; k++) s = hashModel.ops.insert!(s, { value: k * 5 }).state;
    expect(s.buckets.length).toBe(HASH_CAPS[1]);
    expect(keys(s)).toEqual([5, 10, 15, 20, 25, 30, 35, 40]);
    s.buckets.forEach((b, i) => b.forEach((k) => expect(hashOf(k, s.buckets.length)).toBe(i)));
  });

  it('atualizar move a chave para o bucket certo', () => {
    const s = hashModel.scenario();
    const r = hashModel.ops.update!(s, { value: 10, newValue: 12 });
    expect(keys(r.state)).toContain(12);
    expect(keys(r.state)).not.toContain(10);
    expect(r.state.buckets[hashOf(12, r.state.buckets.length)]).toContain(12);
  });
});

describe('Data Structure Lab — grafo', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  it('percorre com as mesmas funções BFS/DFS do Algorithm Lab', () => {
    const g = graphModel.scenario();
    const bfsOut = graphModel.ops.traverse!(g, { value: 0, traversal: 'bfs' }).output!;
    const dfsOut = graphModel.ops.traverse!(g, { value: 0, traversal: 'dfs' }).output!;
    expect(bfsOut).toEqual(bfs(0, adjacency(g)).order.map((v) => 'ABCDEFGHIJ'[v]));
    expect(dfsOut).toEqual(dfs(0, adjacency(g)).order.map((v) => 'ABCDEFGHIJ'[v]));
    expect(bfsOut).toEqual(['A', 'B', 'C', 'D', 'G', 'E', 'F']);
    expect(dfsOut).toEqual(['A', 'B', 'D', 'C', 'G', 'E', 'F']);
  });

  it('insere vértice ligado, alterna arestas e remove vértice com suas arestas', () => {
    let g: GraphState = graphModel.scenario();
    g = graphModel.ops.insert!(g, { value: 5 }).state;
    expect(g.vertices).toContain(7);
    expect(adjacency(g)(7)).toEqual([5]);
    g = graphModel.ops.update!(g, { value: 0, newValue: 4 }).state;
    expect(adjacency(g)(0)).toContain(4);
    g = graphModel.ops.update!(g, { value: 4, newValue: 0 }).state;
    expect(adjacency(g)(0)).not.toContain(4);
    g = graphModel.ops.remove!(g, { value: 3 }).state;
    expect(g.vertices).not.toContain(3);
    expect(g.edges.some(([a, b]) => a === 3 || b === 3)).toBeFalse();
    expect(graphModel.ops.update!(g, { value: 1, newValue: 1 }).error).toBeTrue();
  });

  it('grafos aleatórios são conexos', () => {
    for (let s = 1; s < 6; s++) {
      const g = graphModel.random(seededRng(s));
      expect(bfs(0, adjacency(g)).order.length).toBe(g.vertices.length);
    }
  });
});

describe('Data Structure Lab — registro, conteúdo e componente', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  const clear = () => Object.keys(localStorage).filter((k) => k.startsWith(LAB_STORAGE_PREFIX)).forEach((k) => localStorage.removeItem(k));
  beforeEach(() => {
    clear();
    TestBed.configureTestingModule({ imports: [DataStructuresComponent], providers: [provideRouter([])] });
  });
  afterEach(clear);

  it('todas as estruturas têm informações, trecho de código e operações implementadas', () => {
    for (const id of STRUCTURES) {
      const info = STRUCTURE_INFO[id];
      expect(SNIPPETS[info.snippet]).withContext(id).toBeDefined();
      expect(info.pros.length && info.cons.length && info.uses.length).toBeTruthy();
      for (const op of OPS) {
        if (op === 'clear' || op === 'random') continue;
        if (REGISTRY[id].ops[op]) expect(REGISTRY[id].model.ops[op]).withContext(`${id}.${op}`).toBeDefined();
      }
      // Cenário, aleatório e vazio produzem uma visualização
      const m = REGISTRY[id].model;
      expect(m.size(m.scenario())).toBeGreaterThan(0);
      expect(m.size(m.empty())).toBe(0);
      expect(m.view(m.random(seededRng(3)))).toBeDefined();
    }
    for (const lang of ['pt-BR', 'en'] as const) expect(DS_TEXT[lang].execute).toBeTruthy();
  });

  it('todos os trechos de código exibidos existem no fonte', () => {
    const c = TestBed.createComponent(DataStructuresComponent).componentInstance;
    for (const ref of c.code) expect(SNIPPETS[ref.id]).withContext(ref.id).toBeDefined();
  });

  it('executa uma operação pelo formulário e mostra o resultado ao concluir', () => {
    const fixture = TestBed.createComponent(DataStructuresComponent);
    fixture.detectChanges();
    const c = fixture.componentInstance;
    expect(c.structure()).toBe('bst');
    c.op.set('search');
    c.value.set(35);
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.ds-form button[type="submit"]') as HTMLButtonElement).click();
    c.player.finish();
    fixture.detectChanges();
    expect(c.output()).toEqual(['35']);
    expect(fixture.nativeElement.querySelector('.ds-msg').textContent).toContain('4');
    expect(fixture.nativeElement.querySelectorAll('app-tree-view g').length).toBe(8);
  });

  it('troca de estrutura, lembra a escolha e ajusta os campos', () => {
    const fixture = TestBed.createComponent(DataStructuresComponent);
    fixture.detectChanges();
    const c = fixture.componentInstance;
    c.selectStructure('graph');
    c.op.set('traverse');
    fixture.detectChanges();
    expect(c.fields()).toEqual(['vertex', 'traversal']);
    expect(c.traversal()).toBe('bfs');
    expect(fixture.nativeElement.querySelector('app-graph-view')).not.toBeNull();
    c.selectStructure('stack');
    expect(c.runnable()).not.toContain('update');
    expect(TestBed.createComponent(DataStructuresComponent).componentInstance.structure()).toBe('stack');
    c.clear();
    fixture.detectChanges();
    expect(c.size()).toBe(0);
    c.op.set('remove');
    c.execute();
    c.player.finish();
    expect(c.error()).toBeTrue();
  });
});
