import { DsModel, Recorder, View, randInt, t } from './ds.model';

export const ARRAY_CAP = 12;
export const STACK_CAP = 10;
export const QUEUE_CAP = 10;
export const RING_CAP = 8;

const cellsView = (items: readonly number[], capacity: number, pointers: { name: string; at: number }[] = []): View => ({
  kind: 'cells',
  cells: Array.from({ length: capacity }, (_, i) => ({ value: i < items.length ? items[i] : null })),
  pointers,
  ring: false,
  capacity,
});

const full = (cap: number) => t(`Estrutura cheia (capacidade ${cap}).`, `Structure is full (capacity ${cap}).`);
const emptyMsg = t('Estrutura vazia.', 'Structure is empty.');
const need = t('Informe um valor.', 'Enter a value.');

// #region snippet:array
/** Vetor com capacidade fixa: inserir ou remover no meio desloca os elementos seguintes (O(n)) */
export const arrayModel: DsModel<number[]> = {
  scenario: () => [12, 7, 33, 21, 5, 48],
  random: (rng) => Array.from({ length: 4 + Math.floor(rng() * 6) }, () => randInt(rng)),
  empty: () => [],
  view: (a) => cellsView(a, ARRAY_CAP),
  size: (a) => a.length,
  ops: {
    insert(a, { value, position }) {
      const r = new Recorder<number[]>(arrayModel.view);
      if (value === undefined) return r.fail(a, need);
      if (a.length >= ARRAY_CAP) return r.fail(a, full(ARRAY_CAP));
      const at = Math.min(Math.max(position ?? a.length, 0), a.length);
      const work = [...a, 0];
      for (let i = a.length; i > at; i--) {
        work[i] = work[i - 1];
        r.add(work.slice(), { [i]: 'swap', [i - 1]: 'compare' }, t(`Desloca a[${i - 1}] para a[${i}]`, `Shift a[${i - 1}] to a[${i}]`));
      }
      work[at] = value;
      return r.done(work, t(`${value} inserido em a[${at}] (${a.length - at} deslocamentos)`, `${value} inserted at a[${at}] (${a.length - at} shifts)`), { [at]: 'new' });
    },
    remove(a, { position }) {
      const r = new Recorder<number[]>(arrayModel.view);
      if (!a.length) return r.fail(a, emptyMsg);
      const at = position ?? a.length - 1;
      if (at < 0 || at >= a.length) return r.fail(a, t(`Índice ${at} fora do intervalo 0..${a.length - 1}.`, `Index ${at} out of range 0..${a.length - 1}.`));
      r.add(a, { [at]: 'remove' }, t(`Remove a[${at}] = ${a[at]}`, `Remove a[${at}] = ${a[at]}`));
      const work = a.slice();
      for (let i = at; i < a.length - 1; i++) {
        work[i] = work[i + 1];
        r.add(work.slice(), { [i]: 'swap', [i + 1]: 'compare' }, t(`Desloca a[${i + 1}] para a[${i}]`, `Shift a[${i + 1}] to a[${i}]`));
      }
      work.pop();
      return r.done(work, t(`Removido; tamanho ${work.length}`, `Removed; size ${work.length}`));
    },
    search(a, { value }) {
      const r = new Recorder<number[]>(arrayModel.view);
      if (value === undefined) return r.fail(a, need);
      for (let i = 0; i < a.length; i++) {
        r.add(a, { [i]: 'compare' }, t(`a[${i}] = ${a[i]} é ${value}?`, `Is a[${i}] = ${a[i]} ${value}?`));
        if (a[i] === value) return r.done(a, t(`Encontrado em a[${i}] após ${i + 1} comparações`, `Found at a[${i}] after ${i + 1} comparisons`), { [i]: 'found' }, { output: [String(i)] });
      }
      return r.done(a, t(`${value} não está no vetor (${a.length} comparações)`, `${value} is not in the array (${a.length} comparisons)`), {}, { output: [] });
    },
    update(a, { position, newValue }) {
      const r = new Recorder<number[]>(arrayModel.view);
      if (position === undefined || newValue === undefined) return r.fail(a, need);
      if (position < 0 || position >= a.length) return r.fail(a, t(`Índice ${position} fora do intervalo.`, `Index ${position} out of range.`));
      const work = a.slice();
      work[position] = newValue;
      return r.done(work, t(`a[${position}] = ${newValue} (acesso direto, O(1))`, `a[${position}] = ${newValue} (direct access, O(1))`), { [position]: 'new' });
    },
    traverse(a) {
      const r = new Recorder<number[]>(arrayModel.view);
      a.forEach((v, i) => r.add(a, { [i]: 'visit' }, t(`Visita a[${i}] = ${v}`, `Visit a[${i}] = ${v}`)));
      return r.done(a, t(`Percurso: ${a.join(', ') || '—'}`, `Traversal: ${a.join(', ') || '—'}`), {}, { output: a.map(String) });
    },
  },
};
// #endregion

// #region snippet:stack
/** Pilha (LIFO): só o topo é acessível; push e pop em O(1) */
export const stackModel: DsModel<number[]> = {
  scenario: () => [4, 15, 8, 23],
  random: (rng) => Array.from({ length: 2 + Math.floor(rng() * 6) }, () => randInt(rng)),
  empty: () => [],
  view: (s) => cellsView(s, STACK_CAP, s.length ? [{ name: 'top', at: s.length - 1 }] : []),
  size: (s) => s.length,
  ops: {
    insert(s, { value }) {
      const r = new Recorder<number[]>(stackModel.view);
      if (value === undefined) return r.fail(s, need);
      if (s.length >= STACK_CAP) return r.fail(s, t(`Stack overflow: pilha cheia (${STACK_CAP}).`, `Stack overflow: stack is full (${STACK_CAP}).`));
      const next = [...s, value];
      return r.done(next, t(`push(${value}): novo topo`, `push(${value}): new top`), { [next.length - 1]: 'new' });
    },
    remove(s) {
      const r = new Recorder<number[]>(stackModel.view);
      if (!s.length) return r.fail(s, t('Stack underflow: pilha vazia.', 'Stack underflow: stack is empty.'));
      r.add(s, { [s.length - 1]: 'remove' }, t(`pop() devolve ${s[s.length - 1]}`, `pop() returns ${s[s.length - 1]}`));
      return r.done(s.slice(0, -1), t('Topo removido', 'Top removed'), {}, { output: [String(s[s.length - 1])] });
    },
    search(s, { value }) {
      const r = new Recorder<number[]>(stackModel.view);
      if (value === undefined) return r.fail(s, need);
      for (let i = s.length - 1; i >= 0; i--) {
        r.add(s, { [i]: 'compare' }, t(`Distância do topo ${s.length - 1 - i}: ${s[i]} é ${value}?`, `Distance from top ${s.length - 1 - i}: is ${s[i]} ${value}?`));
        if (s[i] === value) return r.done(s, t(`Encontrado a ${s.length - 1 - i} posições do topo`, `Found ${s.length - 1 - i} positions from the top`), { [i]: 'found' }, { output: [String(i)] });
      }
      return r.done(s, t(`${value} não está na pilha`, `${value} is not in the stack`), {}, { output: [] });
    },
    traverse(s) {
      const r = new Recorder<number[]>(stackModel.view);
      for (let i = s.length - 1; i >= 0; i--) r.add(s, { [i]: 'visit' }, t(`Visita ${s[i]}`, `Visit ${s[i]}`));
      const out = s.slice().reverse().map(String);
      return r.done(s, t(`Do topo à base: ${out.join(', ') || '—'}`, `Top to bottom: ${out.join(', ') || '—'}`), {}, { output: out });
    },
  },
};
// #endregion

// #region snippet:queue
/** Fila (FIFO): entra no fim, sai do início */
export const queueModel: DsModel<number[]> = {
  scenario: () => [9, 31, 17, 42, 6],
  random: (rng) => Array.from({ length: 2 + Math.floor(rng() * 6) }, () => randInt(rng)),
  empty: () => [],
  view: (q) => cellsView(q, QUEUE_CAP, q.length ? [{ name: 'front', at: 0 }, { name: 'rear', at: q.length - 1 }] : []),
  size: (q) => q.length,
  ops: {
    insert(q, { value }) {
      const r = new Recorder<number[]>(queueModel.view);
      if (value === undefined) return r.fail(q, need);
      if (q.length >= QUEUE_CAP) return r.fail(q, full(QUEUE_CAP));
      const next = [...q, value];
      return r.done(next, t(`enqueue(${value}) no fim da fila`, `enqueue(${value}) at the rear`), { [next.length - 1]: 'new' });
    },
    remove(q) {
      const r = new Recorder<number[]>(queueModel.view);
      if (!q.length) return r.fail(q, emptyMsg);
      r.add(q, { 0: 'remove' }, t(`dequeue() devolve ${q[0]}`, `dequeue() returns ${q[0]}`));
      return r.done(q.slice(1), t('O próximo da fila passa a ser o primeiro', 'The next element becomes the front'), {}, { output: [String(q[0])] });
    },
    search(q, { value }) {
      const r = new Recorder<number[]>(queueModel.view);
      if (value === undefined) return r.fail(q, need);
      for (let i = 0; i < q.length; i++) {
        r.add(q, { [i]: 'compare' }, t(`Posição ${i}: ${q[i]} é ${value}?`, `Position ${i}: is ${q[i]} ${value}?`));
        if (q[i] === value) return r.done(q, t(`Encontrado na posição ${i} da fila`, `Found at queue position ${i}`), { [i]: 'found' }, { output: [String(i)] });
      }
      return r.done(q, t(`${value} não está na fila`, `${value} is not in the queue`), {}, { output: [] });
    },
    traverse(q) {
      const r = new Recorder<number[]>(queueModel.view);
      q.forEach((v, i) => r.add(q, { [i]: 'visit' }, t(`Visita ${v}`, `Visit ${v}`)));
      return r.done(q, t(`Do início ao fim: ${q.join(', ') || '—'}`, `Front to rear: ${q.join(', ') || '—'}`), {}, { output: q.map(String) });
    },
  },
};
// #endregion

export interface Ring {
  slots: (number | null)[];
  head: number;
  size: number;
}

const ringView = (q: Ring): View => ({
  kind: 'cells',
  cells: q.slots.map((value) => ({ value })),
  pointers: [
    { name: 'head', at: q.head },
    { name: 'tail', at: (q.head + q.size) % RING_CAP },
  ],
  ring: true,
  capacity: RING_CAP,
});

// #region snippet:circular-queue
/** Fila circular: índices avançam com módulo; o espaço liberado no início é reaproveitado */
export const circularModel: DsModel<Ring> = {
  scenario: () => ({ slots: [null, null, null, 14, 27, 3, 50, null], head: 3, size: 4 }),
  random: (rng) => {
    const head = Math.floor(rng() * RING_CAP);
    const size = 1 + Math.floor(rng() * (RING_CAP - 1));
    const slots: (number | null)[] = Array(RING_CAP).fill(null);
    for (let k = 0; k < size; k++) slots[(head + k) % RING_CAP] = randInt(rng);
    return { slots, head, size };
  },
  empty: () => ({ slots: Array(RING_CAP).fill(null), head: 0, size: 0 }),
  view: ringView,
  size: (q) => q.size,
  ops: {
    insert(q, { value }) {
      const r = new Recorder<Ring>(ringView);
      if (value === undefined) return r.fail(q, need);
      if (q.size === RING_CAP) return r.fail(q, t(`Fila cheia: size == capacidade (${RING_CAP}).`, `Queue is full: size == capacity (${RING_CAP}).`));
      const tail = (q.head + q.size) % RING_CAP;
      const slots = q.slots.slice();
      slots[tail] = value;
      const wrap = q.head + q.size >= RING_CAP;
      return r.done(
        { ...q, slots, size: q.size + 1 },
        t(`tail = (head + size) % ${RING_CAP} = ${tail}${wrap ? ' (deu a volta)' : ''}`, `tail = (head + size) % ${RING_CAP} = ${tail}${wrap ? ' (wrapped around)' : ''}`),
        { [tail]: 'new' },
      );
    },
    remove(q) {
      const r = new Recorder<Ring>(ringView);
      if (!q.size) return r.fail(q, emptyMsg);
      const v = q.slots[q.head]!;
      r.add(q, { [q.head]: 'remove' }, t(`dequeue() devolve slots[${q.head}] = ${v}`, `dequeue() returns slots[${q.head}] = ${v}`));
      const slots = q.slots.slice();
      slots[q.head] = null;
      const head = (q.head + 1) % RING_CAP;
      return r.done({ slots, head, size: q.size - 1 }, t(`head = (${q.head} + 1) % ${RING_CAP} = ${head}`, `head = (${q.head} + 1) % ${RING_CAP} = ${head}`), {}, { output: [String(v)] });
    },
    search(q, { value }) {
      const r = new Recorder<Ring>(ringView);
      if (value === undefined) return r.fail(q, need);
      for (let k = 0; k < q.size; k++) {
        const i = (q.head + k) % RING_CAP;
        r.add(q, { [i]: 'compare' }, t(`slots[${i}] = ${q.slots[i]} é ${value}?`, `Is slots[${i}] = ${q.slots[i]} ${value}?`));
        if (q.slots[i] === value) return r.done(q, t(`Encontrado em slots[${i}]`, `Found at slots[${i}]`), { [i]: 'found' }, { output: [String(i)] });
      }
      return r.done(q, t(`${value} não está na fila`, `${value} is not in the queue`), {}, { output: [] });
    },
    traverse(q) {
      const r = new Recorder<Ring>(ringView);
      const out: string[] = [];
      for (let k = 0; k < q.size; k++) {
        const i = (q.head + k) % RING_CAP;
        out.push(String(q.slots[i]));
        r.add(q, { [i]: 'visit' }, t(`Visita slots[${i}] = ${q.slots[i]}`, `Visit slots[${i}] = ${q.slots[i]}`));
      }
      return r.done(q, t(`Do head ao tail: ${out.join(', ') || '—'}`, `Head to tail: ${out.join(', ') || '—'}`), {}, { output: out });
    },
  },
};
// #endregion
