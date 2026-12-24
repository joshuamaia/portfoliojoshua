import { BROKEN_API, MINIMAL_31, ORDERS_API } from '../tools/api-contract/api-samples';
import { JsonValue } from './json';
import { Obj, effectiveParams, exampleFromSchema, isObj, listEndpoints, sampleCredential, simulate, toCurl, toFetch, toJavaDtos, toTypeScriptModels, tsType, validateOpenApi, validatePayload } from './openapi';
import { addSecurityScheme, countRefs, draftToSchema, emptyProp, newOperation, propToDraft, readOperation, readSchemaDraft, removeOperation, removeSchema, removeSecurityScheme, writeOperation, writeSchema } from './openapi-edit';

const codes = (doc: unknown) => validateOpenApi(doc as JsonValue).issues.map((i) => i.code);
const schemaOf = (name: string) => ({ $ref: `#/components/schemas/${name}` });

describe('OpenAPI — validação estrutural', () => {
  it('os exemplos 3.0 e 3.1 são válidos e a versão é detectada', () => {
    const a = validateOpenApi(ORDERS_API);
    expect<unknown>(a.version).toBe('3.0');
    expect<unknown>(a.issues.filter((i) => i.severity === 'error')).toEqual([]);
    const b = validateOpenApi(MINIMAL_31);
    expect<unknown>(b.version).toBe('3.1');
    expect<unknown>(b.issues).toEqual([]);
  });

  it('aponta os erros do contrato quebrado com caminho no documento', () => {
    const r = validateOpenApi(BROKEN_API);
    const c = r.issues.map((i) => i.code);
    for (const code of ['info-version', 'path-slash', 'path-param-not-required', 'ref-missing', 'response-description', 'status-code', 'security-undefined', 'operation-id-duplicate', 'no-responses', 'path-param-undeclared'] as const) expect<unknown>(c).withContext(code).toContain(code);
    const ref = r.issues.find((i) => i.code === 'ref-missing')!;
    expect<unknown>(ref.path).toBe('/paths/pedidos~1{id}/get/responses/200/content/application~1json/schema/$ref');
    expect<unknown>(ref.params?.['ref']).toBe('#/components/schemas/NaoExiste');
  });

  it('versões e formatos não suportados', () => {
    expect<unknown>(codes({ swagger: '2.0' })).toEqual(['swagger2']);
    expect<unknown>(codes({ openapi: '4.0.0', info: { title: 'a', version: '1' }, paths: {} })).toEqual(['version']);
    expect<unknown>(codes([])).toEqual(['not-object']);
    expect<unknown>(codes({ info: {} })).toEqual(['no-openapi']);
    // 3.1 sem paths, mas com components, é válido; 3.0 não
    expect<unknown>(codes({ openapi: '3.1.0', info: { title: 'a', version: '1' }, components: {} })).toEqual([]);
    expect<unknown>(codes({ openapi: '3.0.3', info: { title: 'a', version: '1' }, components: {} })).toEqual(['no-paths']);
  });

  it('parâmetros: duplicados, schema e content, caminhos equivalentes e referências remotas', () => {
    const doc = {
      openapi: '3.0.3',
      info: { title: 'a', version: '1' },
      paths: {
        '/a/{id}': {
          get: {
            parameters: [
              { name: 'q', in: 'query', schema: { type: 'string' } },
              { name: 'q', in: 'query', schema: { type: 'string' } },
              { name: 'x', in: 'body', content: {}, schema: {} },
              { name: 'id', in: 'path', required: true, schema: { $ref: 'https://example.com/s.json' } },
            ],
            responses: { default: { description: 'ok' } },
          },
        },
        '/a/{outro}': { parameters: [{ name: 'outro', in: 'path', required: true, schema: { type: 'string' } }] },
      },
    };
    const c = codes(doc);
    expect<unknown>(c).toContain('param-duplicate');
    expect<unknown>(c).toContain('param-in');
    expect<unknown>(c).toContain('param-schema-content');
    expect<unknown>(c).toContain('ref-remote');
    expect<unknown>(c).toContain('path-duplicate-template');
  });
});

describe('OpenAPI — endpoints, exemplos e payloads', () => {
  it('lista endpoints com tags e herda parâmetros do caminho', () => {
    const eps = listEndpoints(ORDERS_API);
    expect<unknown>(eps.map((e) => `${e.method} ${e.path}`)).toEqual(['get /pedidos', 'post /pedidos', 'get /pedidos/{pedidoId}', 'patch /pedidos/{pedidoId}', 'delete /pedidos/{pedidoId}', 'get /clientes/{clienteId}']);
    expect<unknown>(eps[1].tags).toEqual(['pedidos']);
    expect<unknown>(effectiveParams(ORDERS_API, 'get', '/pedidos/{pedidoId}').map((p) => p['name'])).toEqual(['pedidoId']);
  });

  it('gera exemplos compatíveis com o schema, reproduzíveis pela semente', () => {
    const o = { seed: 's1', optional: true, useDeclared: true };
    for (const name of ['NovoPedido', 'Pedido', 'PaginaPedidos', 'Cliente']) {
      const ex = exampleFromSchema(ORDERS_API, schemaOf(name), o);
      const r = validatePayload(ORDERS_API, schemaOf(name), ex);
      expect<unknown>(r.problems).withContext(name + ' ' + JSON.stringify(ex)).toEqual([]);
    }
    expect<unknown>(exampleFromSchema(ORDERS_API, schemaOf('Pedido'), o)).toEqual(exampleFromSchema(ORDERS_API, schemaOf('Pedido'), o));
    expect<unknown>(exampleFromSchema(ORDERS_API, schemaOf('Pedido'), o)).not.toEqual(exampleFromSchema(ORDERS_API, schemaOf('Pedido'), { ...o, seed: 's2' }));
    const req = exampleFromSchema(ORDERS_API, schemaOf('Pedido'), { ...o, direction: 'request' }) as Obj;
    expect<unknown>('id' in req).toBeFalse(); // readOnly não entra no request
    const onlyRequired = exampleFromSchema(ORDERS_API, schemaOf('NovoPedido'), { ...o, optional: false }) as Obj;
    expect<unknown>(Object.keys(onlyRequired)).toEqual(['clienteId', 'itens']);
    // schema recursivo termina
    const rec: JsonValue = { openapi: '3.1.0', components: { schemas: { No: { type: 'object', properties: { filho: { $ref: '#/components/schemas/No' } } } } } };
    expect<unknown>(exampleFromSchema(rec, schemaOf('No'), o)).toEqual({ filho: null });
  });

  it('identifica propriedades ausentes, desconhecidas e de tipo errado', () => {
    const r = validatePayload(ORDERS_API, schemaOf('NovoPedido'), { itens: [{ sku: 'X', quantidade: '2', precoUnitario: 1 }], extra: true });
    expect<unknown>(r.valid).toBeFalse();
    const kinds = r.problems.map((p) => `${p.kind}@${p.path}`);
    expect<unknown>(kinds).toContain('missing-required@$');
    expect<unknown>(kinds).toContain('unknown-property@$');
    expect<unknown>(kinds).toContain('type@$.itens[0].quantidade');
    expect<unknown>(r.problems.some((p) => p.error.keyword === 'pattern')).toBeTrue();
    // nullable do OpenAPI 3.0
    expect<unknown>(validatePayload(ORDERS_API, schemaOf('NovoPedido'), { clienteId: 1, itens: [{ sku: 'SKU-12345', quantidade: 1, precoUnitario: 2 }], observacao: null }).valid).toBeTrue();
  });
});

describe('OpenAPI — mock local', () => {
  const base = { params: {}, headers: {}, body: '' };
  const opts = { status: 'auto', validate: true, failRate: 0, seed: 'm', optional: true };

  it('responde com exemplo declarado ou gerado e registra o log', () => {
    const r = simulate(ORDERS_API, { ...base, method: 'get', path: '/clientes/{clienteId}', params: { 'path:clienteId': '42' }, headers: { authorization: 'Bearer abc' } }, opts);
    expect<unknown>(r.status).toBe(200);
    expect<unknown>(r.body).toEqual({ id: 42, nome: 'Pessoa Exemplo', email: 'pessoa@example.com', criadoEm: '2026-03-10T14:00:00Z' });
    expect<unknown>(r.logs.map((l) => l.code)).toEqual(['received', 'request-valid', 'example-declared', 'responded']);
    const g = simulate(ORDERS_API, { ...base, method: 'get', path: '/pedidos', headers: { authorization: 'Bearer abc' } }, opts);
    expect<unknown>(g.status).toBe(200);
    expect<unknown>(validatePayload(ORDERS_API, schemaOf('PaginaPedidos'), g.body!).valid).toBeTrue();
  });

  it('valida a requisição: credencial, parâmetros, cabeçalho obrigatório e corpo', () => {
    const noAuth = simulate(ORDERS_API, { ...base, method: 'get', path: '/pedidos' }, opts);
    expect<unknown>(noAuth.status).toBe(401);
    const auth = { authorization: 'Bearer abc' };
    const badParam = simulate(ORDERS_API, { ...base, method: 'get', path: '/clientes/{clienteId}', params: { 'path:clienteId': 'abc' }, headers: auth }, opts);
    expect<unknown>(badParam.status).toBe(400);
    expect<unknown>(JSON.stringify(badParam.body)).toContain('path clienteId: type');
    const post = (body: string, headers: Record<string, string> = { ...auth, 'idempotency-key': '0b6c3a1e-1f0e-4c3e-9a51-7d2f1a5b9c10' }) => simulate(ORDERS_API, { method: 'post', path: '/pedidos', params: {}, headers, body }, opts);
    expect<unknown>(post('').status).toBe(400);
    expect<unknown>(post('{').status).toBe(400);
    expect<unknown>(post('{"clienteId":1}').status).toBe(400);
    expect<unknown>(post('{"clienteId":1,"itens":[{"sku":"SKU-00001","quantidade":1,"precoUnitario":10}]}', auth).status).toBe(400); // falta Idempotency-Key
    const ok = post('{"clienteId":1,"itens":[{"sku":"SKU-00001","quantidade":1,"precoUnitario":10}]}');
    expect<unknown>(ok.status).toBe(201);
    expect<unknown>(validatePayload(ORDERS_API, schemaOf('Pedido'), ok.body!).valid).toBeTrue();
    // status escolhido e 204 sem corpo
    expect<unknown>(simulate(ORDERS_API, { ...base, method: 'delete', path: '/pedidos/{pedidoId}', params: { 'path:pedidoId': '0b6c3a1e-1f0e-4c3e-9a51-7d2f1a5b9c10' }, headers: auth }, opts).body).toBeNull();
    expect<unknown>(simulate(ORDERS_API, { ...base, method: 'get', path: '/pedidos/{pedidoId}', params: { 'path:pedidoId': '0b6c3a1e-1f0e-4c3e-9a51-7d2f1a5b9c10' }, headers: auth }, { ...opts, status: '404' }).status).toBe(404);
  });

  it('simula falhas de forma reproduzível', () => {
    const req = { ...base, method: 'get' as const, path: '/pedidos', headers: { authorization: 'Bearer x' } };
    const all = Array.from({ length: 30 }, (_, i) => simulate(ORDERS_API, req, { ...opts, failRate: 1, seed: 'f' + i }));
    expect<unknown>(all.every((r) => r.networkError || r.status >= 500)).toBeTrue();
    expect<unknown>(all.some((r) => r.networkError)).toBeTrue();
    expect<unknown>(simulate(ORDERS_API, req, { ...opts, failRate: 0.5, seed: 'z' })).toEqual(simulate(ORDERS_API, req, { ...opts, failRate: 0.5, seed: 'z' }));
  });
});

describe('OpenAPI — geração de código', () => {
  it('TypeScript e Java a partir dos schemas', () => {
    const ts = toTypeScriptModels(ORDERS_API);
    expect<unknown>(ts).toContain("export type StatusPedido = \"aberto\" | \"pago\" | \"enviado\" | \"cancelado\";");
    expect<unknown>(ts).toContain('export interface NovoPedido {\n  clienteId: number;\n  itens: Item[];\n  observacao?: string | null;\n}');
    expect<unknown>(tsType(MINIMAL_31, (MINIMAL_31['components'] as Obj)['schemas'] && ((MINIMAL_31['components'] as Obj)['schemas'] as Obj)['Evento'])).toContain('local?: string | null;');
    const java = toJavaDtos(ORDERS_API);
    expect<unknown>(java).toContain('public record Pedido(');
    expect<unknown>(java).toContain('@NotNull java.util.UUID id');
    expect<unknown>(java).toContain('java.util.List<Item> itens');
    expect<unknown>(java).toContain('public enum StatusPedido {');
    expect<unknown>(java).toContain('java.time.OffsetDateTime criadoEm');
  });

  it('cURL e fetch montam URL, query, cabeçalhos e corpo com escape', () => {
    const req = { method: 'post' as const, path: '/pedidos/{pedidoId}', params: { 'path:pedidoId': 'a b', 'query:x': "it's" }, headers: { authorization: 'Bearer t' }, body: '{"nome":"O\'Brien"}' };
    const curl = toCurl(ORDERS_API, req);
    expect<unknown>(curl).toBe(`curl -X POST 'https://api.example.com/v1/pedidos/a%20b?x=it'\\''s' \\\n  -H 'content-type: application/json' \\\n  -H 'authorization: Bearer t' \\\n  --data-raw '{"nome":"O'\\''Brien"}'`);
    const f = toFetch(ORDERS_API, { ...req, method: 'get', path: '/pedidos', body: '' });
    expect<unknown>(f).toContain('export async function listarPedidos()');
    expect<unknown>(f).toContain('"https://api.example.com/v1/pedidos?x=it\'s"');
  });
});

describe('OpenAPI — edição visual', () => {
  it('cria, edita, move e remove endpoints preservando campos desconhecidos', () => {
    let doc: Obj = structuredClone(ORDERS_API);
    const d = newOperation('get', '/produtos/{produtoId}');
    expect<unknown>(d.params.map((p) => [p.name, p.in, p.required])).toEqual([['produtoId', 'path', true]]);
    d.summary = 'Detalha produto';
    d.tags = 'produtos';
    d.responses[0].body = { kind: 'ref', ref: 'Item', array: false };
    doc = writeOperation(doc, null, d);
    expect<unknown>(validateOpenApi(doc).issues.filter((i) => i.severity === 'error')).toEqual([]);
    const back = readOperation(doc, 'get', '/produtos/{produtoId}')!;
    expect<unknown>(back.responses[0].body).toEqual({ kind: 'ref', ref: 'Item', array: false });
    expect<unknown>(() => writeOperation(doc, null, newOperation('get', '/produtos/{produtoId}'))).toThrowError(/exists/);
    expect<unknown>(() => writeOperation(doc, null, newOperation('get', 'sem-barra'))).toThrowError(/path/);
    // campo x- é preservado na edição
    ((doc['paths'] as Obj)['/produtos/{produtoId}'] as Obj)['get'] = { ...(((doc['paths'] as Obj)['/produtos/{produtoId}'] as Obj)['get'] as Obj), 'x-interno': 1 };
    const moved = writeOperation(doc, { method: 'get', path: '/produtos/{produtoId}' }, { ...back, method: 'put', path: '/itens/{produtoId}' });
    expect<unknown>(((moved['paths'] as Obj)['/itens/{produtoId}'] as Obj)['put']).toEqual(jasmine.objectContaining({ 'x-interno': 1 }));
    expect<unknown>('/produtos/{produtoId}' in (moved['paths'] as Obj)).toBeFalse();
    const removed = removeOperation(moved, 'put', '/itens/{produtoId}');
    expect<unknown>('/itens/{produtoId}' in (removed['paths'] as Obj)).toBeFalse();
    // ida e volta de uma operação existente não altera o contrato
    const op = readOperation(ORDERS_API, 'post', '/pedidos')!;
    expect<unknown>(writeOperation(ORDERS_API, { method: 'post', path: '/pedidos' }, op)).toEqual(ORDERS_API);
  });

  it('Schema Builder: propriedades, restrições, enum, arrays, referências e renomeação', () => {
    const draft = readSchemaDraft(ORDERS_API, 'NovoPedido')!;
    expect<unknown>(draft.objectLike).toBeFalse(); // additionalProperties fica no modo JSON
    const item = readSchemaDraft(ORDERS_API, 'Item')!;
    expect<unknown>(item.props.map((p) => [p.name, p.type, p.required])).toEqual([
      ['sku', 'string', true],
      ['quantidade', 'integer', true],
      ['precoUnitario', 'number', true],
    ]);
    expect<unknown>(item.props[0].pattern).toBe('^SKU-[0-9]{5}$');
    item.props.push({ ...emptyProp('tags'), type: 'array', itemsType: 'string', minItems: '1' });
    item.props.push({ ...emptyProp('cor'), enumValues: 'azul, verde', nullable: true });
    item.props.push({ ...emptyProp('status'), type: 'ref', ref: 'StatusPedido' });
    let doc = writeSchema(ORDERS_API, 'Item', { ...item, name: 'ItemPedido' }, false);
    const schemas = (doc['components'] as Obj)['schemas'] as Obj;
    expect<unknown>('Item' in schemas).toBeFalse();
    expect<unknown>(Object.keys(schemas).indexOf('ItemPedido')).toBe(1);
    expect<unknown>(countRefs(doc, '#/components/schemas/ItemPedido')).toBe(2);
    expect<unknown>(countRefs(doc, '#/components/schemas/Item')).toBe(0);
    expect<unknown>((schemas['ItemPedido'] as Obj)['properties']).toEqual(
      jasmine.objectContaining({ tags: { type: 'array', items: { type: 'string' }, minItems: 1 }, cor: { type: 'string', nullable: true, enum: ['azul', 'verde'] }, status: schemaOf('StatusPedido') }),
    );
    expect<unknown>(validateOpenApi(doc).issues.filter((i) => i.severity === 'error')).toEqual([]);
    // 3.1 usa type: [..., "null"]
    expect<unknown>(draftToSchema({ ...emptyProp('x'), type: 'integer', nullable: true, minimum: '1' }, '3.1')).toEqual({ type: ['integer', 'null'], minimum: 1 });
    expect<unknown>(propToDraft('x', { type: ['integer', 'null'], minimum: 1 }, false)).toEqual(jasmine.objectContaining({ type: 'integer', nullable: true, minimum: '1' }));
    expect<unknown>(() => writeSchema(doc, null, { ...item, name: 'Cliente' }, false)).toThrowError(/exists/);
    expect<unknown>(() => writeSchema(doc, null, { ...item, name: 'nome inválido' }, false)).toThrowError(/name/);
    doc = removeSchema(doc, 'Problema');
    expect<unknown>(validateOpenApi(doc).issues.some((i) => i.code === 'ref-missing')).toBeTrue();
  });

  it('esquemas de autenticação: adicionar global e remover de todos os requisitos', () => {
    let doc = addSecurityScheme(MINIMAL_31, 'apiKey', true);
    expect<unknown>(doc['security']).toEqual([{ apiKeyAuth: [] }]);
    expect<unknown>(validateOpenApi(doc).issues).toEqual([]);
    doc = addSecurityScheme(doc, 'oauth2', false);
    doc = removeSecurityScheme(doc, 'apiKeyAuth');
    expect<unknown>('security' in doc).toBeFalse();
    expect<unknown>(Object.keys(((doc['components'] as Obj)['securitySchemes'] as Obj))).toEqual(['oauth2']);
    expect<unknown>(isObj(doc)).toBeTrue();
  });

  it('gera credencial fictícia conforme o esquema e acrescenta Content-Type', () => {
    expect<unknown>(sampleCredential(ORDERS_API, 'get', '/pedidos')).toEqual({ header: ['Authorization', 'Bearer token-de-teste'] });
    const mk = (scheme: JsonValue): JsonValue => ({
      openapi: '3.0.3',
      info: { title: 'x', version: '1' },
      security: [{ k: [] }],
      paths: { '/a': { get: { responses: { '200': { description: 'ok' } } }, post: { security: [], responses: { '200': { description: 'ok' } } } } },
      components: { securitySchemes: { k: scheme } },
    });
    const basic = mk({ type: 'http', scheme: 'basic' });
    expect<unknown>(sampleCredential(basic, 'get', '/a')?.header?.[1]).toBe('Basic dXN1YXJpbzpzZW5oYQ==');
    expect<unknown>(sampleCredential(basic, 'post', '/a')).toBeNull();
    const q = mk({ type: 'apiKey', in: 'query', name: 'api_key' });
    expect<unknown>(sampleCredential(q, 'get', '/a')).toEqual({ param: ['query:api_key', 'chave-de-teste'] });
    // o mock aceita a credencial gerada e recusa sem ela; esquema http não vira regex
    const ok = simulate(q, { method: 'get', path: '/a', params: { 'query:api_key': 'chave-de-teste' }, headers: {}, body: '' }, { status: 'auto', validate: true, failRate: 0, seed: 's', optional: false });
    expect<unknown>(ok.status).toBe(200);
    const weird = mk({ type: 'http', scheme: '.*' });
    const denied = simulate(weird, { method: 'get', path: '/a', params: {}, headers: { authorization: 'Bearer x' }, body: '' }, { status: 'auto', validate: true, failRate: 0, seed: 's', optional: false });
    expect<unknown>(denied.status).toBe(401);
    const curl = toCurl(q, { method: 'post', path: '/a', params: {}, headers: {}, body: '{"a":1}' });
    expect<unknown>(curl).toContain("-H 'content-type: application/json'");
  });
});
