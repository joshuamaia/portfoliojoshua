import { DsModel, Mark, OpResult, Recorder, TraversalKind, TreeNodeView, View, distinct, t } from './ds.model';

export const BST_CAP = 15;

export interface BstNode {
  value: number;
  left: BstNode | null;
  right: BstNode | null;
}

export type Bst = BstNode | null;

const k = (v: number) => `n${v}`;
const need = t('Informe um valor.', 'Enter a value.');

function insertPure(root: Bst, value: number): Bst {
  if (!root) return { value, left: null, right: null };
  if (value < root.value) return { ...root, left: insertPure(root.left, value) };
  if (value > root.value) return { ...root, right: insertPure(root.right, value) };
  return root;
}

export function fromValues(values: number[]): Bst {
  return values.reduce<Bst>(insertPure, null);
}

export function count(root: Bst): number {
  return root ? 1 + count(root.left) + count(root.right) : 0;
}

export function height(root: Bst): number {
  return root ? 1 + Math.max(height(root.left), height(root.right)) : 0;
}

/** Layout: x = posição em ordem, y = profundidade (sem sobreposição) */
export function treeView(root: Bst): View {
  const nodes: TreeNodeView[] = [];
  let x = 0;
  const walk = (n: Bst, depth: number, parent: string | null) => {
    if (!n) return;
    walk(n.left, depth + 1, k(n.value));
    nodes.push({ key: k(n.value), value: n.value, x: x++, y: depth, parent, leaf: !n.left && !n.right, root: parent === null });
    walk(n.right, depth + 1, k(n.value));
  };
  walk(root, 0, null);
  return { kind: 'tree', nodes, array: null };
}

// #region snippet:bst-traversals
export function traversal(root: Bst, kind: TraversalKind): number[] {
  const out: number[] = [];
  const pre = (n: Bst): void => {
    if (!n) return;
    out.push(n.value);
    pre(n.left);
    pre(n.right);
  };
  const inorder = (n: Bst): void => {
    if (!n) return;
    inorder(n.left);
    out.push(n.value);
    inorder(n.right);
  };
  const post = (n: Bst): void => {
    if (!n) return;
    post(n.left);
    post(n.right);
    out.push(n.value);
  };
  if (kind === 'pre') pre(root);
  else if (kind === 'post') post(root);
  else if (kind === 'level') {
    const queue: BstNode[] = root ? [root] : [];
    for (let i = 0; i < queue.length; i++) {
      out.push(queue[i].value);
      if (queue[i].left) queue.push(queue[i].left!);
      if (queue[i].right) queue.push(queue[i].right!);
    }
  } else inorder(root);
  return out;
}
// #endregion

const NAMES: Record<string, { pt: string; en: string }> = {
  pre: { pt: 'Pré-ordem (raiz, esquerda, direita)', en: 'Pre-order (root, left, right)' },
  in: { pt: 'Em ordem (esquerda, raiz, direita): sai ordenado', en: 'In-order (left, root, right): comes out sorted' },
  post: { pt: 'Pós-ordem (esquerda, direita, raiz)', en: 'Post-order (left, right, root)' },
  level: { pt: 'Por nível (BFS)', en: 'Level order (BFS)' },
};

// #region snippet:bst-remove
/** Remoção com os três casos: folha, um filho, dois filhos (sucessor em ordem) */
function removePure(root: Bst, value: number): Bst {
  if (!root) return null;
  if (value < root.value) return { ...root, left: removePure(root.left, value) };
  if (value > root.value) return { ...root, right: removePure(root.right, value) };
  if (!root.left) return root.right;
  if (!root.right) return root.left;
  let succ = root.right;
  while (succ.left) succ = succ.left;
  return { value: succ.value, left: root.left, right: removePure(root.right, succ.value) };
}
// #endregion

/** Caminho de comparações da raiz até o valor (ou até onde ele deveria estar) */
function searchPath(r: Recorder<Bst>, root: Bst, value: number): BstNode | null {
  let n = root;
  while (n) {
    const dir = value < n.value ? t('esquerda', 'left') : t('direita', 'right');
    r.add(root, { [k(n.value)]: 'compare' }, value === n.value ? t(`${value} = ${n.value}`, `${value} = ${n.value}`) : t(`${value} ${value < n.value ? '<' : '>'} ${n.value}: vai para a ${dir.pt}`, `${value} ${value < n.value ? '<' : '>'} ${n.value}: go ${dir.en}`));
    if (value === n.value) return n;
    n = value < n.value ? n.left : n.right;
  }
  return null;
}

function doRemove(root: Bst, value: number): OpResult<Bst> {
  const r = new Recorder<Bst>(treeView);
  const node = searchPath(r, root, value);
  if (!node) return r.fail(root, t(`${value} não está na árvore`, `${value} is not in the tree`));
  let msg = t('Caso 1: folha, basta remover', 'Case 1: leaf, just remove it');
  const marks: Record<string, Mark> = { [k(value)]: 'remove' };
  if (node.left && node.right) {
    let succ = node.right;
    r.add(root, { [k(value)]: 'remove', [k(succ.value)]: 'visit' }, t('Caso 3: dois filhos; procura o sucessor (menor da subárvore direita)', 'Case 3: two children; look for the successor (smallest in the right subtree)'));
    while (succ.left) {
      succ = succ.left;
      r.add(root, { [k(value)]: 'remove', [k(succ.value)]: 'visit' }, t(`Desce à esquerda: ${succ.value}`, `Go left: ${succ.value}`));
    }
    marks[k(succ.value)] = 'swap';
    msg = t(`Copia o sucessor ${succ.value} para o lugar de ${value} e remove o sucessor`, `Copy successor ${succ.value} into ${value}'s place and remove the successor`);
  } else if (node.left || node.right) msg = t('Caso 2: um filho, que sobe para o lugar do nó', 'Case 2: one child, which moves up into its place');
  r.add(root, marks, msg);
  return r.done(removePure(root, value), t(`${value} removido`, `${value} removed`));
}

export const bstModel: DsModel<Bst> = {
  scenario: () => fromValues([50, 30, 70, 20, 40, 60, 80, 35]),
  random: (rng) => fromValues(distinct(rng, 6 + Math.floor(rng() * 5))),
  empty: () => null,
  view: treeView,
  size: count,
  ops: {
    insert(root, { value }) {
      const r = new Recorder<Bst>(treeView);
      if (value === undefined) return r.fail(root, need);
      if (count(root) >= BST_CAP) return r.fail(root, t(`Limite do laboratório: ${BST_CAP} nós.`, `Lab limit: ${BST_CAP} nodes.`));
      if (searchPath(r, root, value)) return r.fail(root, t(`${value} já existe (a BST não guarda duplicatas)`, `${value} already exists (the BST keeps no duplicates)`));
      const next = insertPure(root, value);
      return r.done(next, t(`${value} inserido como folha; altura ${height(next)}`, `${value} inserted as a leaf; height ${height(next)}`), { [k(value)]: 'new' });
    },
    remove: (root, { value }) => (value === undefined ? new Recorder<Bst>(treeView).fail(root, need) : doRemove(root, value)),
    search(root, { value }) {
      const r = new Recorder<Bst>(treeView);
      if (value === undefined) return r.fail(root, need);
      const steps = r.frames.length;
      const node = searchPath(r, root, value);
      const comparisons = r.frames.length - steps;
      return node
        ? r.done(root, t(`Encontrado em ${comparisons} comparações (altura ${height(root)})`, `Found in ${comparisons} comparisons (height ${height(root)})`), { [k(value)]: 'found' }, { output: [String(value)] })
        : r.done(root, t(`${value} não está na árvore (${comparisons} comparações)`, `${value} is not in the tree (${comparisons} comparisons)`), {}, { output: [] });
    },
    update(root, { value, newValue }) {
      if (value === undefined || newValue === undefined) return new Recorder<Bst>(treeView).fail(root, need);
      // Trocar a chave pode violar a ordem: remove e insere de novo
      const removed = doRemove(root, value);
      if (removed.error) return removed;
      const inserted = bstModel.ops.insert!(removed.state, { value: newValue });
      return { state: inserted.error ? root : inserted.state, frames: [...removed.frames, ...inserted.frames], error: inserted.error };
    },
    traverse(root, { traversal: kind = 'in' }) {
      const r = new Recorder<Bst>(treeView);
      const order = traversal(root, kind);
      order.forEach((v, i) => r.add(root, { [k(v)]: 'visit' }, t(`${i + 1}º: ${v}`, `#${i + 1}: ${v}`)));
      const name = NAMES[kind] ?? NAMES['in'];
      return r.done(root, t(`${name.pt}: ${order.join(', ') || '—'}`, `${name.en}: ${order.join(', ') || '—'}`), {}, { output: order.map(String) });
    },
  },
};
