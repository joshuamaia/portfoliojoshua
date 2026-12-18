/**
 * Destaque de sintaxe TypeScript mínimo, sem dependências: um tokenizador por
 * expressões regulares que classifica comentários, strings, números, palavras-chave,
 * tipos e chamadas de função. O resultado vira <span>s no template (sem innerHTML).
 */
export type TokenKind = 'plain' | 'comment' | 'string' | 'number' | 'keyword' | 'type' | 'function';

export interface Token {
  kind: TokenKind;
  text: string;
}

/** Palavras reservadas só do Java (exemplos educacionais do Engineering Playground) */
export const JAVA_KEYWORDS: ReadonlySet<string> = new Set([
  'boolean', 'byte', 'char', 'default', 'double', 'final', 'float', 'int', 'long', 'package', 'permits', 'record', 'sealed', 'short', 'super',
  'synchronized', 'throws', 'var', 'volatile',
]);

const KEYWORDS = new Set([
  'abstract', 'as', 'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'default',
  'do', 'else', 'export', 'extends', 'false', 'finally', 'for', 'function', 'if', 'implements', 'import',
  'in', 'instanceof', 'interface', 'let', 'new', 'null', 'of', 'private', 'protected', 'public', 'readonly',
  'return', 'static', 'switch', 'this', 'throw', 'true', 'try', 'type', 'typeof', 'undefined', 'void', 'while',
  'yield', 'keyof',
]);

const PATTERN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\[\s\S]|[^`\\])*`|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)/g;

export function highlight(code: string, extraKeywords?: ReadonlySet<string>): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  const push = (kind: TokenKind, text: string) => {
    if (!text) return;
    const previous = tokens[tokens.length - 1];
    if (previous && previous.kind === kind) previous.text += text;
    else tokens.push({ kind, text });
  };

  for (const match of code.matchAll(PATTERN)) {
    const index = match.index ?? 0;
    push('plain', code.slice(last, index));
    const [text, comment, string, number, word] = match;
    if (comment) push('comment', text);
    else if (string) push('string', text);
    else if (number) push('number', text);
    else if (word) {
      if (KEYWORDS.has(word) || extraKeywords?.has(word)) push('keyword', word);
      else if (/^[A-Z]/.test(word)) push('type', word);
      else if (/^\s*\(/.test(code.slice(index + word.length))) push('function', word);
      else push('plain', word);
    }
    last = index + text.length;
  }
  push('plain', code.slice(last));
  return tokens;
}
