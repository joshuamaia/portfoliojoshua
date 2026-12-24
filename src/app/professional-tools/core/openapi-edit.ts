import { JsonValue } from './json';
import { HttpMethod, Obj, OpenApiVersion, ParamIn, deref, detectVersion, isObj } from './openapi';

/**
 * Edição visual do contrato: funções puras que recebem o documento e devolvem uma cópia alterada.
 * Os "drafts" são a forma simplificada exibida nos formulários; o que não cabe neles (schemas
 * complexos) é preservado e editável como JSON.
 */

const METHODS_ALL = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'trace'];
const clone = <T>(v: T): T => structuredClone(v);
const str = (v: unknown): v is string => typeof v === 'string';

export type PrimitiveType = 'string' | 'integer' | 'number' | 'boolean';
export type PropType = PrimitiveType | 'array' | 'object' | 'ref' | 'raw';

export interface PropDraft {
  name: string;
  type: PropType;
  required: boolean;
  nullable: boolean;
  description: string;
  format: string;
  /** valores separados por vírgula (enum) */
  enumValues: string;
  ref: string;
  /** itens do array: tipo primitivo ou referência */
  itemsType: PrimitiveType | 'ref' | 'object';
  itemsRef: string;
  minLength: string;
  maxLength: string;
  pattern: string;
  minimum: string;
  maximum: string;
  minItems: string;
  maxItems: string;
  example: string;
  /** schema completo em JSON (objetos aninhados e casos não cobertos pelo formulário) */
  raw: string;
}

export const emptyProp = (name = 'campo'): PropDraft => ({
  name,
  type: 'string',
  required: false,
  nullable: false,
  description: '',
  format: '',
  enumValues: '',
  ref: '',
  itemsType: 'string',
  itemsRef: '',
  minLength: '',
  maxLength: '',
  pattern: '',
  minimum: '',
  maximum: '',
  minItems: '',
  maxItems: '',
  example: '',
  raw: '{\n  "type": "object",\n  "properties": {}\n}',
});

const refTo = (name: string) => `#/components/schemas/${name}`;
const refName = (ref: string) => (ref.startsWith('#/components/schemas/') ? ref.slice(21) : '');
const numOrUndef = (s: string) => (s.trim() !== '' && Number.isFinite(Number(s)) ? Number(s) : undefined);

function typeOf(s: Obj): { type: string | undefined; nullable: boolean } {
  const t = s['type'];
  if (Array.isArray(t)) {
    const rest = t.filter((x) => x !== 'null');
    return { type: rest.length === 1 ? String(rest[0]) : undefined, nullable: t.includes('null') };
  }
  return { type: str(t) ? t : undefined, nullable: s['nullable'] === true };
}

/** Converte o schema de uma propriedade em draft (o que não couber vira "raw") */
export function propToDraft(name: string, schema: JsonValue, required: boolean): PropDraft {
  const d: PropDraft = { ...emptyProp(name), required };
  if (!isObj(schema)) return { ...d, type: 'raw', raw: JSON.stringify(schema, null, 2) };
  if (str(schema['$ref']) && refName(schema['$ref'])) return { ...d, type: 'ref', ref: refName(schema['$ref']) };
  const { type, nullable } = typeOf(schema);
  const known = new Set(['type', 'nullable', 'description', 'format', 'enum', 'items', 'minLength', 'maxLength', 'pattern', 'minimum', 'maximum', 'minItems', 'maxItems', 'example']);
  const extra = Object.keys(schema).some((k) => !known.has(k));
  const s = (k: string) => (schema[k] === undefined ? '' : String(schema[k]));
  const base: PropDraft = {
    ...d,
    nullable,
    description: s('description'),
    format: s('format'),
    enumValues: Array.isArray(schema['enum']) ? schema['enum'].map(String).join(', ') : '',
    minLength: s('minLength'),
    maxLength: s('maxLength'),
    pattern: s('pattern'),
    minimum: s('minimum'),
    maximum: s('maximum'),
    minItems: s('minItems'),
    maxItems: s('maxItems'),
    example: schema['example'] === undefined ? '' : typeof schema['example'] === 'string' ? schema['example'] : JSON.stringify(schema['example']),
  };
  if (!extra && (type === 'string' || type === 'integer' || type === 'number' || type === 'boolean')) return { ...base, type };
  if (!extra && type === 'array' && isObj(schema['items'])) {
    const it = schema['items'];
    if (str(it['$ref']) && refName(it['$ref'])) return { ...base, type: 'array', itemsType: 'ref', itemsRef: refName(it['$ref']) };
    const itType = typeOf(it).type;
    if (Object.keys(it).length === 1 && (itType === 'string' || itType === 'integer' || itType === 'number' || itType === 'boolean')) return { ...base, type: 'array', itemsType: itType };
  }
  return { ...d, type: type === 'object' ? 'object' : 'raw', raw: JSON.stringify(schema, null, 2) };
}

function enumValue(v: string, type: PropType): JsonValue {
  if ((type === 'integer' || type === 'number') && Number.isFinite(Number(v))) return Number(v);
  if (type === 'boolean') return v === 'true';
  return v;
}

export class DraftError extends Error {
  constructor(
    readonly code: 'raw-json' | 'name' | 'duplicate' | 'exists' | 'path' | 'status',
    readonly detail = '',
  ) {
    super(code);
  }
}

/** Draft → schema da propriedade, no dialeto da versão (nullable 3.0 × type: [..., "null"] 3.1) */
export function draftToSchema(d: PropDraft, version: OpenApiVersion): JsonValue {
  if (d.type === 'raw' || d.type === 'object') {
    try {
      return JSON.parse(d.raw) as JsonValue;
    } catch {
      throw new DraftError('raw-json', d.name);
    }
  }
  if (d.type === 'ref') {
    const r: Obj = { $ref: refTo(d.ref) };
    return d.nullable ? (version === '3.0' ? { allOf: [r], nullable: true } : { anyOf: [r, { type: 'null' }] }) : r;
  }
  const s: Obj = {};
  const base = d.type === 'array' ? 'array' : d.type;
  if (d.nullable && version === '3.1') s['type'] = [base, 'null'];
  else {
    s['type'] = base;
    if (d.nullable) s['nullable'] = true;
  }
  if (d.description.trim()) s['description'] = d.description.trim();
  if (d.format.trim() && d.type !== 'array') s['format'] = d.format.trim();
  if (d.enumValues.trim() && d.type !== 'array') s['enum'] = d.enumValues.split(',').map((x) => enumValue(x.trim(), d.type)).filter((x) => x !== '');
  const set = (k: string, v: number | undefined) => v !== undefined && (s[k] = v);
  if (d.type === 'string') {
    set('minLength', numOrUndef(d.minLength));
    set('maxLength', numOrUndef(d.maxLength));
    if (d.pattern.trim()) s['pattern'] = d.pattern.trim();
  }
  if (d.type === 'integer' || d.type === 'number') {
    set('minimum', numOrUndef(d.minimum));
    set('maximum', numOrUndef(d.maximum));
  }
  if (d.type === 'array') {
    s['items'] = d.itemsType === 'ref' ? { $ref: refTo(d.itemsRef) } : d.itemsType === 'object' ? { type: 'object' } : { type: d.itemsType };
    set('minItems', numOrUndef(d.minItems));
    set('maxItems', numOrUndef(d.maxItems));
  }
  if (d.example.trim()) {
    let ex: JsonValue = d.example;
    if (d.type !== 'string') {
      try {
        ex = JSON.parse(d.example) as JsonValue;
      } catch {
        ex = d.example;
      }
    }
    s['example'] = ex;
  }
  return s;
}

export interface SchemaDraft {
  name: string;
  description: string;
  props: PropDraft[];
  /** false quando o schema não é um objeto com properties (editável só como JSON) */
  objectLike: boolean;
  raw: string;
}

export function schemaNames(doc: JsonValue): string[] {
  return isObj(doc) && isObj(doc['components']) && isObj(doc['components']['schemas']) ? Object.keys(doc['components']['schemas']) : [];
}

export function readSchemaDraft(doc: JsonValue, name: string): SchemaDraft | null {
  const schemas = isObj(doc) && isObj(doc['components']) && isObj(doc['components']['schemas']) ? doc['components']['schemas'] : null;
  if (!schemas || !(name in schemas)) return null;
  const s = schemas[name];
  const raw = JSON.stringify(s, null, 2);
  if (!isObj(s) || (s['type'] !== 'object' && !isObj(s['properties'])) || Object.keys(s).some((k) => !['type', 'properties', 'required', 'description', 'title'].includes(k))) {
    return { name, description: isObj(s) && str(s['description']) ? s['description'] : '', props: [], objectLike: false, raw };
  }
  const req = Array.isArray(s['required']) ? s['required'].filter(str) : [];
  const props = isObj(s['properties']) ? Object.entries(s['properties']).map(([k, v]) => propToDraft(k, v, req.includes(k))) : [];
  return { name, description: str(s['description']) ? s['description'] : '', props, objectLike: true, raw };
}

const NAME_RE = /^[a-zA-Z0-9.\-_]+$/;

/** Grava o schema (formulário ou JSON) e renomeia as referências quando o nome muda */
export function writeSchema(doc: JsonValue, oldName: string | null, draft: SchemaDraft, asJson: boolean): Obj {
  if (!NAME_RE.test(draft.name)) throw new DraftError('name', draft.name);
  const version = detectVersion(doc) ?? '3.0';
  let schema: JsonValue;
  if (asJson || !draft.objectLike) {
    try {
      schema = JSON.parse(draft.raw) as JsonValue;
    } catch {
      throw new DraftError('raw-json', draft.name);
    }
  } else {
    const names = draft.props.map((p) => p.name.trim());
    const dup = names.find((n, i) => names.indexOf(n) !== i);
    if (dup) throw new DraftError('duplicate', dup);
    if (names.some((n) => !n)) throw new DraftError('name', '');
    const properties: Obj = {};
    for (const p of draft.props) properties[p.name.trim()] = draftToSchema(p, version);
    const required = draft.props.filter((p) => p.required).map((p) => p.name.trim());
    schema = { type: 'object', ...(draft.description.trim() ? { description: draft.description.trim() } : {}), properties, ...(required.length ? { required } : {}) };
  }
  let out = clone(doc) as Obj;
  out['components'] = isObj(out['components']) ? out['components'] : {};
  const comps = out['components'] as Obj;
  comps['schemas'] = isObj(comps['schemas']) ? comps['schemas'] : {};
  const schemas = comps['schemas'] as Obj;
  if (oldName !== draft.name && draft.name in schemas) throw new DraftError('exists', draft.name);
  if (oldName && oldName !== draft.name) {
    // mantém a posição do schema na lista
    const entries = Object.entries(schemas).map(([k, v]) => (k === oldName ? [draft.name, schema] : [k, v]));
    comps['schemas'] = Object.fromEntries(entries);
    out = renameRefs(out, refTo(oldName), refTo(draft.name)) as Obj;
  } else schemas[draft.name] = schema;
  return out;
}

export function removeSchema(doc: JsonValue, name: string): Obj {
  const out = clone(doc) as Obj;
  const comps = out['components'];
  if (isObj(comps) && isObj(comps['schemas'])) delete comps['schemas'][name];
  return out;
}

/** Quantas referências apontam para o schema (para avisar antes de remover) */
export function countRefs(doc: JsonValue, ref: string): number {
  let n = 0;
  const walk = (v: JsonValue) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (isObj(v)) {
      if (v['$ref'] === ref || (str(v['$ref']) && v['$ref'].startsWith(ref + '/'))) n++;
      Object.values(v).forEach(walk);
    }
  };
  walk(doc);
  return n;
}

function renameRefs(v: JsonValue, from: string, to: string): JsonValue {
  if (Array.isArray(v)) return v.map((x) => renameRefs(x, from, to));
  if (!isObj(v)) return v;
  const out: Obj = {};
  for (const [k, x] of Object.entries(v)) out[k] = k === '$ref' && str(x) && (x === from || x.startsWith(from + '/')) ? to + x.slice(from.length) : renameRefs(x, from, to);
  return out;
}

// ---------- Endpoints ----------

export interface ParamDraft {
  name: string;
  in: ParamIn;
  required: boolean;
  type: PrimitiveType | 'array';
  format: string;
  description: string;
  enumValues: string;
  example: string;
}

export type BodyDraft = { kind: 'none' } | { kind: 'ref'; ref: string; array: boolean } | { kind: 'raw'; raw: string };

export interface ResponseDraft {
  status: string;
  description: string;
  body: BodyDraft;
  /** resposta reutilizada (#/components/responses/…): gravada como referência */
  ref?: string;
}

export interface OperationDraft {
  method: HttpMethod;
  path: string;
  summary: string;
  description: string;
  operationId: string;
  tags: string;
  deprecated: boolean;
  params: ParamDraft[];
  requestBody: BodyDraft;
  requestRequired: boolean;
  responses: ResponseDraft[];
  /** nomes dos esquemas de segurança exigidos ('' = herdar do documento) */
  security: string[] | null;
}

function bodyFromContent(content: JsonValue | undefined): BodyDraft {
  if (!isObj(content)) return { kind: 'none' };
  const media = content['application/json'];
  const keys = Object.keys(content);
  if (keys.length === 1 && isObj(media) && Object.keys(media).length === 1 && isObj(media['schema'])) {
    const s = media['schema'];
    if (str(s['$ref']) && refName(s['$ref'])) return { kind: 'ref', ref: refName(s['$ref']), array: false };
    if (s['type'] === 'array' && isObj(s['items']) && str(s['items']['$ref']) && Object.keys(s).length === 2) return { kind: 'ref', ref: refName(s['items']['$ref']), array: true };
  }
  return { kind: 'raw', raw: JSON.stringify(content, null, 2) };
}

function bodyToContent(b: BodyDraft): JsonValue | undefined {
  if (b.kind === 'none') return undefined;
  if (b.kind === 'ref') return { 'application/json': { schema: b.array ? { type: 'array', items: { $ref: refTo(b.ref) } } : { $ref: refTo(b.ref) } } };
  try {
    return JSON.parse(b.raw) as JsonValue;
  } catch {
    throw new DraftError('raw-json', 'content');
  }
}

export function readOperation(doc: JsonValue, method: HttpMethod, path: string): OperationDraft | null {
  const paths = isObj(doc) && isObj(doc['paths']) ? doc['paths'] : null;
  const item = paths ? deref(doc, paths[path]) : null;
  const op = isObj(item) ? item[method] : null;
  if (!isObj(op)) return null;
  const params: ParamDraft[] = (Array.isArray(op['parameters']) ? op['parameters'] : [])
    .map((p) => deref(doc, p))
    .filter(isObj)
    .map((p) => {
      const s = isObj(p['schema']) ? p['schema'] : {};
      const t = typeOf(s).type;
      return {
        name: String(p['name'] ?? ''),
        in: (['path', 'query', 'header', 'cookie'].includes(String(p['in'])) ? p['in'] : 'query') as ParamIn,
        required: p['required'] === true,
        type: (t === 'integer' || t === 'number' || t === 'boolean' || t === 'array' ? t : 'string') as ParamDraft['type'],
        format: str(s['format']) ? s['format'] : '',
        description: str(p['description']) ? p['description'] : '',
        enumValues: Array.isArray(s['enum']) ? s['enum'].map(String).join(', ') : '',
        example: p['example'] !== undefined ? String(p['example']) : '',
      };
    });
  const rb = deref(doc, op['requestBody']);
  const responses: ResponseDraft[] = isObj(op['responses'])
    ? Object.entries(op['responses']).map(([status, r0]) => {
        const r = deref(doc, r0);
        if (isObj(r0) && str(r0['$ref'])) return { status, description: isObj(r) && str(r['description']) ? r['description'] : '', body: { kind: 'none' } as BodyDraft, ref: r0['$ref'] };
        return { status, description: isObj(r) && str(r['description']) ? r['description'] : '', body: isObj(r) ? bodyFromContent(r['content']) : { kind: 'none' } };
      })
    : [];
  return {
    method,
    path,
    summary: str(op['summary']) ? op['summary'] : '',
    description: str(op['description']) ? op['description'] : '',
    operationId: str(op['operationId']) ? op['operationId'] : '',
    tags: Array.isArray(op['tags']) ? op['tags'].filter(str).join(', ') : '',
    deprecated: op['deprecated'] === true,
    params,
    requestBody: isObj(rb) ? bodyFromContent(rb['content']) : { kind: 'none' },
    requestRequired: isObj(rb) && rb['required'] === true,
    responses,
    security: Array.isArray(op['security']) ? op['security'].filter(isObj).flatMap((r) => Object.keys(r)) : null,
  };
}

/**
 * Grava a operação. Mudar método ou caminho move a operação; campos que o formulário não
 * conhece (callbacks, servers, extensões x-…) são preservados.
 */
export function writeOperation(doc: JsonValue, original: { method: HttpMethod; path: string } | null, d: OperationDraft): Obj {
  const path = d.path.trim();
  if (!path.startsWith('/')) throw new DraftError('path', path);
  for (const r of d.responses) if (r.status !== 'default' && !/^[1-5](?:\d\d|XX)$/.test(r.status)) throw new DraftError('status', r.status);
  const out = clone(doc) as Obj;
  out['paths'] = isObj(out['paths']) ? out['paths'] : {};
  const paths = out['paths'] as Obj;
  let prev: Obj = {};
  if (original) {
    const item = paths[original.path];
    if (isObj(item) && isObj(item[original.method])) {
      prev = item[original.method] as Obj;
      delete item[original.method];
      // caminho que ficou sem operações (e não é o destino) sai do contrato
      if (original.path !== path && !Object.keys(item).some((k) => METHODS_ALL.includes(k))) delete paths[original.path];
    }
  }
  paths[path] = isObj(paths[path]) ? paths[path] : {};
  const item = paths[path] as Obj;
  if (isObj(item[d.method]) && (!original || original.method !== d.method || original.path !== path)) throw new DraftError('exists', `${d.method.toUpperCase()} ${path}`);
  const op: Obj = {};
  const keep = (k: string, v: JsonValue | undefined) => {
    if (v === undefined || v === '' || (Array.isArray(v) && !v.length)) return;
    op[k] = v;
  };
  const tags = d.tags.split(',').map((t) => t.trim()).filter(Boolean);
  keep('tags', tags);
  keep('summary', d.summary.trim());
  keep('description', d.description.trim());
  keep('operationId', d.operationId.trim());
  // parâmetros de caminho são sempre obrigatórios (OpenAPI)
  keep(
    'parameters',
    d.params
      .filter((p) => p.name.trim())
      .map((p) => {
        const schema: Obj = p.type === 'array' ? { type: 'array', items: { type: 'string' } } : { type: p.type };
        if (p.format.trim() && p.type !== 'array') schema['format'] = p.format.trim();
        if (p.enumValues.trim()) schema['enum'] = p.enumValues.split(',').map((x) => enumValue(x.trim(), p.type === 'array' ? 'string' : p.type));
        const out: Obj = { name: p.name.trim(), in: p.in };
        if (p.description.trim()) out['description'] = p.description.trim();
        if (p.required || p.in === 'path') out['required'] = true;
        out['schema'] = schema;
        if (p.example.trim()) out['example'] = enumValue(p.example.trim(), p.type === 'array' ? 'string' : p.type);
        return out;
      }),
  );
  const rbContent = bodyToContent(d.requestBody);
  if (rbContent !== undefined) op['requestBody'] = { ...(d.requestRequired ? { required: true } : {}), content: rbContent };
  const responses: Obj = {};
  for (const r of d.responses) {
    if (r.ref) {
      responses[r.status] = { $ref: r.ref };
      continue;
    }
    const content = bodyToContent(r.body);
    responses[r.status] = { description: r.description || r.status, ...(content !== undefined ? { content } : {}) };
  }
  op['responses'] = Object.keys(responses).length ? responses : { '200': { description: 'OK' } };
  if (d.deprecated) op['deprecated'] = true;
  if (d.security) op['security'] = d.security.length ? d.security.map((n) => ({ [n]: [] })) : [];
  // preserva o que o formulário não edita
  for (const [k, v] of Object.entries(prev)) if (!['tags', 'summary', 'description', 'operationId', 'parameters', 'requestBody', 'responses', 'deprecated', 'security'].includes(k)) op[k] = v;
  item[d.method] = op;
  return out;
}

export function removeOperation(doc: JsonValue, method: HttpMethod, path: string): Obj {
  const out = clone(doc) as Obj;
  const paths = out['paths'];
  if (!isObj(paths) || !isObj(paths[path])) return out;
  const item = paths[path] as Obj;
  delete item[method];
  if (!Object.keys(item).some((k) => METHODS_ALL.includes(k))) delete paths[path];
  return out;
}

export function newOperation(method: HttpMethod, path: string): OperationDraft {
  const params = [...path.matchAll(/\{([^}]+)\}/g)].map((m) => ({ name: m[1], in: 'path' as ParamIn, required: true, type: 'string' as const, format: '', description: '', enumValues: '', example: '' }));
  return {
    method,
    path,
    summary: '',
    description: '',
    operationId: '',
    tags: '',
    deprecated: false,
    params,
    requestBody: { kind: 'none' },
    requestRequired: false,
    responses: [{ status: method === 'post' ? '201' : method === 'delete' ? '204' : '200', description: 'Sucesso', body: { kind: 'none' } }],
    security: null,
  };
}

// ---------- Segurança ----------

export type SecurityPreset = 'bearer' | 'apiKey' | 'basic' | 'oauth2';

export const SECURITY_PRESETS: Record<SecurityPreset, { name: string; scheme: Obj }> = {
  bearer: { name: 'bearerAuth', scheme: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
  apiKey: { name: 'apiKeyAuth', scheme: { type: 'apiKey', in: 'header', name: 'X-API-Key' } },
  basic: { name: 'basicAuth', scheme: { type: 'http', scheme: 'basic' } },
  oauth2: {
    name: 'oauth2',
    scheme: { type: 'oauth2', flows: { clientCredentials: { tokenUrl: 'https://auth.example.com/oauth/token', scopes: { 'pedidos:ler': 'Ler pedidos', 'pedidos:escrever': 'Criar e alterar pedidos' } } } },
  },
};

export function securitySchemeNames(doc: JsonValue): string[] {
  return isObj(doc) && isObj(doc['components']) && isObj(doc['components']['securitySchemes']) ? Object.keys(doc['components']['securitySchemes']) : [];
}

export function addSecurityScheme(doc: JsonValue, preset: SecurityPreset, global: boolean): Obj {
  const out = clone(doc) as Obj;
  out['components'] = isObj(out['components']) ? out['components'] : {};
  const comps = out['components'] as Obj;
  comps['securitySchemes'] = isObj(comps['securitySchemes']) ? comps['securitySchemes'] : {};
  const p = SECURITY_PRESETS[preset];
  (comps['securitySchemes'] as Obj)[p.name] = clone(p.scheme);
  if (global) {
    const list = Array.isArray(out['security']) ? out['security'] : [];
    if (!list.some((r) => isObj(r) && p.name in r)) out['security'] = [...list, { [p.name]: [] }];
  }
  return out;
}

export function removeSecurityScheme(doc: JsonValue, name: string): Obj {
  let out = clone(doc) as Obj;
  const comps = out['components'];
  if (isObj(comps) && isObj(comps['securitySchemes'])) delete comps['securitySchemes'][name];
  // remove dos requisitos (documento e operações)
  const strip = (v: JsonValue): JsonValue => {
    if (Array.isArray(v)) return v.map(strip);
    if (!isObj(v)) return v;
    const o: Obj = {};
    for (const [k, x] of Object.entries(v)) o[k] = k === 'security' && Array.isArray(x) ? x.filter((r) => !(isObj(r) && name in r)) : strip(x);
    return o;
  };
  out = strip(out) as Obj;
  if (Array.isArray(out['security']) && !out['security'].length) delete out['security'];
  return out;
}
