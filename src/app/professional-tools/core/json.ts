/**
 * Núcleo de JSON das ferramentas: parser estrito (RFC 8259) com linha e coluna do erro, limite de
 * profundidade e detecção de chaves duplicadas; formatação, ordenação, estatísticas, árvore, pesquisa
 * e comparação estrutural. Nada é executado: o documento só é lido como dados.
 */

export type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

/** Profundidade máxima aceita (protege contra estouro de pilha com documentos maliciosos) */
export const MAX_JSON_DEPTH = 512;

export interface JsonErrorInfo {
  /** Código estável do erro (traduzido na interface) */
  code: 'unexpected-token' | 'unexpected-end' | 'bad-string' | 'bad-number' | 'bad-escape' | 'trailing' | 'too-deep' | 'empty' | 'control-char';
  /** Trecho encontrado no ponto do erro */
  found: string;
  offset: number;
  line: number;
  column: number;
}

export interface JsonWarning {
  code: 'duplicate-key';
  path: string;
  key: string;
  line: number;
  column: number;
}

export type JsonParseResult = { ok: true; value: JsonValue; warnings: JsonWarning[] } | { ok: false; error: JsonErrorInfo };

class JsonSyntaxError extends Error {
  constructor(readonly code: JsonErrorInfo['code'], readonly offset: number) {
    super(code);
  }
}

function position(text: string, offset: number): { line: number; column: number } {
  let line = 1;
  let last = -1;
  for (let i = 0; i < offset && i < text.length; i++) {
    if (text.charCodeAt(i) === 10) {
      line++;
      last = i;
    }
  }
  return { line, column: offset - last };
}

/** Parser descendente recursivo; aceita um BOM inicial e espaços ao redor do valor */
export function parseJson(text: string): JsonParseResult {
  let i = text.charCodeAt(0) === 0xfeff ? 1 : 0;
  const warnings: JsonWarning[] = [];

  const ws = () => {
    for (;;) {
      const c = text.charCodeAt(i);
      if (c === 32 || c === 9 || c === 10 || c === 13) i++;
      else break;
    }
  };

  const parseString = (): string => {
    // text[i] === '"'
    const start = i++;
    let out = '';
    let chunk = i;
    for (;;) {
      if (i >= text.length) throw new JsonSyntaxError('unexpected-end', start);
      const c = text.charCodeAt(i);
      if (c === 34) {
        out += text.slice(chunk, i);
        i++;
        return out;
      }
      if (c < 0x20) throw new JsonSyntaxError('control-char', i);
      if (c === 92) {
        out += text.slice(chunk, i);
        const e = text[i + 1];
        switch (e) {
          case '"':
          case '\\':
          case '/':
            out += e;
            break;
          case 'b':
            out += '\b';
            break;
          case 'f':
            out += '\f';
            break;
          case 'n':
            out += '\n';
            break;
          case 'r':
            out += '\r';
            break;
          case 't':
            out += '\t';
            break;
          case 'u': {
            const hex = text.slice(i + 2, i + 6);
            if (!/^[0-9a-fA-F]{4}$/.test(hex)) throw new JsonSyntaxError('bad-escape', i);
            out += String.fromCharCode(parseInt(hex, 16));
            i += 4;
            break;
          }
          default:
            throw new JsonSyntaxError('bad-escape', i);
        }
        i += 2;
        chunk = i;
        continue;
      }
      i++;
    }
  };

  const NUMBER = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;

  const parseValue = (depth: number, path: string): JsonValue => {
    if (depth > MAX_JSON_DEPTH) throw new JsonSyntaxError('too-deep', i);
    ws();
    if (i >= text.length) throw new JsonSyntaxError('unexpected-end', i);
    const c = text[i];
    if (c === '{') {
      i++;
      const obj: Record<string, JsonValue> = {};
      const seen = new Set<string>();
      ws();
      if (text[i] === '}') {
        i++;
        return obj;
      }
      for (;;) {
        ws();
        if (text[i] !== '"') throw new JsonSyntaxError(i >= text.length ? 'unexpected-end' : 'unexpected-token', i);
        const keyAt = i;
        const key = parseString();
        if (seen.has(key)) warnings.push({ code: 'duplicate-key', path, key, ...position(text, keyAt) });
        seen.add(key);
        ws();
        if (text[i] !== ':') throw new JsonSyntaxError(i >= text.length ? 'unexpected-end' : 'unexpected-token', i);
        i++;
        // defineProperty: "__proto__" vira uma chave comum, sem alterar o protótipo
        Object.defineProperty(obj, key, { value: parseValue(depth + 1, childPath(path, key)), enumerable: true, writable: true, configurable: true });
        ws();
        if (text[i] === ',') {
          i++;
          continue;
        }
        if (text[i] === '}') {
          i++;
          return obj;
        }
        throw new JsonSyntaxError(i >= text.length ? 'unexpected-end' : 'unexpected-token', i);
      }
    }
    if (c === '[') {
      i++;
      const arr: JsonValue[] = [];
      ws();
      if (text[i] === ']') {
        i++;
        return arr;
      }
      for (;;) {
        arr.push(parseValue(depth + 1, `${path}[${arr.length}]`));
        ws();
        if (text[i] === ',') {
          i++;
          continue;
        }
        if (text[i] === ']') {
          i++;
          return arr;
        }
        throw new JsonSyntaxError(i >= text.length ? 'unexpected-end' : 'unexpected-token', i);
      }
    }
    if (c === '"') return parseString();
    if (c === 't' && text.startsWith('true', i)) {
      i += 4;
      return true;
    }
    if (c === 'f' && text.startsWith('false', i)) {
      i += 5;
      return false;
    }
    if (c === 'n' && text.startsWith('null', i)) {
      i += 4;
      return null;
    }
    if (c === '-' || (c >= '0' && c <= '9')) {
      NUMBER.lastIndex = i;
      const m = NUMBER.exec(text);
      if (!m) throw new JsonSyntaxError('bad-number', i);
      i += m[0].length;
      const next = text[i];
      if (next && /[0-9.eE+-]/.test(next)) throw new JsonSyntaxError('bad-number', i);
      return Number(m[0]);
    }
    throw new JsonSyntaxError('unexpected-token', i);
  };

  try {
    ws();
    if (i >= text.length) throw new JsonSyntaxError('empty', i);
    const value = parseValue(0, '$');
    ws();
    if (i < text.length) throw new JsonSyntaxError('trailing', i);
    return { ok: true, value, warnings };
  } catch (e) {
    if (e instanceof JsonSyntaxError) {
      return { ok: false, error: { code: e.code, offset: e.offset, found: text.slice(e.offset, e.offset + 12), ...position(text, e.offset) } };
    }
    if (e instanceof RangeError) return { ok: false, error: { code: 'too-deep', offset: i, found: '', ...position(text, i) } };
    throw e;
  }
}

const IDENT = /^[A-Za-z_$][\w$]*$/;

/** Caminho no estilo JSONPath: $.a.b[0]['chave com espaço'] */
export function childPath(parent: string, key: string | number): string {
  if (typeof key === 'number') return `${parent}[${key}]`;
  return IDENT.test(key) ? `${parent}.${key}` : `${parent}['${key.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}']`;
}

export function formatJson(value: JsonValue, indent: number | '\t' = 2): string {
  return JSON.stringify(value, null, indent);
}

export function minifyJson(value: JsonValue): string {
  return JSON.stringify(value);
}

/** Ordena as chaves dos objetos (recursivamente por padrão); arrays mantêm a ordem */
export function sortKeys(value: JsonValue, deep = true, locale = 'en'): JsonValue {
  if (Array.isArray(value)) return deep ? value.map((v) => sortKeys(v, deep, locale)) : value;
  if (value && typeof value === 'object') {
    const out: Record<string, JsonValue> = {};
    for (const k of Object.keys(value).sort((a, b) => a.localeCompare(b, locale))) {
      Object.defineProperty(out, k, { value: deep ? sortKeys(value[k], deep, locale) : value[k], enumerable: true, writable: true, configurable: true });
    }
    return out;
  }
  return value;
}

export interface JsonStats {
  objects: number;
  arrays: number;
  properties: number;
  strings: number;
  numbers: number;
  booleans: number;
  nulls: number;
  maxDepth: number;
  /** Tamanho do texto em UTF-8 */
  bytes: number;
  minifiedBytes: number;
}

export function utf8Length(text: string): number {
  return new TextEncoder().encode(text).length;
}

export function jsonStats(value: JsonValue, text: string): JsonStats {
  const s: JsonStats = { objects: 0, arrays: 0, properties: 0, strings: 0, numbers: 0, booleans: 0, nulls: 0, maxDepth: 0, bytes: utf8Length(text), minifiedBytes: utf8Length(JSON.stringify(value)) };
  const stack: [JsonValue, number][] = [[value, 1]];
  while (stack.length) {
    const [v, d] = stack.pop()!;
    if (Array.isArray(v)) {
      s.arrays++;
      s.maxDepth = Math.max(s.maxDepth, d);
      for (const x of v) stack.push([x, d + 1]);
    } else if (v && typeof v === 'object') {
      s.objects++;
      s.maxDepth = Math.max(s.maxDepth, d);
      for (const k of Object.keys(v)) {
        s.properties++;
        stack.push([v[k], d + 1]);
      }
    } else {
      s.maxDepth = Math.max(s.maxDepth, d - 1);
      if (v === null) s.nulls++;
      else if (typeof v === 'string') s.strings++;
      else if (typeof v === 'number') s.numbers++;
      else s.booleans++;
    }
  }
  return s;
}

export type JsonKind = 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';

export function kindOf(v: JsonValue): JsonKind {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  return typeof v as JsonKind;
}

/** Linha da árvore (só os nós visíveis, conforme os caminhos expandidos) */
export interface TreeRow {
  path: string;
  key: string | number | null;
  depth: number;
  kind: JsonKind;
  /** Resumo do valor: texto do primitivo ou contagem de filhos */
  preview: string;
  size: number;
  expandable: boolean;
  expanded: boolean;
}

export function preview(v: JsonValue, max = 80): string {
  if (typeof v === 'string') {
    const s = JSON.stringify(v);
    return s.length > max ? `${s.slice(0, max - 1)}…"` : s;
  }
  return String(v);
}

/** Achata a árvore em linhas visíveis, com limite para manter a interface responsiva */
export function treeRows(root: JsonValue, expanded: ReadonlySet<string>, limit = 3000): { rows: TreeRow[]; truncated: boolean } {
  const rows: TreeRow[] = [];
  const walk = (v: JsonValue, key: string | number | null, path: string, depth: number): boolean => {
    if (rows.length >= limit) return false;
    const kind = kindOf(v);
    const size = kind === 'array' ? (v as JsonValue[]).length : kind === 'object' ? Object.keys(v as object).length : 0;
    const expandable = (kind === 'array' || kind === 'object') && size > 0;
    const isOpen = expandable && expanded.has(path);
    rows.push({ path, key, depth, kind, preview: expandable || kind === 'array' || kind === 'object' ? '' : preview(v), size, expandable, expanded: isOpen });
    if (!isOpen) return true;
    if (kind === 'array') {
      const arr = v as JsonValue[];
      for (let i = 0; i < arr.length; i++) if (!walk(arr[i], i, childPath(path, i), depth + 1)) return false;
    } else {
      const obj = v as Record<string, JsonValue>;
      for (const k of Object.keys(obj)) if (!walk(obj[k], k, childPath(path, k), depth + 1)) return false;
    }
    return true;
  };
  const complete = walk(root, null, '$', 0);
  return { rows, truncated: !complete };
}

/** Todos os caminhos de contêineres até uma profundidade (expandir tudo / até o nível N) */
export function containerPaths(root: JsonValue, maxDepth = Infinity, limit = 5000): string[] {
  const out: string[] = [];
  const walk = (v: JsonValue, path: string, depth: number) => {
    if (out.length >= limit || depth > maxDepth) return;
    if (Array.isArray(v)) {
      out.push(path);
      v.forEach((x, i) => walk(x, childPath(path, i), depth + 1));
    } else if (v && typeof v === 'object') {
      out.push(path);
      for (const k of Object.keys(v)) walk(v[k], childPath(path, k), depth + 1);
    }
  };
  walk(root, '$', 0);
  return out;
}

export interface SearchHit {
  path: string;
  /** Onde houve correspondência */
  in: 'key' | 'value';
  text: string;
}

/** Pesquisa por chaves e/ou valores primitivos (sem diferenciar maiúsculas) */
export function searchJson(root: JsonValue, query: string, opts: { keys: boolean; values: boolean }, limit = 500): SearchHit[] {
  const q = query.toLowerCase();
  const hits: SearchHit[] = [];
  if (!q) return hits;
  const walk = (v: JsonValue, path: string) => {
    if (hits.length >= limit) return;
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, childPath(path, i)));
    else if (v && typeof v === 'object') {
      for (const k of Object.keys(v)) {
        const p = childPath(path, k);
        if (opts.keys && k.toLowerCase().includes(q)) hits.push({ path: p, in: 'key', text: k });
        walk(v[k], p);
      }
    } else if (opts.values && String(v).toLowerCase().includes(q)) hits.push({ path, in: 'value', text: preview(v) });
  };
  walk(root, '$');
  return hits.slice(0, limit);
}

/** Ancestrais de um caminho (para expandir até um resultado da pesquisa) */
export function ancestors(path: string): string[] {
  const out: string[] = [];
  const re = /\.[A-Za-z_$][\w$]*|\[\d+\]|\['(?:\\.|[^'\\])*'\]/g;
  let acc = '$';
  out.push(acc);
  for (const m of path.slice(1).matchAll(re)) {
    acc += m[0];
    out.push(acc);
  }
  out.pop();
  return out;
}

export type DiffKind = 'added' | 'removed' | 'changed' | 'type';

export interface JsonDiff {
  path: string;
  kind: DiffKind;
  left?: JsonValue;
  right?: JsonValue;
}

/**
 * Comparação estrutural: objetos por chave (ordem das chaves é irrelevante) e arrays por posição.
 * "type" indica que o tipo do valor mudou (ex.: número virou string).
 */
export function diffJson(a: JsonValue, b: JsonValue, limit = 1000): JsonDiff[] {
  const out: JsonDiff[] = [];
  const walk = (x: JsonValue, y: JsonValue, path: string) => {
    if (out.length >= limit) return;
    const kx = kindOf(x);
    const ky = kindOf(y);
    if (kx !== ky) {
      out.push({ path, kind: 'type', left: x, right: y });
      return;
    }
    if (kx === 'array') {
      const ax = x as JsonValue[];
      const ay = y as JsonValue[];
      const n = Math.max(ax.length, ay.length);
      for (let i = 0; i < n; i++) {
        const p = childPath(path, i);
        if (i >= ax.length) out.push({ path: p, kind: 'added', right: ay[i] });
        else if (i >= ay.length) out.push({ path: p, kind: 'removed', left: ax[i] });
        else walk(ax[i], ay[i], p);
      }
      return;
    }
    if (kx === 'object') {
      const ox = x as Record<string, JsonValue>;
      const oy = y as Record<string, JsonValue>;
      for (const k of Object.keys(ox)) {
        const p = childPath(path, k);
        if (!Object.prototype.hasOwnProperty.call(oy, k)) out.push({ path: p, kind: 'removed', left: ox[k] });
        else walk(ox[k], oy[k], p);
      }
      for (const k of Object.keys(oy)) if (!Object.prototype.hasOwnProperty.call(ox, k)) out.push({ path: childPath(path, k), kind: 'added', right: oy[k] });
      return;
    }
    if (x !== y) out.push({ path, kind: 'changed', left: x, right: y });
  };
  walk(a, b, '$');
  return out;
}
