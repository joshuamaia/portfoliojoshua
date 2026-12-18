import { DsModel, Recorder, TreeNodeView, View, distinct, t } from './ds.model';

export const HEAP_CAP = 15;
const need = t('Informe um valor.', 'Enter a value.');

/** Árvore completa desenhada a partir do vetor: filhos de i em 2i+1 e 2i+2 */
export function heapView(a: readonly number[]): View {
  const nodes: TreeNodeView[] = [];
  // posição x pelo percurso em ordem da árvore implícita
  let x = 0;
  const walk = (i: number, depth: number) => {
    if (i >= a.length) return;
    walk(2 * i + 1, depth + 1);
    nodes.push({ key: String(i), value: a[i], x: x++, y: depth, parent: i ? String((i - 1) >> 1) : null, leaf: 2 * i + 1 >= a.length, root: i === 0 });
    walk(2 * i + 2, depth + 1);
  };
  walk(0, 0);
  return { kind: 'tree', nodes, array: a.slice() };
}

export function isHeap(a: readonly number[], min: boolean): boolean {
  for (let i = 1; i < a.length; i++) {
    const p = (i - 1) >> 1;
    if (min ? a[p] > a[i] : a[p] < a[i]) return false;
  }
  return true;
}

// #region snippet:heap
/** Min-heap ou max-heap em vetor: inserir sobe o elemento (sift up), remover a raiz desce o último (sift down) */
function makeHeap(min: boolean): DsModel<number[]> {
  const before = (x: number, y: number) => (min ? x < y : x > y);
  const label = min ? 'min' : 'max';

  function siftUp(r: Recorder<number[]>, a: number[], i: number): void {
    while (i > 0) {
      const p = (i - 1) >> 1;
      r.add(a.slice(), { [i]: 'compare', [p]: 'compare' }, t(`Compara ${a[i]} com o pai ${a[p]}`, `Compare ${a[i]} with parent ${a[p]}`));
      if (!before(a[i], a[p])) return;
      [a[i], a[p]] = [a[p], a[i]];
      r.add(a.slice(), { [i]: 'swap', [p]: 'swap' }, t(`Troca: ${a[p]} sobe`, `Swap: ${a[p]} moves up`));
      i = p;
    }
  }

  function siftDown(r: Recorder<number[]>, a: number[], i: number): void {
    for (;;) {
      const l = 2 * i + 1;
      const rt = l + 1;
      let best = i;
      if (l < a.length && before(a[l], a[best])) best = l;
      if (rt < a.length && before(a[rt], a[best])) best = rt;
      if (l < a.length) r.add(a.slice(), { [i]: 'compare', [l]: 'compare', ...(rt < a.length ? { [rt]: 'compare' as const } : {}) }, t(`Compara ${a[i]} com os filhos`, `Compare ${a[i]} with its children`));
      if (best === i) return;
      [a[i], a[best]] = [a[best], a[i]];
      r.add(a.slice(), { [i]: 'swap', [best]: 'swap' }, t(`Troca: ${a[i]} sobe, ${a[best]} desce`, `Swap: ${a[i]} up, ${a[best]} down`));
      i = best;
    }
  }

  const build = (values: number[]) => {
    const a: number[] = [];
    const sink = new Recorder<number[]>(heapView);
    for (const v of values) {
      a.push(v);
      siftUp(sink, a, a.length - 1);
    }
    return a;
  };

  const model: DsModel<number[]> = {
    scenario: () => build([35, 12, 48, 7, 26, 60, 3, 19]),
    random: (rng) => build(distinct(rng, 5 + Math.floor(rng() * 6))),
    empty: () => [],
    view: heapView,
    size: (a) => a.length,
    ops: {
      insert(h, { value }) {
        const r = new Recorder<number[]>(heapView);
        if (value === undefined) return r.fail(h, need);
        if (h.length >= HEAP_CAP) return r.fail(h, t(`Limite do laboratório: ${HEAP_CAP} elementos.`, `Lab limit: ${HEAP_CAP} elements.`));
        const a = [...h, value];
        r.add(a.slice(), { [a.length - 1]: 'new' }, t(`${value} entra na última posição (${a.length - 1})`, `${value} goes to the last position (${a.length - 1})`));
        siftUp(r, a, a.length - 1);
        return r.done(a, t(`Propriedade de ${label}-heap restaurada em O(log n)`, `${label}-heap property restored in O(log n)`));
      },
      remove(h) {
        const r = new Recorder<number[]>(heapView);
        if (!h.length) return r.fail(h, t('Heap vazio.', 'Heap is empty.'));
        const top = h[0];
        const a = h.slice();
        r.add(a.slice(), { 0: 'remove' }, t(`Remove a raiz (${label}) = ${top}`, `Remove the root (${label}) = ${top}`));
        const last = a.pop()!;
        if (a.length) {
          a[0] = last;
          r.add(a.slice(), { 0: 'swap' }, t(`O último (${last}) vai para a raiz`, `The last element (${last}) moves to the root`));
          siftDown(r, a, 0);
        }
        return r.done(a, t(`extract-${label} devolveu ${top}`, `extract-${label} returned ${top}`), {}, { output: [String(top)] });
      },
      search(h, { value }) {
        const r = new Recorder<number[]>(heapView);
        if (value === undefined) return r.fail(h, need);
        for (let i = 0; i < h.length; i++) {
          r.add(h, { [i]: 'compare' }, t(`h[${i}] = ${h[i]} é ${value}? (heap não ordena irmãos: busca é O(n))`, `Is h[${i}] = ${h[i]} ${value}? (a heap does not order siblings: search is O(n))`));
          if (h[i] === value) return r.done(h, t(`Encontrado em h[${i}]`, `Found at h[${i}]`), { [i]: 'found' }, { output: [String(i)] });
        }
        return r.done(h, t(`${value} não está no heap`, `${value} is not in the heap`), {}, { output: [] });
      },
      update(h, { value, newValue }) {
        const r = new Recorder<number[]>(heapView);
        if (value === undefined || newValue === undefined) return r.fail(h, need);
        const i = h.indexOf(value);
        if (i < 0) return r.fail(h, t(`${value} não está no heap`, `${value} is not in the heap`));
        const a = h.slice();
        a[i] = newValue;
        r.add(a.slice(), { [i]: 'new' }, t(`h[${i}]: ${value} → ${newValue}`, `h[${i}]: ${value} → ${newValue}`));
        if (i > 0 && before(a[i], a[(i - 1) >> 1])) siftUp(r, a, i);
        else siftDown(r, a, i);
        return r.done(a, t('Heap reorganizado', 'Heap reordered'));
      },
      traverse(h) {
        const r = new Recorder<number[]>(heapView);
        h.forEach((v, i) => r.add(h, { [i]: 'visit' }, t(`Nível ${Math.floor(Math.log2(i + 1))}: ${v}`, `Level ${Math.floor(Math.log2(i + 1))}: ${v}`)));
        return r.done(h, t(`Por nível (ordem do vetor): ${h.join(', ') || '—'}`, `Level order (array order): ${h.join(', ') || '—'}`), {}, { output: h.map(String) });
      },
    },
  };
  return model;
}
// #endregion

export const minHeapModel = makeHeap(true);
export const maxHeapModel = makeHeap(false);
