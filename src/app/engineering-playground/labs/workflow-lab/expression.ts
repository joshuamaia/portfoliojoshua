import { Value, Variables } from './workflow.model';

export const MAX_EXPRESSION = 200;
const MAX_DEPTH = 20;

export type ExpressionErrorCode = 'too-long' | 'syntax' | 'unknown-variable' | 'type' | 'too-deep';

export class ExpressionError extends Error {
  constructor(
    readonly code: ExpressionErrorCode,
    readonly detail = '',
  ) {
    super(`${code}: ${detail}`);
  }
}

// #region snippet:expression
type Node =
  | { k: 'value'; v: Value }
  | { k: 'var'; name: string }
  | { k: 'unary'; op: '!' | '-'; a: Node }
  | { k: 'binary'; op: string; a: Node; b: Node };

const TOKEN = /\s*(?:(\d+(?:\.\d+)?)|("[^"]*"|'[^']*')|([A-Za-z_]\w*)|(===|!==|==|!=|<=|>=|&&|\|\||[<>!+\-*/%()]))/y;
/** Precedência: do mais fraco para o mais forte */
const LEVELS = [['||', 'or'], ['&&', 'and'], ['==', '!=', '===', '!=='], ['<', '<=', '>', '>='], ['+', '-'], ['*', '/', '%']];

/**
 * Interpretador de expressões: só literais, variáveis do processo e operadores. Não há eval,
 * acesso a propriedades nem chamadas de função: "window", "constructor" ou "alert(1)" não têm
 * como ser expressos na gramática.
 */
export function parseExpression(source: string): Node {
  const text = unwrap(source);
  if (!text || text.length > MAX_EXPRESSION) throw new ExpressionError(text ? 'too-long' : 'syntax', text.slice(0, 40));
  const tokens: { type: 'num' | 'str' | 'id' | 'op'; text: string }[] = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < text.length) {
    const from = TOKEN.lastIndex;
    const m = TOKEN.exec(text);
    if (!m) throw new ExpressionError('syntax', text.slice(from, from + 12));
    tokens.push(m[1] ? { type: 'num', text: m[1] } : m[2] ? { type: 'str', text: m[2].slice(1, -1) } : m[3] ? { type: 'id', text: m[3] } : { type: 'op', text: m[4] });
  }
  let i = 0;
  let depth = 0;
  const is = (ops: readonly string[]) => tokens[i] && tokens[i].type !== 'str' && ops.includes(tokens[i].text);

  const binary = (level: number): Node => {
    if (level === LEVELS.length) return unary();
    let a = binary(level + 1);
    while (is(LEVELS[level])) a = { k: 'binary', op: tokens[i++].text, a, b: binary(level + 1) };
    return a;
  };
  const unary = (): Node => {
    if (++depth > MAX_DEPTH) throw new ExpressionError('too-deep');
    let node: Node;
    if (is(['!', '-', 'not'])) {
      const op = tokens[i++].text === '-' ? '-' : '!';
      node = { k: 'unary', op, a: unary() };
    } else if (is(['('])) {
      i++;
      node = binary(0);
      if (!is([')'])) throw new ExpressionError('syntax', ')');
      i++;
    } else node = primary();
    depth--;
    return node;
  };
  const primary = (): Node => {
    const t = tokens[i++];
    if (!t || t.type === 'op' || ['and', 'or', 'not'].includes(t.text)) throw new ExpressionError('syntax', t?.text ?? '…');
    if (t.type === 'num') return { k: 'value', v: Number(t.text) };
    if (t.type === 'str') return { k: 'value', v: t.text };
    return t.text === 'true' || t.text === 'false' ? { k: 'value', v: t.text === 'true' } : { k: 'var', name: t.text };
  };

  const ast = binary(0);
  if (i < tokens.length) throw new ExpressionError('syntax', tokens[i].text);
  return ast;
}
// #endregion

/** Aceita as formas usuais de outras ferramentas: ${expr} e =expr */
function unwrap(source: string): string {
  const s = source.trim();
  const m = /^\$\{([^{}]*)\}$/.exec(s);
  return (m ? m[1] : s.replace(/^=(?!=)/, '')).trim();
}

function run(node: Node, vars: Variables): Value {
  switch (node.k) {
    case 'value':
      return node.v;
    case 'var':
      if (!Object.hasOwn(vars, node.name)) throw new ExpressionError('unknown-variable', node.name);
      return vars[node.name];
    case 'unary': {
      const a = run(node.a, vars);
      return node.op === '!' ? !bool(a) : -num(a);
    }
    case 'binary': {
      const { op } = node;
      const a = run(node.a, vars);
      // Curto-circuito: o lado direito só é avaliado quando necessário
      if (op === '&&' || op === 'and') return bool(a) && bool(run(node.b, vars));
      if (op === '||' || op === 'or') return bool(a) || bool(run(node.b, vars));
      const b = run(node.b, vars);
      if (op === '==' || op === '===') return a === b;
      if (op === '!=' || op === '!==') return a !== b;
      if (op === '+' && typeof a === 'string' && typeof b === 'string') return (a + b).slice(0, MAX_EXPRESSION);
      const [x, y] = [num(a), num(b)];
      if (op === '<') return x < y;
      if (op === '<=') return x <= y;
      if (op === '>') return x > y;
      if (op === '>=') return x >= y;
      const r = op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? x / y : x % y;
      if (!Number.isFinite(r)) throw new ExpressionError('type', op);
      return Math.round(r * 1e6) / 1e6;
    }
  }
}

const bool = (v: Value): boolean => {
  if (typeof v !== 'boolean') throw new ExpressionError('type', String(v));
  return v;
};
const num = (v: Value): number => {
  if (typeof v !== 'number') throw new ExpressionError('type', String(v));
  return v;
};

export const evaluate = (source: string, vars: Variables): Value => run(parseExpression(source), vars);

/** Condição de um fluxo: precisa resultar em verdadeiro ou falso */
export const evaluateCondition = (source: string, vars: Variables): boolean => bool(evaluate(source, vars));

/** "total = valor * 1.1; urgente = total > 500" → pares nome/expressão, já validados */
export function parseAssignments(source: string): { name: string; expression: string }[] {
  const parts = source.split(';').map((p) => p.trim()).filter(Boolean);
  if (parts.length > 10) throw new ExpressionError('too-long');
  return parts.map((part) => {
    const m = /^([A-Za-z_]\w{0,39})\s*=(?!=)\s*(.+)$/.exec(part);
    if (!m || RESERVED.has(m[1])) throw new ExpressionError('syntax', part.slice(0, 40));
    parseExpression(m[2]);
    return { name: m[1], expression: m[2] };
  });
}

const RESERVED = new Set(['true', 'false', 'and', 'or', 'not', '__proto__', 'constructor', 'prototype']);
export const isVariableName = (name: string): boolean => /^[A-Za-z_]\w{0,39}$/.test(name) && !RESERVED.has(name);
