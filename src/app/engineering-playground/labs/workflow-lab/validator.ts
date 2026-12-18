import { ExpressionError, isVariableName, parseAssignments, parseExpression } from './expression';
import { FlowNode, Issue, IssueCode, ProcessDef, parseDuration } from './workflow.model';

/** Regras estruturais do subconjunto. Erros impedem a simulação; avisos, não. */
export function validate(def: ProcessDef): Issue[] {
  const issues: Issue[] = [];
  const nodes = [...def.nodes.values()];
  const add = (level: Issue['level'], code: IssueCode, node?: { id: string; name: string }, detail?: string) => issues.push({ level, code, id: node?.id, detail: [node && (node.name || node.id), detail].filter(Boolean).join(': ') || undefined });

  const starts = nodes.filter((n) => n.type === 'start');
  const ends = nodes.filter((n) => n.type === 'end');
  if (!starts.length) add('error', 'no-start');
  if (starts.length > 1) add('error', 'many-starts', starts[1]);
  if (!ends.length) add('error', 'no-end');

  for (const n of nodes) {
    if (n.type === 'start' && n.incoming.length) add('error', 'start-incoming', n);
    if (n.type === 'end' && n.outgoing.length) add('error', 'end-outgoing', n);
    if (n.type !== 'end' && !n.outgoing.length) add('error', 'dead-end', n);
    const gateway = n.type === 'exclusive' || n.type === 'parallel';
    if (!gateway && n.type !== 'end' && n.outgoing.length > 1) add('error', 'fanout', n);
    if (n.type === 'timer' && parseDuration(n.duration) === null) add('error', 'timer', n, n.duration);
    if (n.type === 'service' && !n.behavior) add('error', 'behavior', n);
    if (n.type === 'script') checkAssign(n, add);
    if (n.decision && !isVariableName(n.decision)) add('error', 'decision', n, n.decision);
    checkConditions(n, def, add);
  }

  const reach = (from: FlowNode[], next: (n: FlowNode) => string[]) => {
    const seen = new Set(from.map((n) => n.id));
    const queue = [...from];
    for (let n = queue.pop(); n; n = queue.pop()) for (const id of next(n)) if (!seen.has(id)) (seen.add(id), queue.push(def.nodes.get(id)!));
    return seen;
  };
  const forward = reach(starts, (n) => n.outgoing.map((f) => def.flows.get(f)!.target));
  const backward = reach(ends, (n) => n.incoming.map((f) => def.flows.get(f)!.source));
  for (const n of nodes) {
    if (starts.length && !forward.has(n.id)) add('warning', 'unreachable', n);
    else if (ends.length && n.outgoing.length && !backward.has(n.id)) add('warning', 'no-exit', n);
  }
  return issues;
}

type Add = (level: Issue['level'], code: IssueCode, node?: { id: string; name: string }, detail?: string) => void;

function checkAssign(n: FlowNode, add: Add): void {
  if (!n.assign) return void add('warning', 'assign', n);
  try {
    parseAssignments(n.assign);
  } catch (e) {
    add('error', 'expression', n, e instanceof ExpressionError ? e.detail : '');
  }
}

function checkConditions(n: FlowNode, def: ProcessDef, add: Add): void {
  const split = n.type === 'exclusive' && n.outgoing.length > 1;
  for (const id of n.outgoing) {
    const flow = def.flows.get(id)!;
    if (!split) {
      if (flow.condition) add('warning', 'condition-ignored', flow);
      continue;
    }
    if (id === n.defaultFlow) continue;
    if (!flow.condition) {
      add('error', 'condition-missing', flow, n.name);
      continue;
    }
    try {
      parseExpression(flow.condition);
    } catch (e) {
      add('error', 'expression', flow, e instanceof ExpressionError ? e.detail || flow.condition : '');
    }
  }
  if (split && !n.outgoing.includes(n.defaultFlow ?? '')) add('warning', 'no-default', n);
}
