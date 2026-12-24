import { JsonValue, ancestors, containerPaths, diffJson, formatJson, jsonStats, minifyJson, parseJson, searchJson, sortKeys, treeRows } from './json';
import { queryJsonPath } from './jsonpath';
import { schemaMessage, validateSchema } from './json-schema';
import { DEFAULT_CODEGEN, ambiguities, inferShape, intDecimalPaths, shapeToSchema, singular, toJavaClasses, toJavaRecords, toTypeScript } from './infer';

describe('Professional Tools · JSON core', () => {
  describe('parseJson', () => {
    it('aceita JSON válido e devolve o valor', () => {
      const r = parseJson('{"a":[1,2,{"b":null}],"c":"x"}');
      expect(r.ok).toBeTrue();
      if (r.ok) expect(r.value as unknown).toEqual({ a: [1, 2, { b: null }], c: 'x' });
    });

    it('aponta linha e coluna da vírgula final', () => {
      const r = parseJson('{\n  "a": [1, 2,]\n}');
      expect(r.ok).toBeFalse();
      if (!r.ok) {
        expect(r.error.code).toBe('unexpected-token');
        expect(r.error.line).toBe(2);
        expect(r.error.column).toBe(14);
        expect(r.error.found.startsWith(']')).toBeTrue();
      }
    });

    it('distingue fim inesperado, conteúdo extra, número e escape inválidos', () => {
      expect((parseJson('{"a": 1') as { error: { code: string } }).error.code).toBe('unexpected-end');
      expect((parseJson('{} x') as { error: { code: string } }).error.code).toBe('trailing');
      expect((parseJson('[01]') as { error: { code: string } }).error.code).toBe('bad-number');
      expect((parseJson('["\\q"]') as { error: { code: string } }).error.code).toBe('bad-escape');
      expect((parseJson('   ') as { error: { code: string } }).error.code).toBe('empty');
      expect((parseJson('"a\nb"') as { error: { code: string } }).error.code).toBe('control-char');
    });

    it('recusa aninhamento acima do limite sem estourar a pilha', () => {
      const deep = '['.repeat(600) + ']'.repeat(600);
      const r = parseJson(deep);
      expect(r.ok).toBeFalse();
      if (!r.ok) expect(r.error.code).toBe('too-deep');
    });

    it('avisa chaves duplicadas e trata __proto__ como chave comum', () => {
      const r = parseJson('{"t":1,"t":2,"__proto__":{"x":1}}');
      expect(r.ok).toBeTrue();
      if (r.ok) {
        expect(r.warnings.length).toBe(1);
        expect(r.warnings[0].key).toBe('t');
        expect((r.value as Record<string, unknown>)['t']).toBe(2);
        expect(Object.prototype.hasOwnProperty.call(r.value, '__proto__')).toBeTrue();
        expect(({} as Record<string, unknown>)['x']).toBeUndefined();
      }
    });

    it('decodifica escapes unicode e aceita BOM', () => {
      const r = parseJson('\uFEFF"caf\\u00e9"');
      expect(r.ok && (r.value as unknown)).toBe('café');
    });
  });

  it('formata, minifica e ordena chaves recursivamente', () => {
    const v = { b: 1, a: { d: [3, { z: 1, y: 2 }], c: true } };
    expect(minifyJson(v)).toBe('{"b":1,"a":{"d":[3,{"z":1,"y":2}],"c":true}}');
    expect(formatJson(v, 4).split('\n')[1]).toBe('    "b": 1,');
    expect(JSON.stringify(sortKeys(v))).toBe('{"a":{"c":true,"d":[3,{"y":2,"z":1}]},"b":1}');
  });

  it('calcula estatísticas do documento', () => {
    const text = '{"a":[1,{"b":"x"}],"c":null,"d":false}';
    const s = jsonStats(JSON.parse(text), text);
    expect(s.objects).toBe(2);
    expect(s.arrays).toBe(1);
    expect(s.properties).toBe(4);
    expect(s.maxDepth).toBe(3);
    expect(s.nulls).toBe(1);
    expect(s.booleans).toBe(1);
    expect(s.bytes).toBe(text.length);
  });

  it('árvore mostra só os nós expandidos e pesquisa leva aos ancestrais', () => {
    const v = { a: { b: [1, 2] }, c: 'texto' };
    expect(treeRows(v, new Set(['$'])).rows.map((r) => r.path)).toEqual(['$', '$.a', '$.c']);
    expect(treeRows(v, new Set(containerPaths(v))).rows.length).toBe(6);
    const hits = searchJson(v, 'TEX', { keys: false, values: true });
    expect(hits.map((h) => h.path)).toEqual(['$.c']);
    expect(searchJson(v, 'b', { keys: true, values: false })[0].path).toBe('$.a.b');
    expect(ancestors('$.a.b[1]')).toEqual(['$', '$.a', '$.a.b']);
  });

  it('comparação estrutural ignora a ordem das chaves e classifica diferenças', () => {
    const d = diffJson({ a: 1, b: { c: 2 }, l: [1, 2], t: 1 }, { b: { c: 3 }, a: 1, l: [1], n: true, t: '1' });
    const byPath = Object.fromEntries(d.map((x) => [x.path, x.kind]));
    expect(byPath).toEqual({ '$.b.c': 'changed', '$.l[1]': 'removed', '$.t': 'type', '$.n': 'added' });
    expect(diffJson({ x: [1, { y: 2 }] }, { x: [1, { y: 2 }] })).toEqual([]);
  });
});

describe('Professional Tools · JSONPath', () => {
  const doc: JsonValue = {
    store: {
      books: [
        { title: 'A', price: 8, tags: ['x'] },
        { title: 'B', price: 22, isbn: '123' },
        { title: 'C', price: 12 },
      ],
      bike: { color: 'red', price: 19.95 },
    },
  };

  it('seleciona por nome, índice, curinga, fatia e índice negativo', () => {
    const colors: unknown[] = queryJsonPath(doc, '$.store.bike.color').map((m) => m.value as unknown);
    expect(colors).toEqual(['red']);
    expect(queryJsonPath(doc, '$.store.books[1].title')[0].value as unknown).toBe('B');
    expect(queryJsonPath(doc, '$.store.books[*].title').map((m) => m.value as unknown)).toEqual(['A', 'B', 'C']);
    expect(queryJsonPath(doc, '$.store.books[0:2].title').map((m) => m.value as unknown)).toEqual(['A', 'B']);
    expect(queryJsonPath(doc, '$.store.books[-1].title')[0].value as unknown).toBe('C');
    expect(queryJsonPath(doc, "$['store']['bike']").length).toBe(1);
  });

  it('desce recursivamente e filtra com comparações e existência', () => {
    expect(queryJsonPath(doc, '$..price').length).toBe(4);
    expect(queryJsonPath(doc, '$.store.books[?(@.price < 15)].title').map((m) => m.value as unknown)).toEqual(['A', 'C']);
    expect(queryJsonPath(doc, '$.store.books[?(@.isbn)].title').map((m) => m.value as unknown)).toEqual(['B']);
    expect(queryJsonPath(doc, "$.store.books[?(@.price > 10 && @.title != 'B')].title").map((m) => m.value as unknown)).toEqual(['C']);
    expect(queryJsonPath(doc, '$.store.books[?(!@.isbn)]').length).toBe(2);
  });

  it('devolve caminhos normalizados', () => {
    expect(queryJsonPath(doc, '$.store.books[?(@.price == 22)]')[0].path).toBe('$.store.books[1]');
  });

  it('recusa expressões inválidas com posição', () => {
    expect(() => queryJsonPath(doc, 'store.books')).toThrowError(/must start/);
    expect(() => queryJsonPath(doc, '$.store[?(@.a ==)]')).toThrow();
    expect(() => queryJsonPath(doc, '$.store[0:1:0]')).toThrow();
  });
});

describe('Professional Tools · JSON Schema', () => {
  const schema = {
    type: 'object',
    required: ['id', 'email', 'items'],
    additionalProperties: false,
    properties: {
      id: { type: 'integer', minimum: 1 },
      email: { type: 'string', format: 'email' },
      status: { enum: ['A', 'B'] },
      items: { type: 'array', minItems: 1, items: { $ref: '#/$defs/item' } },
      note: { type: 'string', nullable: true },
    },
    $defs: { item: { type: 'object', required: ['sku'], properties: { sku: { type: 'string', pattern: '^[A-Z]{2}-\\d{3}$' }, qty: { type: 'number', exclusiveMinimum: 0 } } } },
  };

  it('aceita documento válido (inclui nullable do OpenAPI)', () => {
    const r = validateSchema(schema, { id: 1, email: 'a@example.com', items: [{ sku: 'AB-123', qty: 1 }], note: null });
    expect(r.valid).toBeTrue();
    expect(r.errors).toEqual([]);
  });

  it('reporta cada violação com caminho e palavra-chave', () => {
    const r = validateSchema(schema, { id: 0, email: 'x', status: 'C', items: [{ sku: 'bad', qty: 0 }], extra: 1 });
    const found = r.errors.map((e) => `${e.path}:${e.keyword}`).sort();
    expect(found).toEqual(['$.email:format', '$.id:minimum', '$.items[0].qty:exclusiveMinimum', '$.items[0].sku:pattern', '$.status:enum', '$:additionalProperties'].sort());
    expect(validateSchema(schema, { id: 1, email: 'a@b.co' }).errors.map((e) => e.keyword)).toContain('required');
  });

  it('suporta anyOf, oneOf, not, if/then e uniqueItems', () => {
    expect(validateSchema({ anyOf: [{ type: 'string' }, { type: 'number' }] }, true).valid).toBeFalse();
    expect(validateSchema({ oneOf: [{ minimum: 0 }, { maximum: 10 }] }, 5).valid).toBeFalse();
    expect(validateSchema({ not: { type: 'null' } }, null).valid).toBeFalse();
    expect(validateSchema({ if: { properties: { t: { const: 'pj' } } }, then: { required: ['cnpj'] } }, { t: 'pj' }).valid).toBeFalse();
    expect(validateSchema({ uniqueItems: true }, [1, { a: 1 }, { a: 1 }]).valid).toBeFalse();
  });

  it('não resolve referências remotas e lista palavras-chave ignoradas', () => {
    const r = validateSchema({ $ref: 'https://example.com/s.json', unevaluatedProperties: false }, {});
    expect(r.valid).toBeFalse();
    expect(r.errors[0].params['reason'] as unknown).toBe('remote');
    expect(r.unsupported).toEqual(['unevaluatedProperties']);
    expect(schemaMessage(r.errors[0], 'pt-BR')).toContain('referência externa');
    expect(schemaMessage(r.errors[0], 'en')).toContain('external reference');
  });
});

describe('Professional Tools · inferência e geração de código', () => {
  const sample: JsonValue = { order_id: 'c8a1f0e2-5b7d-4e3a-9f61-2d4b8c0e7a15', created_at: '2026-03-14T10:22:05Z', total: 10.5, items: [{ sku: 'A', qty: 1 }, { sku: 'B', qty: 2, discount: 5 }], coupon: null, tags: [] };

  it('infere tipos, formatos, opcionais e anuláveis', () => {
    const s = inferShape([sample]);
    const schema = shapeToSchema(s) as { properties: Record<string, { format?: string; items?: { required?: string[] } }>; required: string[] };
    expect(schema.properties['order_id'].format).toBe('uuid');
    expect(schema.properties['created_at'].format).toBe('date-time');
    expect(schema.properties['items'].items!.required).toEqual(['sku', 'qty']);
    const amb = ambiguities(s).map((a) => `${a.path}:${a.code}`);
    expect(amb).toContain('$.items[*].discount:optional');
    expect(amb).toContain('$.coupon:always-null');
    expect(amb).toContain('$.tags[*]:empty-array');
  });

  it('o schema inferido valida o próprio exemplo', () => {
    const schema = shapeToSchema(inferShape([sample]));
    expect(validateSchema(schema, sample).valid).toBeTrue();
  });

  it('detecta inteiro e decimal no mesmo campo', () => {
    expect(intDecimalPaths([[{ v: 1 }, { v: 1.5 }]])).toEqual(['$[*].v']);
  });

  it('gera interfaces TypeScript com nomes e opcionais', () => {
    const ts = toTypeScript(inferShape([sample]), { ...DEFAULT_CODEGEN, rootName: 'Order' });
    expect(ts).toContain('export interface Order {');
    expect(ts).toContain('orderId: string; // JSON: "order_id"');
    expect(ts).toContain('items: Item[];');
    expect(ts).toContain('discount?: number;');
    expect(ts).toContain('coupon: unknown;');
    const keep = toTypeScript(inferShape([{ 'a-b': 1 }]), { ...DEFAULT_CODEGEN, naming: 'keep' });
    expect(keep).toContain('"a-b": number;');
  });

  it('gera classes e records Java com pacote, imports e @JsonProperty', () => {
    const opts = { ...DEFAULT_CODEGEN, rootName: 'Order', javaPackage: 'com.example.shop' };
    const cls = toJavaClasses(inferShape([sample]), opts);
    expect(cls).toContain('package com.example.shop;');
    expect(cls).toContain('import java.util.List;');
    expect(cls).toContain('import java.time.OffsetDateTime;');
    expect(cls).toContain('import java.math.BigDecimal;');
    expect(cls).toContain('@JsonProperty("order_id") private UUID orderId;');
    expect(cls).toContain('public class Order {');
    expect(cls).toContain('public long getQty()');
    const rec = toJavaRecords(inferShape([sample]), opts);
    expect(rec).toContain('public record Order(');
    expect(rec).toContain('Long discount');
    expect(rec).toContain('record Item(');
  });

  it('singulariza nomes de itens de array', () => {
    expect(singular('categories')).toBe('category');
    expect(singular('orders')).toBe('order');
    expect(singular('data')).toBe('dataItem');
  });
});
