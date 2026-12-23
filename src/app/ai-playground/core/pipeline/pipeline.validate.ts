import { componentDef } from './components';
import { DataType, PipelineGraph } from './pipeline.model';

export const PIPELINE_LIMITS = { nodes: 24, edges: 48, importBytes: 64_000, runMs: 60_000, maxRetries: 3 } as const;

export type IssueCode =
  | 'too-many-nodes'
  | 'too-many-edges'
  | 'unknown-type'
  | 'no-source'
  | 'no-output'
  | 'cycle'
  | 'self-loop'
  | 'duplicate-edge'
  | 'dangling-edge'
  | 'type-mismatch'
  | 'missing-input'
  | 'invalid-condition'
  | 'unreachable';

export interface Issue {
  code: IssueCode;
  nodeId?: string;
  edgeId?: string;
  /** Tipos envolvidos (para a mensagem) */
  types?: DataType[];
  severity: 'error' | 'warning';
}

// #region snippet:toposort
/** Ordenação topológica (Kahn); devolve null se houver ciclo */
export function topologicalOrder(graph: PipelineGraph): string[] | null {
  const indeg = new Map(graph.nodes.map((n) => [n.id, 0]));
  for (const e of graph.edges) if (indeg.has(e.to) && indeg.has(e.from)) indeg.set(e.to, (indeg.get(e.to) ?? 0) + 1);
  const queue = graph.nodes.filter((n) => indeg.get(n.id) === 0).map((n) => n.id);
  const order: string[] = [];
  while (queue.length) {
    const id = queue.shift()!;
    order.push(id);
    for (const e of graph.edges.filter((x) => x.from === id)) {
      const d = (indeg.get(e.to) ?? 0) - 1;
      indeg.set(e.to, d);
      if (d === 0) queue.push(e.to);
    }
  }
  return order.length === graph.nodes.length ? order : null;
}
// #endregion

/** Tipos disponíveis na saída de cada nó: o que os ancestrais produziram mais o que ele produz */
export function availableTypes(graph: PipelineGraph, order: readonly string[]): Map<string, Set<DataType>> {
  const out = new Map<string, Set<DataType>>();
  for (const id of order) {
    const node = graph.nodes.find((n) => n.id === id)!;
    const set = new Set<DataType>();
    for (const e of graph.edges.filter((x) => x.to === id)) for (const t of out.get(e.from) ?? []) set.add(t);
    for (const t of componentDef(node.type)?.outputs ?? []) set.add(t);
    out.set(id, set);
  }
  return out;
}

// #region snippet:validate
/** Valida limites, tipos de componente, ciclos, compatibilidade de tipos nas arestas, entradas exigidas e condições */
export function validatePipeline(graph: PipelineGraph): Issue[] {
  const issues: Issue[] = [];
  if (graph.nodes.length > PIPELINE_LIMITS.nodes) issues.push({ code: 'too-many-nodes', severity: 'error' });
  if (graph.edges.length > PIPELINE_LIMITS.edges) issues.push({ code: 'too-many-edges', severity: 'error' });
  const ids = new Set(graph.nodes.map((n) => n.id));
  for (const n of graph.nodes) if (!componentDef(n.type)) issues.push({ code: 'unknown-type', nodeId: n.id, severity: 'error' });
  const seen = new Set<string>();
  for (const e of graph.edges) {
    if (!ids.has(e.from) || !ids.has(e.to)) issues.push({ code: 'dangling-edge', edgeId: e.id, severity: 'error' });
    if (e.from === e.to) issues.push({ code: 'self-loop', edgeId: e.id, severity: 'error' });
    const key = `${e.from}>${e.to}>${e.when}`;
    if (seen.has(key)) issues.push({ code: 'duplicate-edge', edgeId: e.id, severity: 'error' });
    seen.add(key);
    const src = graph.nodes.find((n) => n.id === e.from);
    const def = src && componentDef(src.type);
    if (def && e.when !== 'always' && e.when !== 'error' && !def.outcomes.includes(e.when)) issues.push({ code: 'invalid-condition', edgeId: e.id, severity: 'error' });
    if (def && e.when === 'always' && def.outcomes.length) issues.push({ code: 'invalid-condition', edgeId: e.id, severity: 'warning' });
  }
  if (issues.some((i) => i.severity === 'error')) return issues;
  const sources = graph.nodes.filter((n) => !graph.edges.some((e) => e.to === n.id));
  if (!graph.nodes.length || !sources.length) issues.push({ code: 'no-source', severity: 'error' });
  if (!graph.nodes.some((n) => n.type === 'final-output')) issues.push({ code: 'no-output', severity: 'error' });
  const order = topologicalOrder(graph);
  if (!order) {
    issues.push({ code: 'cycle', severity: 'error' });
    return issues;
  }
  const available = availableTypes(graph, order);
  for (const n of graph.nodes) {
    const def = componentDef(n.type)!;
    const incoming = graph.edges.filter((e) => e.to === n.id);
    const upstream = new Set<DataType>();
    for (const e of incoming) for (const t of available.get(e.from) ?? []) upstream.add(t);
    if (!def.inputs.length) continue;
    const missing = def.inputs.filter((t) => !upstream.has(t));
    if (def.inputMode === 'all' && missing.length) issues.push({ code: 'missing-input', nodeId: n.id, types: missing, severity: 'error' });
    if (def.inputMode === 'any' && missing.length === def.inputs.length) issues.push({ code: 'missing-input', nodeId: n.id, types: def.inputs, severity: 'error' });
    for (const e of incoming) {
      const from = available.get(e.from) ?? new Set();
      if (![...def.inputs, ...(def.uses ?? [])].some((t) => from.has(t))) issues.push({ code: 'type-mismatch', edgeId: e.id, nodeId: n.id, types: def.inputs, severity: 'warning' });
    }
  }
  // Nós que não alcançam a saída final
  const reaches = new Set(graph.nodes.filter((n) => n.type === 'final-output').map((n) => n.id));
  for (const id of [...order].reverse()) if (graph.edges.some((e) => e.from === id && reaches.has(e.to))) reaches.add(id);
  for (const n of graph.nodes) if (!reaches.has(n.id)) issues.push({ code: 'unreachable', nodeId: n.id, severity: 'warning' });
  return issues;
}
// #endregion

export const hasErrors = (issues: readonly Issue[]): boolean => issues.some((i) => i.severity === 'error');
