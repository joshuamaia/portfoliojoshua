import { L } from '../../../i18n/i18n';
import { bstModel } from './bst';
import { DsModel, Op, StructureId, TraversalKind, t } from './ds.model';
import { graphModel } from './graph-ds';
import { hashModel } from './hash-table';
import { maxHeapModel, minHeapModel } from './heap';
import { doublyModel, singlyModel } from './linked-list';
import { arrayModel, circularModel, queueModel, stackModel } from './linear';

/** Campos do formulário de cada operação */
export type Field = 'value' | 'position' | 'newValue' | 'traversal' | 'vertex' | 'vertex2' | 'linkTo';

export interface OpSpec {
  label: L;
  fields: Field[];
}

export interface StructureSpec {
  model: DsModel<unknown>;
  ops: Partial<Record<Op, OpSpec>>;
  traversals?: TraversalKind[];
}

const as = <S>(m: DsModel<S>) => m as unknown as DsModel<unknown>;
const op = (pt: string, en: string, fields: Field[] = []): OpSpec => ({ label: t(pt, en), fields });

const common = { clear: op('Limpar', 'Clear'), random: op('Aleatório', 'Random') };
const traverse = op('Percorrer', 'Traverse');

export const REGISTRY: Record<StructureId, StructureSpec> = {
  array: {
    model: as(arrayModel),
    ops: {
      insert: op('Inserir', 'Insert', ['value', 'position']),
      remove: op('Remover', 'Remove', ['position']),
      search: op('Buscar', 'Search', ['value']),
      update: op('Atualizar', 'Update', ['position', 'newValue']),
      traverse,
      ...common,
    },
  },
  stack: {
    model: as(stackModel),
    ops: { insert: op('push', 'push', ['value']), remove: op('pop', 'pop'), search: op('Buscar', 'Search', ['value']), traverse, ...common },
  },
  queue: {
    model: as(queueModel),
    ops: { insert: op('enqueue', 'enqueue', ['value']), remove: op('dequeue', 'dequeue'), search: op('Buscar', 'Search', ['value']), traverse, ...common },
  },
  circular: {
    model: as(circularModel),
    ops: { insert: op('enqueue', 'enqueue', ['value']), remove: op('dequeue', 'dequeue'), search: op('Buscar', 'Search', ['value']), traverse, ...common },
  },
  singly: {
    model: as(singlyModel),
    ops: {
      insert: op('Inserir', 'Insert', ['value', 'position']),
      remove: op('Remover', 'Remove', ['value']),
      search: op('Buscar', 'Search', ['value']),
      update: op('Atualizar', 'Update', ['position', 'newValue']),
      traverse,
      ...common,
    },
  },
  doubly: {
    model: as(doublyModel),
    ops: {
      insert: op('Inserir', 'Insert', ['value', 'position']),
      remove: op('Remover', 'Remove', ['value']),
      search: op('Buscar', 'Search', ['value']),
      update: op('Atualizar', 'Update', ['position', 'newValue']),
      traverse,
      ...common,
    },
  },
  bst: {
    model: as(bstModel),
    ops: {
      insert: op('Inserir', 'Insert', ['value']),
      remove: op('Remover', 'Remove', ['value']),
      search: op('Buscar', 'Search', ['value']),
      update: op('Atualizar', 'Update', ['value', 'newValue']),
      traverse: op('Percorrer', 'Traverse', ['traversal']),
      ...common,
    },
    traversals: ['pre', 'in', 'post', 'level'],
  },
  minheap: {
    model: as(minHeapModel),
    ops: {
      insert: op('Inserir', 'Insert', ['value']),
      remove: op('Extrair mínimo', 'Extract min'),
      search: op('Buscar', 'Search', ['value']),
      update: op('Atualizar', 'Update', ['value', 'newValue']),
      traverse,
      ...common,
    },
  },
  maxheap: {
    model: as(maxHeapModel),
    ops: {
      insert: op('Inserir', 'Insert', ['value']),
      remove: op('Extrair máximo', 'Extract max'),
      search: op('Buscar', 'Search', ['value']),
      update: op('Atualizar', 'Update', ['value', 'newValue']),
      traverse,
      ...common,
    },
  },
  hash: {
    model: as(hashModel),
    ops: {
      insert: op('Inserir', 'Insert', ['value']),
      remove: op('Remover', 'Remove', ['value']),
      search: op('Buscar', 'Search', ['value']),
      update: op('Atualizar', 'Update', ['value', 'newValue']),
      traverse,
      ...common,
    },
  },
  graph: {
    model: as(graphModel),
    ops: {
      insert: op('Novo vértice', 'New vertex', ['linkTo']),
      remove: op('Remover vértice', 'Remove vertex', ['vertex']),
      search: op('Buscar vértice', 'Search vertex', ['vertex']),
      update: op('Alternar aresta', 'Toggle edge', ['vertex', 'vertex2']),
      traverse: op('Percorrer', 'Traverse', ['vertex', 'traversal']),
      ...common,
    },
    traversals: ['bfs', 'dfs'],
  },
};
