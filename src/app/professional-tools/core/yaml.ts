import { JsonValue } from './json';

/**
 * YAML via biblioteca "yaml" (ISC), carregada sob demanda. Usa o esquema "core" (sem tags de tipos
 * personalizados), limita expansão de aliases (proteção contra "billion laughs") e não executa nada.
 */

type YamlModule = typeof import('yaml');
let mod: Promise<YamlModule> | null = null;

export function loadYaml(): Promise<YamlModule> {
  mod ??= import('yaml');
  return mod;
}

export type YamlParse = { ok: true; value: JsonValue; documents: number; warnings: string[] } | { ok: false; message: string; line?: number; column?: number };

export const YAML_MAX_ALIAS = 100;

/** core: tipos JSON (números, booleanos, null); failsafe: todo escalar é texto */
export type YamlTypes = 'core' | 'failsafe';

export async function parseYaml(text: string, types: YamlTypes = 'core'): Promise<YamlParse> {
  const Y = await loadYaml();
  const docs = Y.parseAllDocuments(text, { schema: types, uniqueKeys: true, prettyErrors: true });
  const list = Array.isArray(docs) ? docs : [docs];
  if (!list.length) return { ok: true, value: null, documents: 0, warnings: [] };
  const values: JsonValue[] = [];
  const warnings: string[] = [];
  for (const d of list) {
    const err = d.errors[0];
    if (err) {
      const pos = err.linePos?.[0];
      return { ok: false, message: err.message.split('\n')[0], line: pos?.line, column: pos?.col };
    }
    for (const w of d.warnings) warnings.push(w.message.split('\n')[0]);
    try {
      values.push(normalize(d.toJS({ maxAliasCount: YAML_MAX_ALIAS })));
    } catch (e) {
      return { ok: false, message: e instanceof Error ? e.message : String(e) };
    }
  }
  return { ok: true, value: values.length === 1 ? values[0] : values, documents: values.length, warnings };
}

/** Converte valores JS que não existem em JSON (Date, Map, Set, bigint, undefined) */
function normalize(v: unknown): JsonValue {
  if (v === undefined || v === null) return null;
  if (v instanceof Date) return v.toISOString();
  if (typeof v === 'bigint') return v.toString();
  if (typeof v === 'number') return Number.isFinite(v) ? v : String(v);
  if (typeof v === 'string' || typeof v === 'boolean') return v;
  if (Array.isArray(v) || v instanceof Set) return Array.from(v as Iterable<unknown>, normalize);
  const out: Record<string, JsonValue> = {};
  const entries = v instanceof Map ? Array.from(v.entries()) : Object.entries(v as object);
  for (const [k, x] of entries) Object.defineProperty(out, String(k), { value: normalize(x), enumerable: true, writable: true, configurable: true });
  return out;
}

export async function toYaml(value: JsonValue, indent = 2): Promise<string> {
  const Y = await loadYaml();
  return Y.stringify(value, { indent, lineWidth: 0, schema: 'core' });
}
