import { L } from '../../../i18n/i18n';

export const STRUCTURES = ['array', 'stack', 'queue', 'circular', 'singly', 'doubly', 'bst', 'minheap', 'maxheap', 'hash', 'graph'] as const;
export type StructureId = (typeof STRUCTURES)[number];

export const OPS = ['insert', 'remove', 'search', 'update', 'traverse', 'clear', 'random'] as const;
export type Op = (typeof OPS)[number];

export const TRAVERSALS = ['pre', 'in', 'post', 'level', 'bfs', 'dfs'] as const;
export type TraversalKind = (typeof TRAVERSALS)[number];

/** Destaques de um quadro, por chave do elemento visual */
export type Mark = 'visit' | 'compare' | 'found' | 'new' | 'remove' | 'swap';

export interface Cell {
  value: number | null;
}

export type View =
  | { kind: 'cells'; cells: Cell[]; pointers: { name: string; at: number }[]; ring: boolean; capacity: number }
  | { kind: 'list'; nodes: { id: number; value: number }[]; doubly: boolean }
  | { kind: 'tree'; nodes: TreeNodeView[]; array: number[] | null }
  | { kind: 'hash'; buckets: number[][]; size: number }
  | { kind: 'graph'; vertices: { id: number; label: string; x: number; y: number }[]; edges: [number, number][] };

export interface TreeNodeView {
  key: string;
  value: number;
  x: number;
  y: number;
  parent: string | null;
  leaf: boolean;
  root: boolean;
}

export interface Frame {
  view: View;
  marks: Record<string, Mark>;
  message: L;
}

export interface OpArgs {
  value?: number;
  position?: number;
  newValue?: number;
  traversal?: TraversalKind;
}

export interface OpResult<S> {
  state: S;
  frames: Frame[];
  /** Operação recusada (estrutura cheia, vazia, valor inexistente…) */
  error?: boolean;
  /** Sequência produzida por buscas e percursos */
  output?: string[];
}

/** Uma estrutura: estado inicial do cenário, operações reais e como desenhá-la */
export interface DsModel<S> {
  scenario(): S;
  random(rng: () => number): S;
  empty(): S;
  view(state: S): View;
  size(state: S): number;
  ops: Partial<Record<Exclude<Op, 'clear' | 'random'>, (state: S, args: OpArgs) => OpResult<S>>>;
}

export const t = (pt: string, en: string): L => ({ pt, en });

/** Acumula quadros a partir de visões do estado em cada passo */
export class Recorder<S> {
  readonly frames: Frame[] = [];
  constructor(private readonly viewOf: (s: S) => View) {}

  add(state: S, marks: Record<string, Mark>, message: L): void {
    this.frames.push({ view: this.viewOf(state), marks, message });
  }

  done(state: S, message: L, marks: Record<string, Mark> = {}, extra: Partial<OpResult<S>> = {}): OpResult<S> {
    this.add(state, marks, message);
    return { state, frames: this.frames, ...extra };
  }

  fail(state: S, message: L): OpResult<S> {
    this.add(state, {}, message);
    return { state, frames: this.frames, error: true };
  }
}

export const randInt = (rng: () => number, min = 1, max = 99) => min + Math.floor(rng() * (max - min + 1));

/** Valores distintos (BST, hash e heaps ficam mais legíveis sem repetição) */
export function distinct(rng: () => number, n: number, min = 1, max = 99): number[] {
  const set = new Set<number>();
  while (set.size < n) set.add(randInt(rng, min, max));
  return [...set];
}
