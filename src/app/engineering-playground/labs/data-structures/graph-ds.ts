import { bfs, dfs } from '../algorithm-lab/graph-core';
import { DsModel, Recorder, View, t } from './ds.model';

export const GRAPH_CAP = 10;
export const LETTERS = 'ABCDEFGHIJ';

/** Grafo não direcionado em lista de adjacência; vértices identificados por 0..9 (A..J) */
export interface GraphState {
  vertices: number[];
  edges: [number, number][];
}

const label = (v: number) => LETTERS[v];
const ekey = (a: number, b: number) => `${label(Math.min(a, b))}-${label(Math.max(a, b))}`;
const norm = (a: number, b: number): [number, number] => [Math.min(a, b), Math.max(a, b)];
const need = t('Escolha os vértices.', 'Choose the vertices.');

/** Vizinhos em ordem alfabética: BFS e DFS ficam determinísticos */
export function adjacency(g: GraphState): (v: number) => number[] {
  return (v) =>
    g.edges
      .filter(([a, b]) => a === v || b === v)
      .map(([a, b]) => (a === v ? b : a))
      .sort((x, y) => x - y);
}

const view = (g: GraphState): View => {
  const n = g.vertices.length;
  return {
    kind: 'graph',
    vertices: g.vertices.map((id, i) => {
      const angle = (2 * Math.PI * i) / Math.max(n, 1) - Math.PI / 2;
      return { id, label: label(id), x: 50 + 38 * Math.cos(angle), y: 50 + 38 * Math.sin(angle) };
    }),
    edges: g.edges,
  };
};

const hasEdge = (g: GraphState, a: number, b: number) => g.edges.some(([x, y]) => x === Math.min(a, b) && y === Math.max(a, b));

// #region snippet:graph-ds
/** Grafo: inserir vértice (ligado a outro, opcionalmente), remover vértice e suas arestas, alternar aresta e percorrer com BFS/DFS */
export const graphModel: DsModel<GraphState> = {
  scenario: () => ({
    vertices: [0, 1, 2, 3, 4, 5, 6],
    edges: [norm(0, 1), norm(0, 2), norm(1, 3), norm(2, 3), norm(3, 4), norm(4, 5), norm(2, 6)],
  }),
  random: (rng) => {
    const n = 5 + Math.floor(rng() * 4);
    const vertices = Array.from({ length: n }, (_, i) => i);
    const edges: [number, number][] = [];
    // Árvore aleatória (conexo) + algumas arestas extras
    for (let v = 1; v < n; v++) edges.push(norm(v, Math.floor(rng() * v)));
    for (let k = 0; k < 2; k++) {
      const a = Math.floor(rng() * n);
      const b = Math.floor(rng() * n);
      if (a !== b && !edges.some(([x, y]) => x === Math.min(a, b) && y === Math.max(a, b))) edges.push(norm(a, b));
    }
    return { vertices, edges };
  },
  empty: () => ({ vertices: [], edges: [] }),
  view,
  size: (g) => g.vertices.length,
  ops: {
    insert(g, { value }) {
      const r = new Recorder<GraphState>(view);
      const id = [...Array(GRAPH_CAP).keys()].find((v) => !g.vertices.includes(v));
      if (id === undefined) return r.fail(g, t(`Limite do laboratório: ${GRAPH_CAP} vértices.`, `Lab limit: ${GRAPH_CAP} vertices.`));
      const vertices = [...g.vertices, id].sort((a, b) => a - b);
      const link = value !== undefined && g.vertices.includes(value);
      const edges = link ? [...g.edges, norm(id, value!)] : g.edges;
      const marks = { [label(id)]: 'new' as const, ...(link ? { [ekey(id, value!)]: 'new' as const } : {}) };
      return r.done({ vertices, edges }, link ? t(`Vértice ${label(id)} ligado a ${label(value!)}`, `Vertex ${label(id)} linked to ${label(value!)}`) : t(`Vértice ${label(id)} adicionado (isolado)`, `Vertex ${label(id)} added (isolated)`), marks);
    },
    remove(g, { value }) {
      const r = new Recorder<GraphState>(view);
      if (value === undefined || !g.vertices.includes(value)) return r.fail(g, need);
      const incident = g.edges.filter(([a, b]) => a === value || b === value);
      r.add(g, { [label(value)]: 'remove', ...Object.fromEntries(incident.map(([a, b]) => [ekey(a, b), 'remove' as const])) }, t(`Remove ${label(value)} e ${incident.length} aresta(s)`, `Remove ${label(value)} and ${incident.length} edge(s)`));
      return r.done({ vertices: g.vertices.filter((v) => v !== value), edges: g.edges.filter(([a, b]) => a !== value && b !== value) }, t(`${label(value)} removido`, `${label(value)} removed`));
    },
    search(g, { value }) {
      const r = new Recorder<GraphState>(view);
      if (value === undefined) return r.fail(g, need);
      for (const v of g.vertices) {
        r.add(g, { [label(v)]: 'compare' }, t(`${label(v)} é ${label(value)}?`, `Is ${label(v)} ${label(value)}?`));
        if (v === value) {
          const degree = adjacency(g)(v).length;
          return r.done(g, t(`${label(v)} existe, com grau ${degree}`, `${label(v)} exists, with degree ${degree}`), { [label(v)]: 'found' }, { output: [label(v)] });
        }
      }
      return r.done(g, t(`${label(value)} não existe`, `${label(value)} does not exist`), {}, { output: [] });
    },
    update(g, { value, newValue }) {
      const r = new Recorder<GraphState>(view);
      if (value === undefined || newValue === undefined || value === newValue || !g.vertices.includes(value) || !g.vertices.includes(newValue)) return r.fail(g, t('Escolha dois vértices diferentes.', 'Choose two different vertices.'));
      if (hasEdge(g, value, newValue)) {
        r.add(g, { [ekey(value, newValue)]: 'remove' }, t(`Remove a aresta ${ekey(value, newValue)}`, `Remove edge ${ekey(value, newValue)}`));
        return r.done({ ...g, edges: g.edges.filter(([a, b]) => !(a === Math.min(value, newValue) && b === Math.max(value, newValue))) }, t('Aresta removida', 'Edge removed'));
      }
      return r.done({ ...g, edges: [...g.edges, norm(value, newValue)] }, t(`Aresta ${ekey(value, newValue)} adicionada`, `Edge ${ekey(value, newValue)} added`), { [ekey(value, newValue)]: 'new' });
    },
    /** Reaproveita exatamente o BFS e o DFS do Algorithm Lab (graph-core) */
    traverse(g, { value, traversal = 'bfs' }) {
      const r = new Recorder<GraphState>(view);
      const start = value !== undefined && g.vertices.includes(value) ? value : g.vertices[0];
      if (start === undefined) return r.done(g, t('Grafo vazio', 'Empty graph'), {}, { output: [] });
      const result = (traversal === 'dfs' ? dfs : bfs)(start, adjacency(g));
      const marks: Record<string, 'visit'> = {};
      for (const v of result.order) {
        marks[label(v)] = 'visit';
        const p = result.parent.get(v);
        if (p !== undefined) marks[ekey(p, v)] = 'visit';
        r.add(g, { ...marks }, t(`Visita ${label(v)}${p !== undefined ? ` (vindo de ${label(p)})` : ''}`, `Visit ${label(v)}${p !== undefined ? ` (from ${label(p)})` : ''}`));
      }
      const out = result.order.map(label);
      const unreached = g.vertices.length - out.length;
      const name = traversal === 'dfs' ? 'DFS' : 'BFS';
      return r.done(g, t(`${name} a partir de ${label(start)}: ${out.join(' → ')}${unreached ? ` (${unreached} inalcançável(is))` : ''}`, `${name} from ${label(start)}: ${out.join(' → ')}${unreached ? ` (${unreached} unreachable)` : ''}`), marks, { output: out });
    },
  },
};
// #endregion
