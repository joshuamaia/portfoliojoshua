import { componentDef } from './components';
import { ConfigValue, EDGE_CONDITIONS, EdgeCondition, PipelineGraph, PipelineNode } from './pipeline.model';
import { PIPELINE_LIMITS } from './pipeline.validate';

export type ImportError = 'too-large' | 'not-json' | 'schema' | 'unknown-type' | 'too-many-nodes' | 'too-many-edges';

export class PipelineImportError extends Error {
  constructor(readonly code: ImportError, detail = '') {
    super(detail ? `${code}: ${detail}` : code);
  }
}

const ID = /^[A-Za-z0-9_-]{1,40}$/;
// Remove caracteres de controle (exceto quebra de linha e tabulação)
const clean = (s: string, max: number) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').slice(0, max);
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export function exportPipeline(graph: PipelineGraph): string {
  return JSON.stringify(graph, null, 2);
}

// #region snippet:import
/**
 * Importa um pipeline JSON: limite de tamanho, JSON.parse (nunca eval), validação campo a campo,
 * tipos de componente conhecidos, configuração restrita aos campos declarados de cada componente.
 */
export function importPipeline(text: string): PipelineGraph {
  if (new Blob([text]).size > PIPELINE_LIMITS.importBytes) throw new PipelineImportError('too-large');
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new PipelineImportError('not-json');
  }
  if (!isObj(raw) || raw['version'] !== 1 || !Array.isArray(raw['nodes']) || !Array.isArray(raw['edges'])) throw new PipelineImportError('schema', 'root');
  if (raw['nodes'].length > PIPELINE_LIMITS.nodes) throw new PipelineImportError('too-many-nodes');
  if (raw['edges'].length > PIPELINE_LIMITS.edges) throw new PipelineImportError('too-many-edges');
  const nodes: PipelineNode[] = raw['nodes'].map((n, i) => {
    if (!isObj(n) || typeof n['id'] !== 'string' || !ID.test(n['id']) || typeof n['type'] !== 'string') throw new PipelineImportError('schema', `nodes[${i}]`);
    const def = componentDef(n['type']);
    if (!def) throw new PipelineImportError('unknown-type', String(n['type']).slice(0, 40));
    const x = Number(n['x']);
    const y = Number(n['y']);
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new PipelineImportError('schema', `nodes[${i}].x/y`);
    const given = isObj(n['config']) ? n['config'] : {};
    const config: Record<string, ConfigValue> = {};
    for (const field of def.config) {
      const v = given[field.key];
      if (v === undefined) config[field.key] = field.default;
      else if (field.type === 'number') {
        const num = Number(v);
        if (!Number.isFinite(num)) throw new PipelineImportError('schema', `${n['id']}.${field.key}`);
        config[field.key] = Math.min(field.max ?? num, Math.max(field.min ?? num, num));
      } else if (field.type === 'boolean') config[field.key] = v === true;
      else if (field.type === 'select') config[field.key] = field.options?.some((o) => o.value === v) ? String(v) : field.default;
      else config[field.key] = clean(String(v), field.maxLength ?? 500);
    }
    return { id: n['id'], type: def.type, x: Math.min(2000, Math.max(0, Math.round(x))), y: Math.min(1200, Math.max(0, Math.round(y))), config };
  });
  const ids = new Set(nodes.map((n) => n.id));
  if (ids.size !== nodes.length) throw new PipelineImportError('schema', 'duplicate id');
  const edges = raw['edges'].map((e, i) => {
    if (!isObj(e) || typeof e['id'] !== 'string' || !ID.test(e['id']) || !ids.has(String(e['from'])) || !ids.has(String(e['to']))) throw new PipelineImportError('schema', `edges[${i}]`);
    const when = (EDGE_CONDITIONS as readonly string[]).includes(String(e['when'] ?? 'always')) ? (String(e['when'] ?? 'always') as EdgeCondition) : null;
    if (!when) throw new PipelineImportError('schema', `edges[${i}].when`);
    return { id: e['id'], from: String(e['from']), to: String(e['to']), when };
  });
  return { version: 1, name: clean(String(raw['name'] ?? 'Pipeline'), 80), nodes, edges };
}
// #endregion

export function defaultConfig(type: string): Record<string, ConfigValue> {
  return Object.fromEntries((componentDef(type)?.config ?? []).map((f) => [f.key, f.default]));
}
