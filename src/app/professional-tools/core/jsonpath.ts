import { JsonValue, childPath } from './json';

/**
 * Subconjunto do JSONPath (RFC 9535) avaliado por um interpretador próprio: nada de eval ou
 * new Function (a CSP do site também os bloqueia). Suporta: $ · .nome · ['nome'] · [n] · [-n] ·
 * [*] · .* · .. (descendentes) · [a,b] · [início:fim:passo] · filtros [?(@.x > 1 && @.y == 'a')]
 * com ==, !=, <, <=, >, >=, &&, ||, ! e teste de existência [?(@.x)]. Funções e regex em filtros
 * não são suportadas.
 */

export interface PathMatch {
  path: string;
  value: JsonValue;
}

export class JsonPathError extends Error {
  constructor(
    message: string,
    readonly at: number,
  ) {
    super(message);
  }
}

type Selector =
  | { t: 'name'; name: string }
  | { t: 'index'; index: number }
  | { t: 'wild' }
  | { t: 'slice'; start: number | null; end: number | null; step: number }
  | { t: 'union'; items: Selector[] }
  | { t: 'filter'; expr: Expr };

interface Segment {
  descendant: boolean;
  sel: Selector;
}

type Expr =
  | { t: 'lit'; value: JsonValue }
  | { t: 'path'; root: '@' | '$'; segs: Segment[] }
  | { t: 'not'; e: Expr }
  | { t: 'and' | 'or'; a: Expr; b: Expr }
  | { t: 'cmp'; op: '==' | '!=' | '<' | '<=' | '>' | '>='; a: Expr; b: Expr };

const MAX_RESULTS = 5000;
const MAX_LENGTH = 1000;

class Parser {
  i = 0;
  constructor(readonly s: string) {}

  fail(msg: string): never {
    throw new JsonPathError(msg, this.i);
  }

  ws(): void {
    while (this.s[this.i] === ' ') this.i++;
  }

  peek(str: string): boolean {
    return this.s.startsWith(str, this.i);
  }

  eat(str: string): boolean {
    if (this.peek(str)) {
      this.i += str.length;
      return true;
    }
    return false;
  }

  expect(str: string): void {
    if (!this.eat(str)) this.fail(`expected ${str}`);
  }

  name(): string {
    const m = /^[A-Za-z_$\u00C0-\uFFFF][\w$\u00C0-\uFFFF-]*/.exec(this.s.slice(this.i));
    if (!m) this.fail('expected name');
    this.i += m[0].length;
    return m[0];
  }

  string(): string {
    const q = this.s[this.i];
    if (q !== "'" && q !== '"') this.fail('expected string');
    this.i++;
    let out = '';
    while (this.i < this.s.length && this.s[this.i] !== q) {
      if (this.s[this.i] === '\\') {
        this.i++;
        const e = this.s[this.i];
        out += e === 'n' ? '\n' : e === 't' ? '\t' : e;
      } else out += this.s[this.i];
      this.i++;
    }
    if (this.s[this.i] !== q) this.fail('unterminated string');
    this.i++;
    return out;
  }

  int(): number | null {
    const m = /^-?\d+/.exec(this.s.slice(this.i));
    if (!m) return null;
    this.i += m[0].length;
    return Number(m[0]);
  }

  /** Segmentos após $ ou @ */
  segments(inFilter: boolean): Segment[] {
    const segs: Segment[] = [];
    for (;;) {
      if (inFilter) this.ws();
      if (this.eat('..')) {
        if (this.eat('*')) segs.push({ descendant: true, sel: { t: 'wild' } });
        else if (this.peek('[')) segs.push({ descendant: true, sel: this.bracket() });
        else segs.push({ descendant: true, sel: { t: 'name', name: this.name() } });
      } else if (this.eat('.')) {
        if (this.eat('*')) segs.push({ descendant: false, sel: { t: 'wild' } });
        else segs.push({ descendant: false, sel: { t: 'name', name: this.name() } });
      } else if (this.peek('[')) {
        segs.push({ descendant: false, sel: this.bracket() });
      } else return segs;
    }
  }

  bracket(): Selector {
    this.expect('[');
    this.ws();
    const items: Selector[] = [];
    for (;;) {
      this.ws();
      items.push(this.bracketItem());
      this.ws();
      if (this.eat(',')) continue;
      this.expect(']');
      break;
    }
    return items.length === 1 ? items[0] : { t: 'union', items };
  }

  bracketItem(): Selector {
    if (this.eat('*')) return { t: 'wild' };
    if (this.peek("'") || this.peek('"')) return { t: 'name', name: this.string() };
    if (this.eat('?')) {
      this.ws();
      const paren = this.eat('(');
      const expr = this.or();
      this.ws();
      if (paren) this.expect(')');
      return { t: 'filter', expr };
    }
    const start = this.int();
    this.ws();
    if (this.eat(':')) {
      this.ws();
      const end = this.int();
      this.ws();
      let step = 1;
      if (this.eat(':')) {
        this.ws();
        step = this.int() ?? 1;
      }
      if (step === 0) this.fail('step 0');
      return { t: 'slice', start, end, step };
    }
    if (start === null) this.fail('invalid selector');
    return { t: 'index', index: start };
  }

  or(): Expr {
    let a = this.and();
    for (;;) {
      this.ws();
      if (!this.eat('||')) return a;
      a = { t: 'or', a, b: this.and() };
    }
  }

  and(): Expr {
    let a = this.unary();
    for (;;) {
      this.ws();
      if (!this.eat('&&')) return a;
      a = { t: 'and', a, b: this.unary() };
    }
  }

  unary(): Expr {
    this.ws();
    if (this.eat('!')) return { t: 'not', e: this.unary() };
    if (this.eat('(')) {
      const e = this.or();
      this.ws();
      this.expect(')');
      return e;
    }
    const a = this.operand();
    this.ws();
    const op = (['==', '!=', '<=', '>=', '<', '>'] as const).find((o) => this.peek(o));
    if (!op) return a;
    this.i += op.length;
    this.ws();
    return { t: 'cmp', op, a, b: this.operand() };
  }

  operand(): Expr {
    this.ws();
    if (this.eat('@')) return { t: 'path', root: '@', segs: this.segments(true) };
    if (this.eat('$')) return { t: 'path', root: '$', segs: this.segments(true) };
    if (this.peek("'") || this.peek('"')) return { t: 'lit', value: this.string() };
    if (this.eat('true')) return { t: 'lit', value: true };
    if (this.eat('false')) return { t: 'lit', value: false };
    if (this.eat('null')) return { t: 'lit', value: null };
    const m = /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(this.s.slice(this.i));
    if (m) {
      this.i += m[0].length;
      return { t: 'lit', value: Number(m[0]) };
    }
    this.fail('expected value');
  }
}

export function parseJsonPath(expr: string): Segment[] {
  const s = expr.trim();
  if (s.length > MAX_LENGTH) throw new JsonPathError('too long', MAX_LENGTH);
  const p = new Parser(s);
  if (!p.eat('$')) p.fail('must start with $');
  const segs = p.segments(false);
  if (p.i < s.length) p.fail('unexpected character');
  return segs;
}

function children(node: PathMatch): PathMatch[] {
  const v = node.value;
  if (Array.isArray(v)) return v.map((x, i) => ({ path: childPath(node.path, i), value: x }));
  if (v && typeof v === 'object') return Object.keys(v).map((k) => ({ path: childPath(node.path, k), value: v[k] }));
  return [];
}

function descendantsAndSelf(node: PathMatch, out: PathMatch[]): void {
  out.push(node);
  if (out.length > MAX_RESULTS * 4) throw new JsonPathError('too many nodes', 0);
  for (const c of children(node)) descendantsAndSelf(c, out);
}

function select(node: PathMatch, sel: Selector, root: JsonValue): PathMatch[] {
  const v = node.value;
  switch (sel.t) {
    case 'name':
      return v && typeof v === 'object' && !Array.isArray(v) && Object.prototype.hasOwnProperty.call(v, sel.name)
        ? [{ path: childPath(node.path, sel.name), value: v[sel.name] }]
        : [];
    case 'index': {
      if (!Array.isArray(v)) return [];
      const i = sel.index < 0 ? v.length + sel.index : sel.index;
      return i >= 0 && i < v.length ? [{ path: childPath(node.path, i), value: v[i] }] : [];
    }
    case 'wild':
      return children(node);
    case 'slice': {
      if (!Array.isArray(v)) return [];
      const n = v.length;
      const norm = (x: number) => (x < 0 ? Math.max(n + x, 0) : Math.min(x, n));
      const out: PathMatch[] = [];
      if (sel.step > 0) {
        const start = sel.start === null ? 0 : norm(sel.start);
        const end = sel.end === null ? n : norm(sel.end);
        for (let i = start; i < end; i += sel.step) out.push({ path: childPath(node.path, i), value: v[i] });
      } else {
        const start = sel.start === null ? n - 1 : Math.min(norm(sel.start), n - 1);
        const end = sel.end === null ? -1 : norm(sel.end);
        for (let i = start; i > end; i += sel.step) out.push({ path: childPath(node.path, i), value: v[i] });
      }
      return out;
    }
    case 'union':
      return sel.items.flatMap((s) => select(node, s, root));
    case 'filter':
      return children(node).filter((c) => truthy(evalExpr(sel.expr, c.value, root)));
  }
}

function run(segs: Segment[], start: PathMatch, root: JsonValue): PathMatch[] {
  let current = [start];
  for (const seg of segs) {
    const next: PathMatch[] = [];
    for (const node of current) {
      if (seg.descendant) {
        const all: PathMatch[] = [];
        descendantsAndSelf(node, all);
        for (const d of all) next.push(...select(d, seg.sel, root));
      } else next.push(...select(node, seg.sel, root));
      if (next.length > MAX_RESULTS) throw new JsonPathError('too many results', 0);
    }
    current = next;
  }
  return current;
}

/** Valor ausente (caminho que não existe) é diferente de null */
const NOTHING = Symbol('nothing');
type Val = JsonValue | typeof NOTHING;

function evalExpr(e: Expr, current: JsonValue, root: JsonValue): Val | boolean {
  switch (e.t) {
    case 'lit':
      return e.value;
    case 'path': {
      const r = run(e.segs, { path: '$', value: e.root === '@' ? current : root }, root);
      return r.length ? r[0].value : NOTHING;
    }
    case 'not':
      return !truthy(evalExpr(e.e, current, root));
    case 'and':
      return truthy(evalExpr(e.a, current, root)) && truthy(evalExpr(e.b, current, root));
    case 'or':
      return truthy(evalExpr(e.a, current, root)) || truthy(evalExpr(e.b, current, root));
    case 'cmp':
      return compare(e.op, evalExpr(e.a, current, root), evalExpr(e.b, current, root));
  }
}

function truthy(v: Val | boolean): boolean {
  // Existência: um caminho que existe é verdadeiro, mesmo com valor false ou null (RFC 9535)
  if (v === NOTHING) return false;
  if (typeof v === 'boolean') return v;
  return true;
}

function deepEqual(a: JsonValue, b: JsonValue): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function compare(op: string, a: Val | boolean, b: Val | boolean): boolean {
  if (a === NOTHING || b === NOTHING) return op === '!=' ? a !== b : op === '==' ? a === b : false;
  if (op === '==') return deepEqual(a as JsonValue, b as JsonValue);
  if (op === '!=') return !deepEqual(a as JsonValue, b as JsonValue);
  const bothNum = typeof a === 'number' && typeof b === 'number';
  const bothStr = typeof a === 'string' && typeof b === 'string';
  if (!bothNum && !bothStr) return false;
  const x = a as number | string;
  const y = b as number | string;
  switch (op) {
    case '<':
      return x < y;
    case '<=':
      return x <= y;
    case '>':
      return x > y;
    default:
      return x >= y;
  }
}

/** Avalia a expressão e devolve os caminhos normalizados e valores encontrados */
export function queryJsonPath(root: JsonValue, expr: string): PathMatch[] {
  return run(parseJsonPath(expr), { path: '$', value: root }, root);
}
