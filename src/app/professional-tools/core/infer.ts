import { JsonValue, childPath } from './json';

/**
 * Inferência de tipos a partir de exemplos JSON: um modelo intermediário (Shape) alimenta a geração
 * de JSON Schema e de código (TypeScript, classes e records Java). Exemplos mostram só o que
 * aparece neles: o resultado é um ponto de partida, nunca um contrato definitivo. Casos ambíguos
 * (arrays vazios, tipos mistos, campos sempre nulos) são listados para revisão.
 */

export type PrimType = 'string' | 'integer' | 'number' | 'boolean';

export type Shape =
  | { kind: 'unknown'; nullable: boolean }
  | { kind: 'prim'; type: PrimType; format?: string; nullable: boolean }
  | { kind: 'object'; fields: Field[]; nullable: boolean }
  | { kind: 'array'; items: Shape; nullable: boolean }
  | { kind: 'union'; options: Shape[]; nullable: boolean };

export interface Field {
  key: string;
  shape: Shape;
  optional: boolean;
}

export type AmbiguityCode = 'empty-array' | 'mixed-types' | 'always-null' | 'int-and-decimal' | 'optional';

export interface Ambiguity {
  path: string;
  code: AmbiguityCode;
}

const FORMAT_TESTS: [string, RegExp][] = [
  ['date-time', /^\d{4}-\d{2}-\d{2}[Tt ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:[Zz]|[+-]\d{2}:?\d{2})?$/],
  ['date', /^\d{4}-\d{2}-\d{2}$/],
  ['uuid', /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i],
  ['email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/],
  ['uri', /^https?:\/\/[^\s]+$/],
];

function detectFormat(s: string): string | undefined {
  return FORMAT_TESTS.find(([, re]) => re.test(s))?.[0];
}

export function shapeOf(v: JsonValue): Shape {
  if (v === null) return { kind: 'unknown', nullable: true };
  if (typeof v === 'string') return { kind: 'prim', type: 'string', format: detectFormat(v), nullable: false };
  if (typeof v === 'number') return { kind: 'prim', type: Number.isInteger(v) ? 'integer' : 'number', nullable: false };
  if (typeof v === 'boolean') return { kind: 'prim', type: 'boolean', nullable: false };
  if (Array.isArray(v)) return { kind: 'array', items: v.length ? v.map(shapeOf).reduce((a, b) => merge(a, b)) : { kind: 'unknown', nullable: false }, nullable: false };
  return { kind: 'object', fields: Object.keys(v).map((k) => ({ key: k, shape: shapeOf(v[k]), optional: false })), nullable: false };
}

function sameKind(a: Shape, b: Shape): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === 'prim' && b.kind === 'prim') return a.type === b.type || (a.type !== 'boolean' && b.type !== 'boolean' && a.type !== 'string' && b.type !== 'string');
  return true;
}

/** Une dois formatos: campos ausentes em um lado viram opcionais; null torna anulável */
export function merge(a: Shape, b: Shape): Shape {
  const nullable = a.nullable || b.nullable;
  if (a.kind === 'unknown') return { ...b, nullable } as Shape;
  if (b.kind === 'unknown') return { ...a, nullable } as Shape;
  if (a.kind === 'prim' && b.kind === 'prim' && sameKind(a, b)) {
    const type: PrimType = a.type === b.type ? a.type : 'number';
    return { kind: 'prim', type, format: a.format === b.format ? a.format : undefined, nullable };
  }
  if (a.kind === 'array' && b.kind === 'array') return { kind: 'array', items: merge(a.items, b.items), nullable };
  if (a.kind === 'object' && b.kind === 'object') {
    const fields: Field[] = a.fields.map((f) => {
      const other = b.fields.find((g) => g.key === f.key);
      return other ? { key: f.key, shape: merge(f.shape, other.shape), optional: f.optional || other.optional } : { ...f, optional: true };
    });
    for (const g of b.fields) if (!a.fields.some((f) => f.key === g.key)) fields.push({ ...g, optional: true });
    return { kind: 'object', fields, nullable };
  }
  // Tipos diferentes: união (cada opção uma vez)
  const options: Shape[] = [];
  for (const s of [...(a.kind === 'union' ? a.options : [a]), ...(b.kind === 'union' ? b.options : [b])]) {
    const i = options.findIndex((o) => sameKind(o, s));
    if (i >= 0) options[i] = merge(options[i], { ...s, nullable: false } as Shape);
    else options.push({ ...s, nullable: false } as Shape);
  }
  return options.length === 1 ? { ...options[0], nullable } as Shape : { kind: 'union', options, nullable };
}

/** Infere a partir de um documento; arrays na raiz são tratados como lista de exemplos do item */
export function inferShape(samples: JsonValue[]): Shape {
  if (!samples.length) return { kind: 'unknown', nullable: false };
  return samples.map(shapeOf).reduce((a, b) => merge(a, b));
}

export function ambiguities(shape: Shape, path = '$', out: Ambiguity[] = [], integersSeen = new Set<string>()): Ambiguity[] {
  switch (shape.kind) {
    case 'unknown':
      out.push({ path, code: shape.nullable ? 'always-null' : 'empty-array' });
      break;
    case 'union':
      out.push({ path, code: 'mixed-types' });
      break;
    case 'array':
      ambiguities(shape.items, `${path}[*]`, out, integersSeen);
      break;
    case 'object':
      for (const f of shape.fields) {
        const p = childPath(path, f.key);
        if (f.optional) out.push({ path: p, code: 'optional' });
        ambiguities(f.shape, p, out, integersSeen);
      }
      break;
  }
  return out;
}

/** Detecta campos que apareceram como inteiro em um exemplo e decimal em outro */
export function intDecimalPaths(samples: JsonValue[]): string[] {
  const seen = new Map<string, Set<string>>();
  const walk = (v: JsonValue, path: string) => {
    if (typeof v === 'number') {
      const set = seen.get(path) ?? new Set<string>();
      set.add(Number.isInteger(v) ? 'int' : 'dec');
      seen.set(path, set);
    } else if (Array.isArray(v)) v.forEach((x) => walk(x, `${path}[*]`));
    else if (v && typeof v === 'object') for (const k of Object.keys(v)) walk(v[k], childPath(path, k));
  };
  samples.forEach((s) => walk(s, '$'));
  return [...seen].filter(([, s]) => s.size === 2).map(([p]) => p);
}

// ----- JSON Schema -----

export function shapeToSchema(shape: Shape, draft: '2020-12' | '07' = '2020-12', root = true): Record<string, JsonValue> {
  const withNull = (s: Record<string, JsonValue>): Record<string, JsonValue> => {
    if (!shape.nullable) return s;
    if (typeof s['type'] === 'string') return { ...s, type: [s['type'], 'null'] };
    return { anyOf: [s, { type: 'null' }] };
  };
  let out: Record<string, JsonValue>;
  switch (shape.kind) {
    case 'unknown':
      out = shape.nullable ? { type: 'null' } : {};
      if (shape.nullable) return root ? { $schema: schemaUri(draft), ...out } : out;
      break;
    case 'prim':
      out = { type: shape.type };
      if (shape.format) out['format'] = shape.format;
      out = withNull(out);
      break;
    case 'array':
      out = withNull({ type: 'array', items: shapeToSchema(shape.items, draft, false) });
      break;
    case 'object': {
      const properties: Record<string, JsonValue> = {};
      for (const f of shape.fields) Object.defineProperty(properties, f.key, { value: shapeToSchema(f.shape, draft, false), enumerable: true, writable: true, configurable: true });
      const required = shape.fields.filter((f) => !f.optional).map((f) => f.key);
      out = { type: 'object', properties };
      if (required.length) out['required'] = required;
      out = withNull(out);
      break;
    }
    case 'union':
      out = { anyOf: shape.options.map((o) => shapeToSchema(o, draft, false)) };
      if (shape.nullable) (out['anyOf'] as JsonValue[]).push({ type: 'null' });
      break;
  }
  return root ? { $schema: schemaUri(draft), ...out } : out;
}

function schemaUri(draft: '2020-12' | '07'): string {
  return draft === '07' ? 'http://json-schema.org/draft-07/schema#' : 'https://json-schema.org/draft/2020-12/schema';
}

// ----- Geração de código -----

export type Naming = 'camel' | 'keep';

export interface CodegenOptions {
  rootName: string;
  /** Pacote Java (vazio = sem declaração de pacote) */
  javaPackage: string;
  /** camel: converte as chaves para camelCase (com anotação @JsonProperty no Java quando muda) */
  naming: Naming;
  /** TypeScript: campos opcionais com "?" */
  optionalFields: boolean;
  /** Inclui "| null" (TS) ou tipos wrapper (Java) para campos anuláveis */
  nullableTypes: boolean;
  /** Java: datas ISO como java.time (OffsetDateTime/LocalDate); senão String */
  javaTime: boolean;
  /** TypeScript: readonly nas propriedades */
  readonlyProps: boolean;
}

export const DEFAULT_CODEGEN: CodegenOptions = {
  rootName: 'Root',
  javaPackage: 'com.example.model',
  naming: 'camel',
  optionalFields: true,
  nullableTypes: true,
  javaTime: true,
  readonlyProps: false,
};

const JAVA_RESERVED = new Set(
  'abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null record var yield'.split(' '),
);

function words(s: string): string[] {
  return s
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
}

export function pascal(s: string): string {
  const w = words(s).map((x) => x[0].toUpperCase() + x.slice(1));
  const out = w.join('') || 'Type';
  return /^\d/.test(out) ? `T${out}` : out;
}

export function camel(s: string): string {
  const p = pascal(s);
  return p[0].toLowerCase() + p.slice(1);
}

/** Singular simples para nomes de itens de array (orders → Order, categories → Category) */
export function singular(s: string): string {
  if (/ies$/i.test(s)) return s.replace(/ies$/i, 'y');
  if (/(ss|us|is)$/i.test(s)) return s;
  if (/(xes|ches|shes|sses)$/i.test(s)) return s.replace(/es$/i, '');
  if (/s$/i.test(s) && s.length > 3) return s.slice(0, -1);
  return `${s}Item`;
}

interface NamedType {
  name: string;
  fields: Field[];
}

/** Dá nome a cada objeto aninhado (a partir da chave), sem colisões */
function collectTypes(shape: Shape, rootName: string): { types: NamedType[]; names: Map<Shape, string> } {
  const types: NamedType[] = [];
  const names = new Map<Shape, string>();
  const used = new Set<string>();
  const unique = (base: string) => {
    let n = base;
    let i = 2;
    while (used.has(n)) n = `${base}${i++}`;
    used.add(n);
    return n;
  };
  const visit = (s: Shape, hint: string) => {
    if (s.kind === 'object') {
      const name = unique(pascal(hint));
      names.set(s, name);
      types.push({ name, fields: s.fields });
      for (const f of s.fields) visit(f.shape, f.key);
    } else if (s.kind === 'array') visit(s.items, singular(hint));
    else if (s.kind === 'union') s.options.forEach((o) => visit(o, hint));
  };
  if (shape.kind === 'array') visit(shape.items, rootName);
  else visit(shape, rootName);
  return { types, names };
}

const TS_IDENT = /^[A-Za-z_$][\w$]*$/;

export function toTypeScript(shape: Shape, o: CodegenOptions): string {
  const { types, names } = collectTypes(shape, o.rootName || 'Root');
  const ts = (s: Shape): string => {
    let t: string;
    switch (s.kind) {
      case 'unknown':
        t = 'unknown';
        break;
      case 'prim':
        t = s.type === 'integer' || s.type === 'number' ? 'number' : s.type;
        break;
      case 'array': {
        const inner = ts(s.items);
        t = /[|&]/.test(inner) ? `Array<${inner}>` : `${inner}[]`;
        break;
      }
      case 'object':
        t = names.get(s) ?? 'Record<string, unknown>';
        break;
      case 'union':
        t = s.options.map(ts).join(' | ');
        break;
    }
    return s.nullable && o.nullableTypes && s.kind !== 'unknown' ? `${t} | null` : t;
  };
  const blocks = types.map((t) => {
    const lines = t.fields.map((f) => {
      const key = o.naming === 'camel' ? camel(f.key) : f.key;
      const prop = TS_IDENT.test(key) ? key : JSON.stringify(key);
      const opt = f.optional && o.optionalFields ? '?' : '';
      const ro = o.readonlyProps ? 'readonly ' : '';
      const renamed = o.naming === 'camel' && key !== f.key ? ` // JSON: "${f.key}"` : '';
      return `  ${ro}${prop}${opt}: ${ts(f.shape)};${renamed}`;
    });
    return `export interface ${t.name} {\n${lines.join('\n')}\n}`;
  });
  if (shape.kind === 'array') blocks.push(`export type ${pascal(o.rootName || 'Root')}List = ${ts(shape.items)}[];`);
  if (shape.kind !== 'object' && shape.kind !== 'array') blocks.push(`export type ${pascal(o.rootName || 'Root')} = ${ts(shape)};`);
  return blocks.join('\n\n') + '\n';
}

interface JavaCtx {
  imports: Set<string>;
  names: Map<Shape, string>;
  o: CodegenOptions;
}

function javaType(s: Shape, ctx: JavaCtx, boxed: boolean): string {
  const box = boxed || (s.nullable && ctx.o.nullableTypes);
  switch (s.kind) {
    case 'unknown':
    case 'union':
      return 'Object';
    case 'prim':
      if (s.type === 'string') {
        if (ctx.o.javaTime && s.format === 'date-time') {
          ctx.imports.add('java.time.OffsetDateTime');
          return 'OffsetDateTime';
        }
        if (ctx.o.javaTime && s.format === 'date') {
          ctx.imports.add('java.time.LocalDate');
          return 'LocalDate';
        }
        if (s.format === 'uuid') {
          ctx.imports.add('java.util.UUID');
          return 'UUID';
        }
        return 'String';
      }
      if (s.type === 'integer') return box ? 'Long' : 'long';
      if (s.type === 'number') {
        ctx.imports.add('java.math.BigDecimal');
        return 'BigDecimal';
      }
      return box ? 'Boolean' : 'boolean';
    case 'array':
      ctx.imports.add('java.util.List');
      return `List<${javaType(s.items, ctx, true)}>`;
    case 'object':
      return ctx.names.get(s) ?? 'Object';
  }
}

function javaField(key: string, ctx: JavaCtx): { name: string; annotation: string } {
  let name = ctx.o.naming === 'camel' ? camel(key) : key.replace(/[^\w$]/g, '_');
  if (/^\d/.test(name)) name = `_${name}`;
  if (JAVA_RESERVED.has(name)) name = `${name}Value`;
  const annotation = name !== key ? `@JsonProperty("${key.replace(/"/g, '\\"')}") ` : '';
  if (annotation) ctx.imports.add('com.fasterxml.jackson.annotation.JsonProperty');
  return { name, annotation };
}

function javaHeader(ctx: JavaCtx, body: string): string {
  const pkg = ctx.o.javaPackage.trim() ? `package ${ctx.o.javaPackage.trim()};\n\n` : '';
  const imports = [...ctx.imports].sort().map((i) => `import ${i};`).join('\n');
  return `${pkg}${imports ? imports + '\n\n' : ''}${body}`;
}

/** Classes Java (POJO com getters e setters), uma por objeto, no mesmo arquivo para leitura */
export function toJavaClasses(shape: Shape, o: CodegenOptions): string {
  const { types, names } = collectTypes(shape, o.rootName || 'Root');
  const ctx: JavaCtx = { imports: new Set(), names, o };
  const blocks = types.map((t, i) => {
    const fields = t.fields.map((f) => ({ f, ...javaField(f.key, ctx), type: javaType(f.shape, ctx, f.optional) }));
    const decl = fields.map((x) => `    ${x.annotation}private ${x.type} ${x.name};`).join('\n');
    const acc = fields
      .map((x) => {
        const cap = x.name[0].toUpperCase() + x.name.slice(1);
        const getter = x.type === 'boolean' ? 'is' : 'get';
        return `    public ${x.type} ${getter}${cap}() {\n        return ${x.name};\n    }\n\n    public void set${cap}(${x.type} ${x.name}) {\n        this.${x.name} = ${x.name};\n    }`;
      })
      .join('\n\n');
    const mod = i === 0 ? 'public class' : 'class';
    return `${mod} ${t.name} {\n${decl}${acc ? '\n\n' + acc : ''}\n}`;
  });
  return javaHeader(ctx, blocks.join('\n\n') + '\n');
}

/** Java Records (Java 16+) */
export function toJavaRecords(shape: Shape, o: CodegenOptions): string {
  const { types, names } = collectTypes(shape, o.rootName || 'Root');
  const ctx: JavaCtx = { imports: new Set(), names, o };
  const blocks = types.map((t, i) => {
    const comps = t.fields.map((f) => {
      const { name, annotation } = javaField(f.key, ctx);
      return `        ${annotation}${javaType(f.shape, ctx, f.optional)} ${name}`;
    });
    const mod = i === 0 ? 'public record' : 'record';
    return `${mod} ${t.name}(\n${comps.join(',\n')}\n) {\n}`;
  });
  return javaHeader(ctx, blocks.join('\n\n') + '\n');
}
