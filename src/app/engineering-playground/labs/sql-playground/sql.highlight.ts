import { Token, TokenKind } from '../../../playground/core/highlight';

const KEYWORDS = new Set(
  (
    'select from where and or not in is null like between exists as on join inner left right full outer cross natural using ' +
    'group by having order asc desc limit offset distinct all union intersect except case when then else end with recursive ' +
    'insert into values update set delete create table view index if drop alter add column primary key foreign references ' +
    'unique check default constraint begin commit rollback transaction savepoint release conflict do nothing replace ' +
    'explain query plan pragma over partition rows range preceding following current row unbounded filter window ' +
    'returning collate escape glob cast true false'
  ).split(' '),
);

const TYPES = new Set('integer int real text blob numeric boolean date datetime varchar char float double decimal'.split(' '));

const FUNCTIONS = new Set(
  (
    'count sum avg min max total round abs coalesce ifnull nullif length lower upper substr substring trim ltrim rtrim instr ' +
    'replace printf format strftime date time datetime julianday group_concat row_number rank dense_rank ntile lag lead ' +
    'first_value last_value nth_value percent_rank cume_dist typeof random total_changes changes last_insert_rowid iif'
  ).split(' '),
);

/** Comentários (-- e /* *\/), strings ('...'), identificadores entre aspas ("..."), números e palavras */
const PATTERN = /(--[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|('(?:''|[^'])*'?)|("(?:""|[^"])*"?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w]*)/g;

// #region snippet:sql-highlight
/**
 * Destaque de sintaxe SQL por expressões regulares. Cobre o texto inteiro (inclusive strings
 * ainda não fechadas enquanto o usuário digita), então concatenar os tokens devolve o original.
 */
export function highlightSql(code: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  const push = (kind: TokenKind, text: string) => {
    if (!text) return;
    const prev = tokens[tokens.length - 1];
    if (prev && prev.kind === kind) prev.text += text;
    else tokens.push({ kind, text });
  };
  for (const m of code.matchAll(PATTERN)) {
    const index = m.index ?? 0;
    push('plain', code.slice(last, index));
    const [text, comment, str, quoted, num, word] = m;
    if (comment) push('comment', text);
    else if (str) push('string', text);
    else if (quoted) push('plain', text);
    else if (num) push('number', text);
    else if (word) {
      const w = word.toLowerCase();
      const next = code.slice(index + text.length).trimStart()[0];
      push(KEYWORDS.has(w) ? 'keyword' : TYPES.has(w) ? 'type' : FUNCTIONS.has(w) && next === '(' ? 'function' : 'plain', text);
    }
    last = index + text.length;
  }
  push('plain', code.slice(last));
  return tokens;
}
// #endregion
