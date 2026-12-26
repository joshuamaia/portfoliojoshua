import { Token, TokenKind, highlight as highlightTs } from '../../playground/core/highlight';
import { highlightSql } from '../../engineering-playground/labs/sql-playground/sql.highlight';

export type { Token, TokenKind };

export type EditorLanguage = 'json' | 'yaml' | 'xml' | 'sql' | 'typescript' | 'java' | 'text';

function tokenize(code: string, pattern: RegExp, classify: (m: RegExpMatchArray) => TokenKind): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  const push = (kind: TokenKind, text: string) => {
    if (!text) return;
    const prev = tokens[tokens.length - 1];
    if (prev && prev.kind === kind) prev.text += text;
    else tokens.push({ kind, text });
  };
  for (const m of code.matchAll(pattern)) {
    const index = m.index ?? 0;
    push('plain', code.slice(last, index));
    push(classify(m), m[0]);
    last = index + m[0].length;
  }
  push('plain', code.slice(last));
  return tokens;
}

/** Chaves (string seguida de ':') em uma cor, valores string em outra, números e literais */
const JSON_PATTERN = /("(?:\\.|[^"\\\n])*"?)(\s*:)?|(-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|\b(true|false|null)\b/g;

export function highlightJson(code: string): Token[] {
  return tokenize(code, JSON_PATTERN, (m) => (m[1] ? (m[2] ? 'type' : 'string') : m[3] ? 'number' : 'keyword'));
}

const YAML_PATTERN = /(#[^\n]*)|^(\s*-?\s*)([\w.$-]+|"[^"\n]*"|'[^'\n]*')(?=\s*:(?:\s|$))|("(?:\\.|[^"\\\n])*"?|'(?:''|[^'\n])*'?)|(-?\b\d+(?:\.\d+)?\b)|\b(true|false|null|yes|no|~)\b/gm;

export function highlightYaml(code: string): Token[] {
  return tokenize(code, YAML_PATTERN, (m) => (m[1] ? 'comment' : m[3] ? 'type' : m[4] ? 'string' : m[5] ? 'number' : m[6] ? 'keyword' : 'plain'));
}

const XML_PATTERN = /(<!--[\s\S]*?(?:-->|$))|(<\/?[\w:.-]+|\/?>)|([\w:.-]+)(?==)|("[^"]*"?|'[^']*'?)/g;

export function highlightXml(code: string): Token[] {
  return tokenize(code, XML_PATTERN, (m) => (m[1] ? 'comment' : m[2] ? 'keyword' : m[3] ? 'type' : m[4] ? 'string' : 'plain'));
}

const JAVA_EXTRA = new Set(['package', 'record', 'final', 'int', 'long', 'double', 'boolean', 'char', 'byte', 'short', 'float', 'var']);

export function highlightCode(code: string, lang: EditorLanguage): Token[] {
  switch (lang) {
    case 'json':
      return highlightJson(code);
    case 'yaml':
      return highlightYaml(code);
    case 'xml':
      return highlightXml(code);
    case 'sql':
      return highlightSql(code);
    case 'typescript':
      return highlightTs(code);
    case 'java':
      return highlightTs(code, JAVA_EXTRA);
    default:
      return code ? [{ kind: 'plain', text: code }] : [];
  }
}
