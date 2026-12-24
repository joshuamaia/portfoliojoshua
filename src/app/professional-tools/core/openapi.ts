import { JsonValue } from './json';
import { SchemaError, resolvePointer, validateSchema } from './json-schema';
import { Rng, seededRng, uuidV4 } from './random';

/**
 * OpenAPI 3.0.x e 3.1.x: validação estrutural (regras da especificação que não dependem de um
 * meta-schema completo), lista de endpoints, geração de exemplos a partir de schemas, validação de
 * payloads, simulação local de respostas e geração de código. Só referências locais (#/...) são
 * resolvidas; referências remotas nunca são baixadas.
 */

export type Obj = { [key: string]: JsonValue };
export const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'] as const;
export type HttpMethod = (typeof HTTP_METHODS)[number];
const ALL_METHODS = [...HTTP_METHODS, 'trace'];
export const PARAM_LOCATIONS = ['path', 'query', 'header', 'cookie'] as const;
export type ParamIn = (typeof PARAM_LOCATIONS)[number];

export const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): v is string => typeof v === 'string';

export type OpenApiVersion = '3.0' | '3.1';

export type IssueCode =
  | 'not-object'
  | 'swagger2'
  | 'no-openapi'
  | 'version'
  | 'info'
  | 'info-title'
  | 'info-version'
  | 'no-paths'
  | 'path-slash'
  | 'path-duplicate-template'
  | 'path-param-undeclared'
  | 'path-param-not-required'
  | 'path-param-unused'
  | 'operation-not-object'
  | 'no-responses'
  | 'status-code'
  | 'response-description'
  | 'operation-id-duplicate'
  | 'param-name'
  | 'param-in'
  | 'param-duplicate'
  | 'param-schema-content'
  | 'request-body-content'
  | 'ref-missing'
  | 'ref-remote'
  | 'security-undefined'
  | 'security-scheme-type'
  | 'component-name'
  | 'tag-undeclared'
  | 'server-url';

export interface Issue {
  severity: 'error' | 'warning' | 'info';
  code: IssueCode;
  /** caminho no documento (JSON Pointer sem o #) */
  path: string;
  params?: Record<string, string>;
}

const ptr = (...parts: (string | number)[]) => '/' + parts.map((p) => String(p).replace(/~/g, '~0').replace(/\//g, '~1')).join('/');

/** Resolve $ref locais (com proteção contra ciclos); devolve o próprio nó quando não é referência */
export function deref(doc: JsonValue, node: JsonValue | undefined, seen = new Set<string>()): JsonValue | undefined {
  let cur = node;
  while (isObj(cur) && str(cur['$ref'])) {
    const ref = cur['$ref'];
    if (seen.has(ref) || !ref.startsWith('#')) return undefined;
    seen.add(ref);
    cur = resolvePointer(doc, ref);
  }
  return cur;
}

export function detectVersion(doc: JsonValue): OpenApiVersion | null {
  if (!isObj(doc) || !str(doc['openapi'])) return null;
  const m = /^3\.([01])\.\d+$/.exec(doc['openapi']);
  return m ? (m[1] === '0' ? '3.0' : '3.1') : null;
}

export function validateOpenApi(doc: JsonValue): { version: OpenApiVersion | null; issues: Issue[] } {
  const issues: Issue[] = [];
  const add = (severity: Issue['severity'], code: IssueCode, path: string, params?: Record<string, string>) => issues.push({ severity, code, path, params });
  if (!isObj(doc)) {
    add('error', 'not-object', '');
    return { version: null, issues };
  }
  if ('swagger' in doc) {
    add('error', 'swagger2', '/swagger', { version: String(doc['swagger']) });
    return { version: null, issues };
  }
  if (!str(doc['openapi'])) {
    add('error', 'no-openapi', '/openapi');
    return { version: null, issues };
  }
  const version = detectVersion(doc);
  if (!version) add('error', 'version', '/openapi', { version: doc['openapi'] });

  const info = doc['info'];
  if (!isObj(info)) add('error', 'info', '/info');
  else {
    if (!str(info['title'])) add('error', 'info-title', '/info/title');
    if (!str(info['version'])) add('error', 'info-version', '/info/version');
  }
  if (Array.isArray(doc['servers'])) {
    doc['servers'].forEach((s, i) => {
      if (!isObj(s) || !str(s['url'])) add('error', 'server-url', ptr('servers', i));
    });
  }

  // referências locais em qualquer lugar do documento
  const walk = (v: JsonValue, path: string, depth: number) => {
    if (depth > 200) return;
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}/${i}`, depth + 1));
    else if (isObj(v)) {
      if (str(v['$ref'])) {
        const ref = v['$ref'];
        if (!ref.startsWith('#')) add('warning', 'ref-remote', `${path}/$ref`, { ref });
        else if (resolvePointer(doc, ref) === undefined) add('error', 'ref-missing', `${path}/$ref`, { ref });
      }
      for (const [k, x] of Object.entries(v)) if (k !== 'example' && k !== 'examples') walk(x, `${path}/${k.replace(/~/g, '~0').replace(/\//g, '~1')}`, depth + 1);
    }
  };
  walk(doc, '', 0);

  const comps = doc['components'];
  if (isObj(comps)) {
    for (const [section, entries] of Object.entries(comps)) {
      if (!isObj(entries)) continue;
      for (const name of Object.keys(entries)) if (!/^[a-zA-Z0-9.\-_]+$/.test(name)) add('error', 'component-name', ptr('components', section, name), { name });
    }
  }
  const schemes = isObj(comps) && isObj(comps['securitySchemes']) ? comps['securitySchemes'] : {};
  for (const [name, s] of Object.entries(schemes)) {
    const sc = deref(doc, s);
    if (isObj(sc) && !['apiKey', 'http', 'oauth2', 'openIdConnect', 'mutualTLS'].includes(String(sc['type']))) add('error', 'security-scheme-type', ptr('components', 'securitySchemes', name), { name });
  }
  const checkSecurity = (sec: JsonValue | undefined, path: string) => {
    if (!Array.isArray(sec)) return;
    sec.forEach((req, i) => {
      if (isObj(req)) for (const name of Object.keys(req)) if (!(name in schemes)) add('error', 'security-undefined', `${path}/${i}`, { name });
    });
  };
  checkSecurity(doc['security'], '/security');

  const declaredTags = new Set(Array.isArray(doc['tags']) ? doc['tags'].filter(isObj).map((t) => String(t['name'])) : []);
  const paths = doc['paths'];
  if (!isObj(paths)) {
    // 3.1: paths é opcional se houver components ou webhooks
    if (version !== '3.1' || !(isObj(doc['components']) || isObj(doc['webhooks']))) add('error', 'no-paths', '/paths');
    return { version, issues };
  }
  const opIds = new Map<string, string>();
  const templates = new Map<string, string>();
  for (const [p, item0] of Object.entries(paths)) {
    const pPath = ptr('paths', p);
    if (!p.startsWith('/')) add('error', 'path-slash', pPath, { path: p });
    // /a/{id} e /a/{x} são o mesmo caminho para o roteamento
    const tpl = p.replace(/\{[^}]+\}/g, '{}');
    if (templates.has(tpl)) add('error', 'path-duplicate-template', pPath, { path: p, other: templates.get(tpl)! });
    else templates.set(tpl, p);
    const item = deref(doc, item0);
    if (!isObj(item)) continue;
    const templateNames = [...p.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
    const common = paramsOf(doc, item['parameters']);
    for (const method of ALL_METHODS) {
      if (!(method in item)) continue;
      const op = item[method];
      const oPath = `${pPath}/${method}`;
      if (!isObj(op)) {
        add('error', 'operation-not-object', oPath);
        continue;
      }
      if (str(op['operationId'])) {
        const prev = opIds.get(op['operationId']);
        if (prev) add('error', 'operation-id-duplicate', `${oPath}/operationId`, { id: op['operationId'], other: prev });
        else opIds.set(op['operationId'], `${method.toUpperCase()} ${p}`);
      }
      if (Array.isArray(op['tags'])) for (const t of op['tags']) if (str(t) && declaredTags.size && !declaredTags.has(t)) add('info', 'tag-undeclared', `${oPath}/tags`, { tag: t });
      // parâmetros: os da operação substituem os do caminho com mesmo nome+local
      const own = paramsOf(doc, op['parameters']);
      const seen = new Set<string>();
      own.forEach(({ param, index }) => {
        const pp = `${oPath}/parameters/${index}`;
        if (!str(param['name'])) add('error', 'param-name', pp);
        if (!PARAM_LOCATIONS.includes(param['in'] as ParamIn)) add('error', 'param-in', pp, { in: String(param['in']) });
        const key = `${param['in']}:${param['name']}`;
        if (seen.has(key)) add('error', 'param-duplicate', pp, { name: String(param['name']), in: String(param['in']) });
        seen.add(key);
        if (('schema' in param) === ('content' in param)) add('error', 'param-schema-content', pp, { name: String(param['name']) });
        if (param['in'] === 'path' && param['required'] !== true) add('error', 'path-param-not-required', pp, { name: String(param['name']) });
      });
      common.forEach(({ param, index }) => {
        if (param['in'] === 'path' && param['required'] !== true) add('error', 'path-param-not-required', `${pPath}/parameters/${index}`, { name: String(param['name']) });
      });
      const effective = [...own.map((x) => x.param), ...common.map((x) => x.param).filter((c) => !own.some((o) => o.param['in'] === c['in'] && o.param['name'] === c['name']))];
      const pathParams = effective.filter((x) => x['in'] === 'path').map((x) => String(x['name']));
      for (const n of templateNames) if (!pathParams.includes(n)) add('error', 'path-param-undeclared', oPath, { name: n, path: p });
      for (const n of pathParams) if (!templateNames.includes(n)) add('error', 'path-param-unused', oPath, { name: n, path: p });
      if ('requestBody' in op) {
        const rb = deref(doc, op['requestBody']);
        if (isObj(rb) && !isObj(rb['content'])) add('error', 'request-body-content', `${oPath}/requestBody`);
      }
      const responses = op['responses'];
      if (!isObj(responses) || !Object.keys(responses).length) {
        if (version !== '3.1' || 'responses' in op) add('error', 'no-responses', `${oPath}/responses`);
      } else {
        for (const [code, r0] of Object.entries(responses)) {
          if (code !== 'default' && !/^[1-5](?:\d\d|XX)$/.test(code)) add('error', 'status-code', `${oPath}/responses/${code}`, { code });
          const r = deref(doc, r0);
          if (isObj(r) && !str(r['description'])) add('error', 'response-description', `${oPath}/responses/${code}`, { code });
        }
      }
      checkSecurity(op['security'], `${oPath}/security`);
    }
  }
  return { version, issues };
}

function paramsOf(doc: JsonValue, list: JsonValue | undefined): { param: Obj; index: number }[] {
  if (!Array.isArray(list)) return [];
  return list.map((p, index) => ({ param: deref(doc, p), index })).filter((x): x is { param: Obj; index: number } => isObj(x.param));
}

// ---------- Endpoints ----------

export interface Endpoint {
  method: HttpMethod;
  path: string;
  operationId: string | null;
  summary: string;
  tags: string[];
  deprecated: boolean;
}

export function listEndpoints(doc: JsonValue): Endpoint[] {
  const out: Endpoint[] = [];
  if (!isObj(doc) || !isObj(doc['paths'])) return out;
  for (const [path, item0] of Object.entries(doc['paths'])) {
    const item = deref(doc, item0);
    if (!isObj(item)) continue;
    for (const method of HTTP_METHODS) {
      const op = item[method];
      if (!isObj(op)) continue;
      out.push({
        method,
        path,
        operationId: str(op['operationId']) ? op['operationId'] : null,
        summary: str(op['summary']) ? op['summary'] : '',
        tags: Array.isArray(op['tags']) ? op['tags'].filter(str) : [],
        deprecated: op['deprecated'] === true,
      });
    }
  }
  return out;
}

export function operationOf(doc: JsonValue, method: string, path: string): Obj | null {
  if (!isObj(doc) || !isObj(doc['paths'])) return null;
  const item = deref(doc, doc['paths'][path]);
  return isObj(item) && isObj(item[method]) ? item[method] : null;
}

/** Parâmetros efetivos de uma operação (do caminho + da operação, já resolvidos) */
export function effectiveParams(doc: JsonValue, method: string, path: string): Obj[] {
  if (!isObj(doc) || !isObj(doc['paths'])) return [];
  const item = deref(doc, doc['paths'][path]);
  if (!isObj(item)) return [];
  const op = isObj(item[method]) ? item[method] : {};
  const own = paramsOf(doc, op['parameters']).map((x) => x.param);
  const common = paramsOf(doc, item['parameters']).map((x) => x.param);
  return [...own, ...common.filter((c) => !own.some((o) => o['in'] === c['in'] && o['name'] === c['name']))];
}

export function jsonMedia(content: JsonValue | undefined): { type: string; media: Obj } | null {
  if (!isObj(content)) return null;
  const keys = Object.keys(content);
  const key = keys.find((k) => /^application\/(?:[\w.+-]+\+)?json\b/i.test(k)) ?? keys.find((k) => k === '*/*') ?? keys[0];
  return key && isObj(content[key]) ? { type: key, media: content[key] as Obj } : null;
}

// ---------- Exemplos a partir de schemas ----------

export interface ExampleOptions {
  seed: string;
  /** inclui propriedades opcionais */
  optional: boolean;
  /** usa example/examples/default declarados antes de gerar */
  useDeclared: boolean;
  /** request omite readOnly; response omite writeOnly */
  direction?: 'request' | 'response';
}

const MAX_EXAMPLE_DEPTH = 10;

export function exampleFromSchema(doc: JsonValue, schema: JsonValue | undefined, o: ExampleOptions, rng: Rng = seededRng(o.seed), depth = 0, refs: string[] = []): JsonValue {
  if (depth > MAX_EXAMPLE_DEPTH) return null;
  if (isObj(schema) && str(schema['$ref'])) {
    const ref = schema['$ref'];
    // ciclo (Categoria.pai → Categoria): corta com null
    if (refs.includes(ref)) return null;
    return exampleFromSchema(doc, resolvePointer(doc, ref), o, rng, depth + 1, [...refs, ref]);
  }
  if (schema === true || schema === undefined) return 'valor';
  if (!isObj(schema)) return null;
  const s = schema;
  if (o.useDeclared) {
    if ('example' in s) return s['example'];
    if (Array.isArray(s['examples']) && s['examples'].length) return s['examples'][0];
    if ('default' in s) return s['default'];
  }
  if ('const' in s) return s['const'];
  if (Array.isArray(s['enum']) && s['enum'].length) return s['enum'][rng.int(0, s['enum'].length - 1)];
  if (Array.isArray(s['allOf'])) {
    let merged: Obj = {};
    for (const part of s['allOf']) {
      const v = exampleFromSchema(doc, part, o, rng, depth + 1, refs);
      if (isObj(v)) merged = { ...merged, ...v };
    }
    const rest = { ...s };
    delete rest['allOf'];
    const own = Object.keys(rest).some((k) => ['properties', 'type'].includes(k)) ? exampleFromSchema(doc, rest, o, rng, depth + 1, refs) : null;
    return isObj(own) ? { ...merged, ...own } : merged;
  }
  for (const k of ['oneOf', 'anyOf']) if (Array.isArray(s[k]) && s[k].length) return exampleFromSchema(doc, s[k][0], o, rng, depth + 1, refs);
  let type = s['type'];
  if (Array.isArray(type)) type = type.find((t) => t !== 'null') ?? 'null';
  if (!str(type)) type = isObj(s['properties']) ? 'object' : 'items' in s ? 'array' : 'string';
  const num = (k: string) => (typeof s[k] === 'number' ? (s[k] as number) : undefined);
  switch (type) {
    case 'null':
      return null;
    case 'boolean':
      return rng.bool();
    case 'integer': {
      const min = num('minimum') ?? (num('exclusiveMinimum') !== undefined ? num('exclusiveMinimum')! + 1 : 1);
      const max = num('maximum') ?? (num('exclusiveMaximum') !== undefined ? num('exclusiveMaximum')! - 1 : Math.max(min, 1000));
      const mult = num('multipleOf') ?? 1;
      const v = rng.int(Math.ceil(min / mult), Math.floor(Math.max(min, max) / mult)) * mult;
      return v;
    }
    case 'number': {
      const min = num('minimum') ?? num('exclusiveMinimum') ?? 0;
      const max = num('maximum') ?? num('exclusiveMaximum') ?? Math.max(min, 1000);
      return Math.round((min + rng.next() * (max - min)) * 100) / 100;
    }
    case 'array': {
      const min = num('minItems') ?? 1;
      const max = Math.min(num('maxItems') ?? Math.max(min, 2), min + 3);
      const n = Math.max(min, Math.min(max, 2));
      return Array.from({ length: n }, () => exampleFromSchema(doc, s['items'] as JsonValue, o, rng, depth + 1, refs));
    }
    case 'object': {
      const out: Obj = {};
      const props = isObj(s['properties']) ? s['properties'] : {};
      const req = Array.isArray(s['required']) ? s['required'].filter(str) : [];
      const skipped = new Set<string>();
      for (const [k, ps] of Object.entries(props)) {
        if (!o.optional && !req.includes(k)) continue;
        const target = deref(doc, ps);
        if (isObj(target) && ((o.direction === 'request' && target['readOnly'] === true) || (o.direction === 'response' && target['writeOnly'] === true))) {
          skipped.add(k);
          continue;
        }
        out[k] = exampleFromSchema(doc, ps, o, rng, depth + 1, refs);
      }
      // obrigatórias sem definição em properties
      for (const k of req) if (!(k in out) && !skipped.has(k)) out[k] = 'valor';
      return out;
    }
    default:
      return stringExample(s, rng);
  }
}

function stringExample(s: Obj, rng: Rng): string {
  const fmt = str(s['format']) ? s['format'] : '';
  const base = new Date(Date.UTC(2026, 0, 1) + rng.int(0, 364) * 86_400_000 + rng.int(0, 86_399) * 1000);
  const byFormat: Record<string, () => string> = {
    'date-time': () => base.toISOString().replace('.000', ''),
    date: () => base.toISOString().slice(0, 10),
    time: () => base.toISOString().slice(11, 19) + 'Z',
    email: () => `usuario${rng.int(1, 999)}@example.com`,
    uuid: () => uuidV4(rng),
    uri: () => `https://api.example.com/recursos/${rng.int(1, 999)}`,
    url: () => `https://www.example.com/${rng.int(1, 999)}`,
    hostname: () => 'api.example.com',
    ipv4: () => `192.0.2.${rng.int(1, 254)}`,
    ipv6: () => `2001:db8::${rng.int(1, 9999).toString(16)}`,
    byte: () => 'ZXhlbXBsbw==',
    password: () => '********',
  };
  let v = byFormat[fmt]?.() ?? '';
  if (!v) {
    const words = ['exemplo', 'teste', 'valor', 'item', 'demo', 'amostra'];
    v = `${words[rng.int(0, words.length - 1)]}-${rng.int(1, 999)}`;
  }
  const min = typeof s['minLength'] === 'number' ? s['minLength'] : 0;
  const max = typeof s['maxLength'] === 'number' ? s['maxLength'] : Infinity;
  if (v.length < min) v = v.padEnd(min, 'x');
  if (v.length > max) v = v.slice(0, max);
  return v;
}

// ---------- Validação de payloads ----------

export interface PayloadProblem {
  kind: 'missing-required' | 'unknown-property' | 'type' | 'other';
  path: string;
  error: SchemaError;
}

export function validatePayload(doc: JsonValue, schema: JsonValue, payload: JsonValue): { valid: boolean; problems: PayloadProblem[]; unsupported: string[] } {
  const r = validateSchema(schema as boolean | Obj, payload, doc);
  return {
    valid: r.valid,
    unsupported: r.unsupported,
    problems: r.errors.map((e) => ({
      kind: e.keyword === 'required' ? 'missing-required' : e.keyword === 'additionalProperties' ? 'unknown-property' : e.keyword === 'type' ? 'type' : 'other',
      path: e.path,
      error: e,
    })),
  };
}

// ---------- Mock local ----------

export interface MockRequest {
  method: HttpMethod;
  path: string;
  params: Record<string, string>;
  headers: Record<string, string>;
  body: string;
}

export interface MockOptions {
  status: string | 'auto';
  validate: boolean;
  /** probabilidade (0–1) de falha simulada */
  failRate: number;
  seed: string;
  optional: boolean;
}

export interface MockLog {
  level: 'info' | 'warn' | 'error';
  code: string;
  params?: Record<string, string>;
}

export interface MockResponse {
  status: number;
  statusLabel: string;
  headers: Record<string, string>;
  body: JsonValue | null;
  logs: MockLog[];
  /** falha de rede simulada (sem resposta) */
  networkError: boolean;
}

/** Converte o texto de um parâmetro para o tipo do schema, para validar */
export function coerceParam(value: string, schema: JsonValue | undefined, doc: JsonValue): JsonValue {
  const s = deref(doc, schema);
  const t = isObj(s) ? s['type'] : undefined;
  const type = Array.isArray(t) ? t.find((x) => x !== 'null') : t;
  if ((type === 'integer' || type === 'number') && value.trim() !== '' && !Number.isNaN(Number(value))) return Number(value);
  if (type === 'boolean' && (value === 'true' || value === 'false')) return value === 'true';
  if (type === 'array') return value.split(',').map((x) => coerceParam(x.trim(), isObj(s) ? s['items'] : undefined, doc));
  return value;
}

const STATUS_TEXT: Record<number, string> = { 200: 'OK', 201: 'Created', 202: 'Accepted', 204: 'No Content', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 409: 'Conflict', 415: 'Unsupported Media Type', 422: 'Unprocessable Content', 429: 'Too Many Requests', 500: 'Internal Server Error', 503: 'Service Unavailable' };

export function simulate(doc: JsonValue, req: MockRequest, o: MockOptions, rng: Rng = seededRng(o.seed)): MockResponse {
  const logs: MockLog[] = [];
  const log = (level: MockLog['level'], code: string, params?: Record<string, string>) => logs.push({ level, code, params });
  const op = operationOf(doc, req.method, req.path);
  const respond = (status: number, body: JsonValue | null, extra: Record<string, string> = {}): MockResponse => ({
    status,
    statusLabel: STATUS_TEXT[status] ?? '',
    headers: { ...(body !== null ? { 'content-type': status >= 400 && !extra['content-type'] ? 'application/problem+json' : 'application/json' } : {}), 'x-mock': 'local', ...extra },
    body,
    logs,
    networkError: false,
  });
  log('info', 'received', { method: req.method.toUpperCase(), path: req.path });
  if (!op) {
    log('error', 'no-operation');
    return respond(404, { type: 'about:blank', title: 'Not Found', status: 404 });
  }
  if (o.failRate > 0 && rng.next() < o.failRate) {
    const kind = rng.int(0, 2);
    if (kind === 0) {
      log('error', 'simulated-network');
      return { status: 0, statusLabel: '', headers: {}, body: null, logs, networkError: true };
    }
    const status = kind === 1 ? 500 : 503;
    log('error', 'simulated-failure', { status: String(status) });
    return respond(status, { type: 'about:blank', title: STATUS_TEXT[status], status, detail: 'Falha simulada localmente.' }, status === 503 ? { 'retry-after': '5' } : {});
  }
  if (o.validate) {
    const errors: string[] = [];
    for (const p of effectiveParams(doc, req.method, req.path)) {
      const name = String(p['name']);
      const loc = String(p['in']);
      const key = `${loc}:${loc === 'header' ? name.toLowerCase() : name}`;
      const raw = req.params[key] ?? (loc === 'header' ? req.headers[name.toLowerCase()] : undefined);
      if (raw === undefined || raw === '') {
        if (p['required'] === true) {
          errors.push(`${loc} ${name}: required`);
          log('warn', 'param-missing', { name, in: loc });
        }
        continue;
      }
      if (p['schema'] !== undefined) {
        const r = validatePayload(doc, p['schema'], coerceParam(raw, p['schema'], doc));
        if (!r.valid) {
          errors.push(`${loc} ${name}: ${r.problems[0].error.keyword}`);
          log('warn', 'param-invalid', { name, in: loc, keyword: r.problems[0].error.keyword });
        }
      }
    }
    // segurança declarada: confere apenas a presença da credencial (nada é validado de verdade)
    const sec = Array.isArray(op['security']) ? op['security'] : isObj(doc) && Array.isArray(doc['security']) ? doc['security'] : [];
    if (sec.length && !sec.some((r) => isObj(r) && !Object.keys(r).length)) {
      const schemes = isObj(doc) && isObj(doc['components']) && isObj(doc['components']['securitySchemes']) ? doc['components']['securitySchemes'] : {};
      const satisfied = sec.some((r) => isObj(r) && Object.keys(r).every((name) => credentialPresent(deref(doc, schemes[name]), req)));
      if (!satisfied) {
        log('warn', 'auth-missing');
        return respond(401, { type: 'about:blank', title: 'Unauthorized', status: 401, detail: 'Credencial ausente (verificação simulada: só a presença é conferida).' }, { 'www-authenticate': 'Bearer' });
      }
    }
    const rb = deref(doc, op['requestBody']);
    if (isObj(rb)) {
      const media = jsonMedia(rb['content']);
      if (!req.body.trim()) {
        if (rb['required'] === true) {
          errors.push('body: required');
          log('warn', 'body-missing');
        }
      } else if (media && /json/i.test(media.type)) {
        let body: JsonValue;
        try {
          body = JSON.parse(req.body) as JsonValue;
        } catch {
          log('warn', 'body-not-json');
          return respond(400, { type: 'about:blank', title: 'Bad Request', status: 400, detail: 'Corpo não é JSON válido.' });
        }
        if (media.media['schema'] !== undefined) {
          const r = validatePayload(doc, media.media['schema'], body);
          for (const p of r.problems.slice(0, 20)) errors.push(`body${p.path.slice(1)}: ${p.error.keyword}`);
          if (!r.valid) log('warn', 'body-invalid', { count: String(r.problems.length) });
        }
      }
    }
    if (errors.length) {
      log('info', 'responded', { status: '400' });
      return respond(400, { type: 'about:blank', title: 'Bad Request', status: 400, errors });
    }
    log('info', 'request-valid');
  }
  const responses = isObj(op['responses']) ? op['responses'] : {};
  const codes = Object.keys(responses);
  let code = o.status;
  if (code === 'auto' || !(code in responses)) code = codes.find((c) => /^2/.test(c)) ?? codes.find((c) => c === 'default') ?? codes[0] ?? '200';
  const status = code === 'default' ? 200 : /XX$/.test(code) ? Number(code[0]) * 100 : Number(code);
  const r = deref(doc, responses[code]);
  const media = isObj(r) ? jsonMedia(r['content']) : null;
  let body: JsonValue | null = null;
  if (media) {
    const ex = media.media['example'] ?? (isObj(media.media['examples']) ? deref(doc, Object.values(media.media['examples'])[0]) : undefined);
    body = ex !== undefined ? (isObj(ex) && 'value' in ex && isObj(media.media['examples']) ? ex['value'] : ex) : exampleFromSchema(doc, media.media['schema'], { seed: o.seed, optional: o.optional, useDeclared: true, direction: 'response' }, rng);
    log('info', ex !== undefined ? 'example-declared' : 'example-generated');
  }
  log('info', 'responded', { status: String(status) });
  const headers: Record<string, string> = {};
  if (media) headers['content-type'] = media.type;
  return { ...respond(status, status === 204 ? null : body, headers), statusLabel: STATUS_TEXT[status] ?? (isObj(r) && str(r['description']) ? r['description'] : '') };
}

function credentialPresent(scheme: JsonValue | undefined, req: MockRequest): boolean {
  if (!isObj(scheme)) return false;
  const h = (n: string) => req.headers[n.toLowerCase()] ?? req.params[`header:${n.toLowerCase()}`];
  if (scheme['type'] === 'apiKey') {
    const name = String(scheme['name']);
    if (scheme['in'] === 'header') return !!h(name);
    if (scheme['in'] === 'query') return !!req.params[`query:${name}`];
    return !!req.params[`cookie:${name}`];
  }
  const auth = h('authorization') ?? '';
  if (scheme['type'] === 'http') {
    const m = /^(\S+)\s+\S/.exec(auth);
    return !!m && m[1].toLowerCase() === String(scheme['scheme'] ?? 'bearer').toLowerCase();
  }
  return /^Bearer\s+\S/i.test(auth);
}

/**
 * Credencial fictícia que satisfaz o primeiro requisito de segurança da operação
 * (usada só para preencher o mock e os exemplos de código).
 */
export function sampleCredential(doc: JsonValue, method: string, path: string): { header?: [string, string]; param?: [string, string] } | null {
  const op = operationOf(doc, method, path);
  if (!op) return null;
  const sec = Array.isArray(op['security']) ? op['security'] : isObj(doc) && Array.isArray(doc['security']) ? doc['security'] : [];
  const first = sec.find((r) => isObj(r));
  if (!isObj(first) || !Object.keys(first).length) return null;
  const schemes = isObj(doc) && isObj(doc['components']) && isObj(doc['components']['securitySchemes']) ? doc['components']['securitySchemes'] : {};
  const sc = deref(doc, schemes[Object.keys(first)[0]]);
  if (!isObj(sc)) return null;
  if (sc['type'] === 'apiKey') {
    const name = String(sc['name'] ?? 'X-API-Key');
    if (sc['in'] === 'header') return { header: [name, 'chave-de-teste'] };
    return { param: [`${sc['in'] === 'cookie' ? 'cookie' : 'query'}:${name}`, 'chave-de-teste'] };
  }
  if (sc['type'] === 'http') {
    const scheme = String(sc['scheme'] ?? 'bearer').toLowerCase();
    // "usuario:senha" em Base64 — credencial fictícia
    if (scheme === 'basic') return { header: ['Authorization', 'Basic dXN1YXJpbzpzZW5oYQ=='] };
    return { header: ['Authorization', `${scheme === 'bearer' ? 'Bearer' : String(sc['scheme'])} token-de-teste`] };
  }
  return { header: ['Authorization', 'Bearer token-de-teste'] };
}

/** Acrescenta Content-Type quando há corpo e o cabeçalho não foi informado */
function withContentType(req: MockRequest): [string, string][] {
  const headers = Object.entries(req.headers).filter(([, v]) => v);
  if (req.body.trim() && !headers.some(([k]) => k.toLowerCase() === 'content-type')) headers.unshift(['content-type', 'application/json']);
  return headers;
}

// ---------- Geração de código ----------

const tsIdent = (s: string) => (/^[A-Za-z_$][\w$]*$/.test(s) ? s : JSON.stringify(s));
export const typeName = (s: string) => s.replace(/[^A-Za-z0-9]+(.)?/g, (_, c: string | undefined) => (c ? c.toUpperCase() : '')).replace(/^./, (c) => c.toUpperCase()) || 'Schema';

function refName(ref: string): string {
  return typeName(ref.split('/').pop() ?? 'Schema');
}

/** JSON Schema → tipo TypeScript (objetos aninhados ficam inline) */
export function tsType(doc: JsonValue, schema: JsonValue | undefined, indent = '', depth = 0): string {
  if (!isObj(schema) || depth > 8) return 'unknown';
  if (str(schema['$ref'])) return refName(schema['$ref']);
  if (Array.isArray(schema['enum'])) return schema['enum'].map((v) => JSON.stringify(v)).join(' | ');
  if ('const' in schema) return JSON.stringify(schema['const']);
  for (const k of ['oneOf', 'anyOf']) if (Array.isArray(schema[k])) return schema[k].map((x) => tsType(doc, x, indent, depth + 1)).join(' | ');
  if (Array.isArray(schema['allOf'])) return schema['allOf'].map((x) => tsType(doc, x, indent, depth + 1)).join(' & ');
  const types = Array.isArray(schema['type']) ? schema['type'] : [schema['type'] ?? (isObj(schema['properties']) ? 'object' : 'unknown')];
  const nullable = schema['nullable'] === true || types.includes('null');
  const parts = types
    .filter((t) => t !== 'null')
    .map((t) => {
      switch (t) {
        case 'string':
          return 'string';
        case 'integer':
        case 'number':
          return 'number';
        case 'boolean':
          return 'boolean';
        case 'array': {
          const inner = tsType(doc, schema['items'], indent, depth + 1);
          return /[|&]/.test(inner) ? `(${inner})[]` : `${inner}[]`;
        }
        case 'object': {
          const props = isObj(schema['properties']) ? schema['properties'] : {};
          const req = Array.isArray(schema['required']) ? schema['required'] : [];
          const lines = Object.entries(props).map(([k, v]) => `${indent}  ${tsIdent(k)}${req.includes(k) ? '' : '?'}: ${tsType(doc, v, indent + '  ', depth + 1)};`);
          if (schema['additionalProperties'] === true || isObj(schema['additionalProperties'])) lines.push(`${indent}  [key: string]: ${isObj(schema['additionalProperties']) ? tsType(doc, schema['additionalProperties'], indent + '  ', depth + 1) : 'unknown'};`);
          return lines.length ? `{\n${lines.join('\n')}\n${indent}}` : 'Record<string, unknown>';
        }
        default:
          return 'unknown';
      }
    });
  if (nullable) parts.push('null');
  return parts.join(' | ') || 'unknown';
}

export function toTypeScriptModels(doc: JsonValue): string {
  const schemas = isObj(doc) && isObj(doc['components']) && isObj(doc['components']['schemas']) ? doc['components']['schemas'] : {};
  return Object.entries(schemas)
    .map(([name, s]) => {
      const t = tsType(doc, s);
      const desc = isObj(s) && str(s['description']) ? `/** ${s['description'].replace(/\*\//g, '* /')} */\n` : '';
      return t.startsWith('{') ? `${desc}export interface ${typeName(name)} ${t}\n` : `${desc}export type ${typeName(name)} = ${t};\n`;
    })
    .join('\n');
}

function javaType(doc: JsonValue, schema: JsonValue | undefined, nested: string[], hint: string): string {
  if (!isObj(schema)) return 'Object';
  if (str(schema['$ref'])) return refName(schema['$ref']);
  const t = Array.isArray(schema['type']) ? schema['type'].find((x) => x !== 'null') : schema['type'];
  const fmt = schema['format'];
  switch (t) {
    case 'string':
      if (Array.isArray(schema['enum'])) return 'String';
      return fmt === 'date-time' ? 'java.time.OffsetDateTime' : fmt === 'date' ? 'java.time.LocalDate' : fmt === 'uuid' ? 'java.util.UUID' : 'String';
    case 'integer':
      return fmt === 'int64' ? 'Long' : 'Integer';
    case 'number':
      return fmt === 'float' ? 'Float' : fmt === 'double' ? 'Double' : 'java.math.BigDecimal';
    case 'boolean':
      return 'Boolean';
    case 'array':
      return `java.util.List<${javaType(doc, schema['items'], nested, hint + 'Item')}>`;
    case 'object':
      if (isObj(schema['properties'])) {
        nested.push(javaRecord(doc, hint, schema, nested));
        return hint;
      }
      return 'java.util.Map<String, Object>';
    default:
      return 'Object';
  }
}

const JAVA_RESERVED = new Set('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while record var yield'.split(' '));

function javaField(name: string): string {
  let n = name.replace(/[^A-Za-z0-9_]+(.)?/g, (_, c: string | undefined) => (c ? c.toUpperCase() : '')).replace(/^[A-Z]/, (c) => c.toLowerCase());
  if (!n || /^\d/.test(n)) n = '_' + n;
  return JAVA_RESERVED.has(n) ? n + '_' : n;
}

function javaRecord(doc: JsonValue, name: string, schema: Obj, nested: string[]): string {
  const props = isObj(schema['properties']) ? schema['properties'] : {};
  const req = Array.isArray(schema['required']) ? schema['required'] : [];
  const comps = Object.entries(props).map(([k, v]) => {
    const f = javaField(k);
    const ann = f !== k ? `@JsonProperty("${k}") ` : '';
    const notNull = req.includes(k) ? '@NotNull ' : '';
    return `    ${notNull}${ann}${javaType(doc, v, nested, typeName(name + '_' + k))} ${f}`;
  });
  return `public record ${name}(\n${comps.join(',\n')}\n) {}\n`;
}

export function toJavaDtos(doc: JsonValue): string {
  const schemas = isObj(doc) && isObj(doc['components']) && isObj(doc['components']['schemas']) ? doc['components']['schemas'] : {};
  const out: string[] = [];
  for (const [name, s0] of Object.entries(schemas)) {
    const s = deref(doc, s0);
    if (!isObj(s)) continue;
    const nested: string[] = [];
    if (Array.isArray(s['enum']) && s['enum'].every(str)) {
      out.push(`public enum ${typeName(name)} {\n    ${(s['enum'] as string[]).map((v) => `@JsonProperty("${v}") ${v.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^(\d)/, '_$1') || 'EMPTY'}`).join(',\n    ')}\n}\n`);
      continue;
    }
    const main = isObj(s['properties']) || s['type'] === 'object' ? javaRecord(doc, typeName(name), s, nested) : `// ${typeName(name)}: ${javaType(doc, s, nested, typeName(name))}\n`;
    out.push(...nested, main);
  }
  return `// Gerado localmente a partir do contrato. Requer Jackson (@JsonProperty) e Jakarta Validation (@NotNull).\nimport com.fasterxml.jackson.annotation.JsonProperty;\nimport jakarta.validation.constraints.NotNull;\n\n${out.join('\n')}`;
}

export function serverUrl(doc: JsonValue): string {
  const s = isObj(doc) && Array.isArray(doc['servers']) && isObj(doc['servers'][0]) ? doc['servers'][0] : null;
  let url = s && str(s['url']) ? s['url'] : 'https://api.example.com';
  // variáveis de servidor recebem o valor padrão
  if (s && isObj(s['variables'])) for (const [k, v] of Object.entries(s['variables'])) if (isObj(v) && str(v['default'])) url = url.replace(`{${k}}`, v['default']);
  return url.replace(/\/$/, '');
}

const shellQuote = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;

export function buildUrl(doc: JsonValue, req: MockRequest): string {
  let path = req.path.replace(/\{([^}]+)\}/g, (_, n: string) => encodeURIComponent(req.params[`path:${n}`] || `{${n}}`));
  const qs = Object.entries(req.params)
    .filter(([k, v]) => k.startsWith('query:') && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k.slice(6))}=${encodeURIComponent(v)}`);
  if (qs.length) path += '?' + qs.join('&');
  return serverUrl(doc) + path;
}

export function toCurl(doc: JsonValue, req: MockRequest): string {
  const lines = [`curl -X ${req.method.toUpperCase()} ${shellQuote(buildUrl(doc, req))}`];
  for (const [k, v] of withContentType(req)) lines.push(`  -H ${shellQuote(`${k}: ${v}`)}`);
  if (req.body.trim()) lines.push(`  --data-raw ${shellQuote(req.body.trim())}`);
  return lines.join(' \\\n');
}

export function toFetch(doc: JsonValue, req: MockRequest): string {
  const op = operationOf(doc, req.method, req.path);
  const fn = op && str(op['operationId']) ? javaField(op['operationId']) : `${req.method}${typeName(req.path)}`;
  const headers = withContentType(req);
  const body = req.body.trim();
  return `export async function ${fn}(): Promise<unknown> {
  const response = await fetch(${JSON.stringify(buildUrl(doc, req))}, {
    method: ${JSON.stringify(req.method.toUpperCase())},${headers.length ? `\n    headers: ${JSON.stringify(Object.fromEntries(headers), null, 2).replace(/\n/g, '\n    ')},` : ''}${body ? `\n    body: JSON.stringify(${body.replace(/\n/g, '\n    ')}),` : ''}
  });
  if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
  return ${req.method === 'head' ? 'null' : 'response.status === 204 ? null : response.json()'};
}
`;
}
