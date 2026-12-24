import { Lang } from '../../i18n/i18n';
import { JsonValue, childPath, kindOf } from './json';

/**
 * Validador de JSON Schema interpretado (sem geração de código: Ajv compila validadores com
 * new Function, o que a CSP do site bloqueia). Cobre as palavras-chave mais usadas dos drafts
 * 07 e 2020-12 e o "nullable" do OpenAPI 3.0. Referências só locais (#/...): referências remotas
 * nunca são baixadas e aparecem como erro.
 */

export type Schema = boolean | { [key: string]: JsonValue };

export interface SchemaError {
  /** Caminho no documento validado */
  path: string;
  /** Caminho no schema */
  schemaPath: string;
  keyword: string;
  params: Record<string, JsonValue>;
}

export interface SchemaResult {
  valid: boolean;
  errors: SchemaError[];
  /** Palavras-chave presentes no schema que este validador ignora */
  unsupported: string[];
}

const SUPPORTED = new Set([
  '$schema', '$id', '$ref', '$defs', 'definitions', '$comment', 'title', 'description', 'default', 'examples', 'deprecated', 'readOnly', 'writeOnly',
  'type', 'enum', 'const', 'nullable', 'format',
  'properties', 'required', 'additionalProperties', 'patternProperties', 'minProperties', 'maxProperties', 'propertyNames', 'dependentRequired',
  'items', 'prefixItems', 'minItems', 'maxItems', 'uniqueItems', 'contains', 'minContains', 'maxContains',
  'minimum', 'maximum', 'exclusiveMinimum', 'exclusiveMaximum', 'multipleOf',
  'minLength', 'maxLength', 'pattern',
  'allOf', 'anyOf', 'oneOf', 'not', 'if', 'then', 'else',
  // OpenAPI (anotações sem efeito na validação)
  'example', 'discriminator', 'xml', 'externalDocs',
]);

const MAX_ERRORS = 200;
const MAX_REF_DEPTH = 64;
const MAX_PATTERN = 500;

const FORMATS: Record<string, (s: string) => boolean> = {
  'date-time': (s) => /^\d{4}-\d{2}-\d{2}[Tt ]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:[Zz]|[+-]\d{2}:\d{2})$/.test(s) && !Number.isNaN(Date.parse(s)),
  date: (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && validDate(s),
  time: (s) => /^\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:[Zz]|[+-]\d{2}:\d{2})?$/.test(s),
  email: (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s),
  uuid: (s) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s),
  uri: (s) => /^[a-z][a-z0-9+.-]*:[^\s]*$/i.test(s),
  ipv4: (s) => /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/.test(s),
  ipv6: (s) => s.includes(':') && /^[0-9a-f:.]+$/i.test(s) && s.split('::').length <= 2,
  hostname: (s) => /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i.test(s),
};

function validDate(s: string): boolean {
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function isObj(v: unknown): v is Record<string, JsonValue> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function typeMatches(type: string, v: JsonValue, nullable: boolean): boolean {
  if (v === null && nullable) return true;
  switch (type) {
    case 'integer':
      return typeof v === 'number' && Number.isInteger(v);
    case 'number':
      return typeof v === 'number';
    default:
      return kindOf(v) === type;
  }
}

function equal(a: JsonValue, b: JsonValue): boolean {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => equal(x, b[i]));
  if (isObj(a) && isObj(b)) {
    const ka = Object.keys(a);
    return ka.length === Object.keys(b).length && ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && equal(a[k], b[k]));
  }
  return false;
}

/** Resolve um JSON Pointer local (#/a/b~1c) dentro do schema raiz */
export function resolvePointer(root: JsonValue, ref: string): JsonValue | undefined {
  if (!ref.startsWith('#')) return undefined;
  const parts = ref.slice(1).split('/').slice(1).map((p) => decodeURIComponent(p).replace(/~1/g, '/').replace(/~0/g, '~'));
  let cur: JsonValue | undefined = root;
  for (const p of parts) {
    if (Array.isArray(cur)) cur = cur[Number(p)];
    else if (isObj(cur) && Object.prototype.hasOwnProperty.call(cur, p)) cur = cur[p];
    else return undefined;
  }
  return cur;
}

function compilePattern(p: string): RegExp | null {
  if (p.length > MAX_PATTERN) return null;
  try {
    return new RegExp(p, 'u');
  } catch {
    return null;
  }
}

export function validateSchema(schema: Schema, data: JsonValue, rootOverride?: JsonValue): SchemaResult {
  const errors: SchemaError[] = [];
  const unsupported = new Set<string>();
  const root = (rootOverride ?? schema) as JsonValue;

  const err = (path: string, schemaPath: string, keyword: string, params: Record<string, JsonValue> = {}) => {
    if (errors.length < MAX_ERRORS) errors.push({ path, schemaPath, keyword, params });
  };

  /** Valida sem registrar erros (usado por anyOf/oneOf/not/if/contains) */
  const test = (s: Schema, v: JsonValue, path: string, sp: string, depth: number): boolean => {
    const before = errors.length;
    const ok = check(s, v, path, sp, depth);
    errors.length = before;
    return ok;
  };

  const check = (s: Schema, v: JsonValue, path: string, sp: string, depth: number): boolean => {
    if (s === true) return true;
    if (s === false) {
      err(path, sp, 'false');
      return false;
    }
    if (!isObj(s)) return true;
    let ok = true;
    const fail = (keyword: string, params: Record<string, JsonValue> = {}) => {
      ok = false;
      err(path, `${sp}/${keyword}`, keyword, params);
    };

    for (const k of Object.keys(s)) if (!SUPPORTED.has(k) && !k.startsWith('x-')) unsupported.add(k);

    if (typeof s['$ref'] === 'string') {
      const ref = s['$ref'];
      if (depth > MAX_REF_DEPTH) fail('$ref', { ref, reason: 'depth' });
      else {
        const target = resolvePointer(root, ref);
        if (target === undefined) fail('$ref', { ref, reason: ref.startsWith('#') ? 'missing' : 'remote' });
        else if (!check(target as Schema, v, path, ref, depth + 1)) ok = false;
      }
    }

    const nullable = s['nullable'] === true;
    if (s['type'] !== undefined) {
      const types = Array.isArray(s['type']) ? (s['type'] as string[]) : [s['type'] as string];
      if (!types.some((t) => typeMatches(t, v, nullable))) fail('type', { expected: types.join(' | '), actual: kindOf(v) });
    }
    if (Array.isArray(s['enum']) && !(v === null && nullable) && !s['enum'].some((e) => equal(e, v))) fail('enum', { allowed: s['enum'] });
    if ('const' in s && !equal(s['const'], v)) fail('const', { expected: s['const'] });

    if (typeof v === 'number') {
      const min = s['minimum'];
      const max = s['maximum'];
      const exMin = s['exclusiveMinimum'];
      const exMax = s['exclusiveMaximum'];
      if (typeof min === 'number' && (exMin === true ? v <= min : v < min)) fail(exMin === true ? 'exclusiveMinimum' : 'minimum', { limit: min });
      if (typeof max === 'number' && (exMax === true ? v >= max : v > max)) fail(exMax === true ? 'exclusiveMaximum' : 'maximum', { limit: max });
      if (typeof exMin === 'number' && v <= exMin) fail('exclusiveMinimum', { limit: exMin });
      if (typeof exMax === 'number' && v >= exMax) fail('exclusiveMaximum', { limit: exMax });
      const mul = s['multipleOf'];
      if (typeof mul === 'number' && mul > 0) {
        const q = v / mul;
        if (Math.abs(q - Math.round(q)) > 1e-9) fail('multipleOf', { divisor: mul });
      }
    }

    if (typeof v === 'string') {
      const len = [...v].length;
      if (typeof s['minLength'] === 'number' && len < s['minLength']) fail('minLength', { limit: s['minLength'] });
      if (typeof s['maxLength'] === 'number' && len > s['maxLength']) fail('maxLength', { limit: s['maxLength'] });
      if (typeof s['pattern'] === 'string') {
        const re = compilePattern(s['pattern']);
        if (!re) fail('pattern', { pattern: s['pattern'], reason: 'invalid' });
        else if (!re.test(v)) fail('pattern', { pattern: s['pattern'] });
      }
      if (typeof s['format'] === 'string' && FORMATS[s['format']] && !FORMATS[s['format']](v)) fail('format', { format: s['format'] });
    }

    if (Array.isArray(v)) {
      if (typeof s['minItems'] === 'number' && v.length < s['minItems']) fail('minItems', { limit: s['minItems'] });
      if (typeof s['maxItems'] === 'number' && v.length > s['maxItems']) fail('maxItems', { limit: s['maxItems'] });
      if (s['uniqueItems'] === true) {
        outer: for (let i = 0; i < v.length; i++)
          for (let j = i + 1; j < v.length; j++)
            if (equal(v[i], v[j])) {
              fail('uniqueItems', { i, j });
              break outer;
            }
      }
      let from = 0;
      if (Array.isArray(s['prefixItems'])) {
        const pre = s['prefixItems'] as Schema[];
        pre.forEach((ps, i) => {
          if (i < v.length && !check(ps, v[i], childPath(path, i), `${sp}/prefixItems/${i}`, depth)) ok = false;
        });
        from = pre.length;
      }
      if (Array.isArray(s['items'])) {
        // draft 07: items como tupla
        (s['items'] as Schema[]).forEach((ps, i) => {
          if (i < v.length && !check(ps, v[i], childPath(path, i), `${sp}/items/${i}`, depth)) ok = false;
        });
      } else if (s['items'] !== undefined) {
        for (let i = from; i < v.length; i++) if (!check(s['items'] as Schema, v[i], childPath(path, i), `${sp}/items`, depth)) ok = false;
      }
      if (s['contains'] !== undefined) {
        const n = v.filter((x, i) => test(s['contains'] as Schema, x, childPath(path, i), `${sp}/contains`, depth)).length;
        const minC = typeof s['minContains'] === 'number' ? s['minContains'] : 1;
        if (n < minC) fail('contains', { min: minC });
        if (typeof s['maxContains'] === 'number' && n > s['maxContains']) fail('maxContains', { limit: s['maxContains'] });
      }
    }

    if (isObj(v)) {
      const keys = Object.keys(v);
      if (typeof s['minProperties'] === 'number' && keys.length < s['minProperties']) fail('minProperties', { limit: s['minProperties'] });
      if (typeof s['maxProperties'] === 'number' && keys.length > s['maxProperties']) fail('maxProperties', { limit: s['maxProperties'] });
      if (Array.isArray(s['required'])) for (const r of s['required']) if (typeof r === 'string' && !Object.prototype.hasOwnProperty.call(v, r)) fail('required', { property: r });
      const props = isObj(s['properties']) ? s['properties'] : {};
      const patterns = isObj(s['patternProperties']) ? Object.entries(s['patternProperties']).map(([p, ps]) => [compilePattern(p), ps] as const) : [];
      for (const k of keys) {
        const p = childPath(path, k);
        let matched = false;
        if (Object.prototype.hasOwnProperty.call(props, k)) {
          matched = true;
          if (!check(props[k] as Schema, v[k], p, `${sp}/properties/${k}`, depth)) ok = false;
        }
        for (const [re, ps] of patterns) {
          if (re && re.test(k)) {
            matched = true;
            if (!check(ps as Schema, v[k], p, `${sp}/patternProperties`, depth)) ok = false;
          }
        }
        if (!matched && s['additionalProperties'] !== undefined) {
          if (s['additionalProperties'] === false) fail('additionalProperties', { property: k });
          else if (!check(s['additionalProperties'] as Schema, v[k], p, `${sp}/additionalProperties`, depth)) ok = false;
        }
        if (s['propertyNames'] !== undefined && !test(s['propertyNames'] as Schema, k, p, `${sp}/propertyNames`, depth)) fail('propertyNames', { property: k });
      }
      if (isObj(s['dependentRequired'])) {
        for (const [k, deps] of Object.entries(s['dependentRequired'])) {
          if (Object.prototype.hasOwnProperty.call(v, k) && Array.isArray(deps))
            for (const d of deps) if (typeof d === 'string' && !Object.prototype.hasOwnProperty.call(v, d)) fail('dependentRequired', { property: k, missing: d });
        }
      }
    }

    if (Array.isArray(s['allOf'])) (s['allOf'] as Schema[]).forEach((x, i) => (check(x, v, path, `${sp}/allOf/${i}`, depth) ? 0 : (ok = false)));
    if (Array.isArray(s['anyOf']) && !(s['anyOf'] as Schema[]).some((x, i) => test(x, v, path, `${sp}/anyOf/${i}`, depth))) fail('anyOf');
    if (Array.isArray(s['oneOf'])) {
      const n = (s['oneOf'] as Schema[]).filter((x, i) => test(x, v, path, `${sp}/oneOf/${i}`, depth)).length;
      if (n !== 1) fail('oneOf', { matches: n });
    }
    if (s['not'] !== undefined && test(s['not'] as Schema, v, path, `${sp}/not`, depth)) fail('not');
    if (s['if'] !== undefined) {
      const branch = test(s['if'] as Schema, v, path, `${sp}/if`, depth) ? s['then'] : s['else'];
      if (branch !== undefined && !check(branch as Schema, v, path, `${sp}/${branch === s['then'] ? 'then' : 'else'}`, depth)) ok = false;
    }
    return ok;
  };

  const valid = check(schema, data, '$', '#', 0);
  return { valid: valid && errors.length === 0, errors, unsupported: [...unsupported] };
}

const MSG: Record<string, (p: Record<string, JsonValue>, en: boolean) => string> = {
  false: (_, en) => (en ? 'schema "false" rejects any value' : 'schema "false" rejeita qualquer valor'),
  $ref: (p, en) =>
    p['reason'] === 'remote'
      ? en ? `external reference ${p['ref']} is not resolved (local references only)` : `referência externa ${p['ref']} não é resolvida (apenas referências locais)`
      : p['reason'] === 'depth'
        ? en ? 'too many nested references' : 'referências aninhadas demais'
        : en ? `reference ${p['ref']} not found` : `referência ${p['ref']} não encontrada`,
  type: (p, en) => (en ? `expected type ${p['expected']}, got ${p['actual']}` : `tipo esperado ${p['expected']}, recebido ${p['actual']}`),
  enum: (p, en) => (en ? `value not in ${JSON.stringify(p['allowed'])}` : `valor fora de ${JSON.stringify(p['allowed'])}`),
  const: (p, en) => (en ? `must equal ${JSON.stringify(p['expected'])}` : `deve ser igual a ${JSON.stringify(p['expected'])}`),
  minimum: (p, en) => (en ? `must be ≥ ${p['limit']}` : `deve ser ≥ ${p['limit']}`),
  maximum: (p, en) => (en ? `must be ≤ ${p['limit']}` : `deve ser ≤ ${p['limit']}`),
  exclusiveMinimum: (p, en) => (en ? `must be > ${p['limit']}` : `deve ser > ${p['limit']}`),
  exclusiveMaximum: (p, en) => (en ? `must be < ${p['limit']}` : `deve ser < ${p['limit']}`),
  multipleOf: (p, en) => (en ? `must be a multiple of ${p['divisor']}` : `deve ser múltiplo de ${p['divisor']}`),
  minLength: (p, en) => (en ? `must have at least ${p['limit']} characters` : `deve ter pelo menos ${p['limit']} caracteres`),
  maxLength: (p, en) => (en ? `must have at most ${p['limit']} characters` : `deve ter no máximo ${p['limit']} caracteres`),
  pattern: (p, en) =>
    p['reason'] === 'invalid'
      ? en ? `invalid or too long pattern ${p['pattern']}` : `padrão inválido ou longo demais ${p['pattern']}`
      : en ? `does not match ${p['pattern']}` : `não corresponde a ${p['pattern']}`,
  format: (p, en) => (en ? `invalid format "${p['format']}"` : `formato "${p['format']}" inválido`),
  minItems: (p, en) => (en ? `must have at least ${p['limit']} items` : `deve ter pelo menos ${p['limit']} itens`),
  maxItems: (p, en) => (en ? `must have at most ${p['limit']} items` : `deve ter no máximo ${p['limit']} itens`),
  uniqueItems: (p, en) => (en ? `items ${p['i']} and ${p['j']} are equal` : `itens ${p['i']} e ${p['j']} são iguais`),
  contains: (p, en) => (en ? `must contain at least ${p['min']} matching item(s)` : `deve conter pelo menos ${p['min']} item(ns) compatível(is)`),
  maxContains: (p, en) => (en ? `too many matching items (max ${p['limit']})` : `itens compatíveis demais (máx. ${p['limit']})`),
  minProperties: (p, en) => (en ? `must have at least ${p['limit']} properties` : `deve ter pelo menos ${p['limit']} propriedades`),
  maxProperties: (p, en) => (en ? `must have at most ${p['limit']} properties` : `deve ter no máximo ${p['limit']} propriedades`),
  required: (p, en) => (en ? `required property "${p['property']}" is missing` : `propriedade obrigatória "${p['property']}" ausente`),
  additionalProperties: (p, en) => (en ? `property "${p['property']}" is not allowed` : `propriedade "${p['property']}" não é permitida`),
  propertyNames: (p, en) => (en ? `invalid property name "${p['property']}"` : `nome de propriedade inválido "${p['property']}"`),
  dependentRequired: (p, en) => (en ? `"${p['property']}" requires "${p['missing']}"` : `"${p['property']}" exige "${p['missing']}"`),
  anyOf: (_, en) => (en ? 'does not match any schema in anyOf' : 'não corresponde a nenhum schema de anyOf'),
  oneOf: (p, en) => (en ? `must match exactly one schema in oneOf (matched ${p['matches']})` : `deve corresponder a exatamente um schema de oneOf (correspondeu a ${p['matches']})`),
  not: (_, en) => (en ? 'must not match the "not" schema' : 'não pode corresponder ao schema de "not"'),
};

export function schemaMessage(e: SchemaError, lang: Lang): string {
  const f = MSG[e.keyword];
  return f ? f(e.params, lang === 'en') : e.keyword;
}
