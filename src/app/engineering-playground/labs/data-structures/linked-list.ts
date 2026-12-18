import { DsModel, Mark, Recorder, View, randInt, t } from './ds.model';

export const LIST_CAP = 10;

export interface ListState {
  nodes: { id: number; value: number }[];
  nextId: number;
}

const fromValues = (values: number[]): ListState => ({ nodes: values.map((value, id) => ({ id, value })), nextId: values.length });
const key = (id: number) => `n${id}`;
const need = t('Informe um valor.', 'Enter a value.');

// #region snippet:linked-list
/**
 * Lista ligada simples e dupla. Chegar a uma posição exige seguir ponteiros (O(n));
 * na dupla, posições da segunda metade são alcançadas a partir do tail, pelo ponteiro prev.
 */
function makeList(doubly: boolean): DsModel<ListState> {
  const view = (s: ListState): View => ({ kind: 'list', nodes: s.nodes, doubly });

  /** Caminha até a posição, registrando cada nó visitado */
  function walk(r: Recorder<ListState>, s: ListState, index: number): void {
    const fromTail = doubly && index >= s.nodes.length / 2;
    if (fromTail) {
      for (let i = s.nodes.length - 1; i >= index; i--) r.add(s, { [key(s.nodes[i].id)]: 'visit' }, t(`Segue prev até a posição ${i}`, `Follow prev to position ${i}`));
    } else {
      for (let i = 0; i <= Math.min(index, s.nodes.length - 1); i++) r.add(s, { [key(s.nodes[i].id)]: 'visit' }, t(`Segue next até a posição ${i}`, `Follow next to position ${i}`));
    }
  }

  const model: DsModel<ListState> = {
    scenario: () => fromValues(doubly ? [8, 19, 3, 27, 11] : [5, 22, 13, 40]),
    random: (rng) => fromValues(Array.from({ length: 2 + Math.floor(rng() * 6) }, () => randInt(rng))),
    empty: () => ({ nodes: [], nextId: 0 }),
    view,
    size: (s) => s.nodes.length,
    ops: {
      insert(s, { value, position }) {
        const r = new Recorder<ListState>(view);
        if (value === undefined) return r.fail(s, need);
        if (s.nodes.length >= LIST_CAP) return r.fail(s, t(`Limite do laboratório: ${LIST_CAP} nós.`, `Lab limit: ${LIST_CAP} nodes.`));
        const at = Math.min(Math.max(position ?? s.nodes.length, 0), s.nodes.length);
        // Inserir no head é O(1); no tail também (há ponteiro tail); no meio exige caminhar
        if (at > 0 && at < s.nodes.length) walk(r, s, at - 1);
        const node = { id: s.nextId, value };
        const nodes = [...s.nodes.slice(0, at), node, ...s.nodes.slice(at)];
        const where = at === 0 ? t('no head (O(1))', 'at the head (O(1))') : at === s.nodes.length ? t('no tail (O(1))', 'at the tail (O(1))') : t(`na posição ${at}`, `at position ${at}`);
        return r.done({ nodes, nextId: s.nextId + 1 }, t(`${value} inserido ${where.pt}; ponteiros religados`, `${value} inserted ${where.en}; pointers relinked`), { [key(node.id)]: 'new' });
      },
      remove(s, { value }) {
        const r = new Recorder<ListState>(view);
        if (value === undefined) return r.fail(s, need);
        for (let i = 0; i < s.nodes.length; i++) {
          const n = s.nodes[i];
          r.add(s, { [key(n.id)]: 'compare' }, t(`${n.value} é ${value}?`, `Is ${n.value} ${value}?`));
          if (n.value === value) {
            r.add(s, { [key(n.id)]: 'remove' }, t(`Religa ${i ? 'o anterior' : 'o head'} para pular o nó`, `Relink ${i ? 'the previous node' : 'the head'} to skip the node`));
            return r.done({ ...s, nodes: s.nodes.filter((x) => x.id !== n.id) }, t(`${value} removido`, `${value} removed`));
          }
        }
        return r.fail(s, t(`${value} não está na lista`, `${value} is not in the list`));
      },
      search(s, { value }) {
        const r = new Recorder<ListState>(view);
        if (value === undefined) return r.fail(s, need);
        for (let i = 0; i < s.nodes.length; i++) {
          const n = s.nodes[i];
          r.add(s, { [key(n.id)]: 'compare' }, t(`Nó ${i}: ${n.value} é ${value}?`, `Node ${i}: is ${n.value} ${value}?`));
          if (n.value === value) return r.done(s, t(`Encontrado no nó ${i}`, `Found at node ${i}`), { [key(n.id)]: 'found' }, { output: [String(i)] });
        }
        return r.done(s, t(`${value} não está na lista`, `${value} is not in the list`), {}, { output: [] });
      },
      update(s, { position, newValue }) {
        const r = new Recorder<ListState>(view);
        if (position === undefined || newValue === undefined) return r.fail(s, need);
        if (position < 0 || position >= s.nodes.length) return r.fail(s, t(`Posição ${position} inexistente.`, `Position ${position} does not exist.`));
        walk(r, s, position);
        const nodes = s.nodes.map((n, i) => (i === position ? { ...n, value: newValue } : n));
        const marks: Record<string, Mark> = { [key(nodes[position].id)]: 'new' };
        return r.done({ ...s, nodes }, t(`Nó ${position} agora vale ${newValue}`, `Node ${position} is now ${newValue}`), marks);
      },
      traverse(s) {
        const r = new Recorder<ListState>(view);
        s.nodes.forEach((n) => r.add(s, { [key(n.id)]: 'visit' }, t(`Visita ${n.value} e segue next`, `Visit ${n.value} and follow next`)));
        const out = s.nodes.map((n) => String(n.value));
        return r.done(s, t(`head → … → null: ${out.join(' → ') || '—'}`, `head → … → null: ${out.join(' → ') || '—'}`), {}, { output: out });
      },
    },
  };
  return model;
}
// #endregion

export const singlyModel = makeList(false);
export const doublyModel = makeList(true);
