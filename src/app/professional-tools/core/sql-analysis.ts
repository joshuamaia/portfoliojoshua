/**
 * Análise textual de SQL (sem executar): tokenização que respeita textos e comentários, divisão em
 * instruções, formatação e verificações heurísticas. As heurísticas são marcadas como tal na
 * interface e ficam separadas do que o SQLite devolve (EXPLAIN QUERY PLAN).
 */

export type SqlTokKind = 'word' | 'quoted' | 'string' | 'number' | 'comment' | 'punct' | 'space';

export interface SqlTok {
  kind: SqlTokKind;
  text: string;
  at: number;
}

export function tokenizeSql(src: string): SqlTok[] {
  const out: SqlTok[] = [];
  let i = 0;
  const push = (kind: SqlTokKind, end: number) => {
    out.push({ kind, text: src.slice(i, end), at: i });
    i = end;
  };
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      let j = i + 1;
      while (j < src.length && /\s/.test(src[j])) j++;
      push('space', j);
    } else if (c === '-' && src[i + 1] === '-') {
      const j = src.indexOf('\n', i);
      push('comment', j < 0 ? src.length : j);
    } else if (c === '/' && src[i + 1] === '*') {
      const j = src.indexOf('*/', i + 2);
      push('comment', j < 0 ? src.length : j + 2);
    } else if (c === "'" || c === '"' || c === '`' || c === '[') {
      const close = c === '[' ? ']' : c;
      let j = i + 1;
      while (j < src.length) {
        if (src[j] === close) {
          if (src[j + 1] === close && close !== ']') {
            j += 2;
            continue;
          }
          break;
        }
        j++;
      }
      push(c === "'" ? 'string' : 'quoted', Math.min(src.length, j + 1));
    } else if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] ?? ''))) {
      const m = /^(?:0x[0-9a-f]+|\d*\.?\d+(?:e[-+]?\d+)?)/i.exec(src.slice(i, i + 64));
      push('number', i + (m ? m[0].length : 1));
    } else if (/[A-Za-z_\u00C0-\uFFFF]/.test(c)) {
      const m = /^[A-Za-z_\u00C0-\uFFFF][\w$\u00C0-\uFFFF]*/.exec(src.slice(i, i + 256))!;
      push('word', i + m[0].length);
    } else {
      // operadores de dois caracteres
      const two = src.slice(i, i + 2);
      push('punct', i + (['<=', '>=', '<>', '!=', '||', '=='].includes(two) ? 2 : 1));
    }
  }
  return out;
}

/** Instruções do script (pelo ";" fora de textos e comentários), sem as vazias */
export function splitStatements(src: string): { text: string; at: number }[] {
  const toks = tokenizeSql(src);
  const out: { text: string; at: number }[] = [];
  let start = 0;
  let depthBegin = 0;
  for (const t of toks) {
    // CREATE TRIGGER … BEGIN … END; contém ";" internos
    if (t.kind === 'word') {
      const u = t.text.toUpperCase();
      if (u === 'BEGIN' && /\bTRIGGER\b/i.test(src.slice(start, t.at))) depthBegin++;
      else if (u === 'END' && depthBegin > 0) depthBegin--;
    }
    if (t.kind === 'punct' && t.text === ';' && depthBegin === 0) {
      const text = src.slice(start, t.at + 1).trim();
      if (stripComments(text).replace(/;/g, '').trim()) out.push({ text, at: start });
      start = t.at + 1;
    }
  }
  const tail = src.slice(start).trim();
  if (stripComments(tail).trim()) out.push({ text: tail, at: start });
  return out;
}

export function stripComments(src: string): string {
  return tokenizeSql(src)
    .filter((t) => t.kind !== 'comment')
    .map((t) => t.text)
    .join('');
}

const KEYWORDS = new Set(
  (
    'select from where and or not in is null like glob between exists case when then else end as on join inner left right full outer cross natural using group by having order asc desc ' +
    'limit offset union all intersect except distinct insert into values update set delete create table view index unique primary key foreign references default check constraint ' +
    'drop alter add column rename to if begin commit rollback transaction with recursive explain query plan pragma replace autoincrement collate cast vacuum attach detach trigger ' +
    'returning over partition window rows range preceding following current row filter conflict do nothing integer text real blob numeric without rowid analyze ' +
    // funções comuns também vão para maiúsculas
    'count sum avg min max total round abs coalesce ifnull nullif length lower upper substr trim instr printf strftime date time datetime julianday group_concat row_number rank dense_rank lag lead iif typeof'
  ).split(' '),
);

const NEWLINE_BEFORE = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'UNION', 'UNION ALL', 'INTERSECT', 'EXCEPT', 'VALUES', 'SET', 'RETURNING', 'WINDOW'];
const JOINS = ['JOIN', 'INNER JOIN', 'LEFT JOIN', 'LEFT OUTER JOIN', 'RIGHT JOIN', 'FULL JOIN', 'CROSS JOIN', 'NATURAL JOIN'];

/**
 * Formatação simples: palavras-chave em maiúsculas, cada cláusula numa linha, AND/OR indentados e
 * subconsultas recuadas. Textos, identificadores entre aspas e comentários não são alterados.
 */
export function formatSql(src: string): string {
  return splitStatements(src)
    .map((s) => formatStatement(s.text))
    .join('\n\n');
}

function formatStatement(sql: string): string {
  const toks = tokenizeSql(sql).filter((t) => t.kind !== 'space');
  let out = '';
  // recuo atual e pilha de parênteses (subconsultas recuam a partir da linha que as abriu)
  const indents = [0];
  const parens: { sub: boolean; indent: number }[] = [];
  const pad = () => ' '.repeat(indents[indents.length - 1]);
  const lineIndent = () => (out.split('\n').pop() ?? '').match(/^ */)![0].length;
  const newline = () => {
    out = out.replace(/[ \t]+$/, '');
    out += '\n' + pad();
  };
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k];
    let text = t.text;
    if (t.kind === 'word' && KEYWORDS.has(text.toLowerCase())) text = text.toUpperCase();
    const two = t.kind === 'word' ? `${text} ${(toks[k + 1]?.text ?? '').toUpperCase()}` : '';
    const three = t.kind === 'word' ? `${two} ${(toks[k + 2]?.text ?? '').toUpperCase()}` : '';
    const isClause = t.kind === 'word' && (NEWLINE_BEFORE.includes(text) || NEWLINE_BEFORE.includes(two));
    const isJoin = t.kind === 'word' && (JOINS.includes(text) || JOINS.includes(two) || JOINS.includes(three));
    if (out && (isClause || isJoin) && !(text === 'SELECT' && /\(\s*$/.test(out)) && !(text === 'BY' || (text === 'JOIN' && /(?:LEFT|RIGHT|INNER|OUTER|CROSS|FULL|NATURAL)$/.test(out)) || (text === 'OUTER' && /(?:LEFT|RIGHT|FULL)$/.test(out)) || (text === 'ALL' && /UNION$/.test(out)))) newline();
    else if (out && t.kind === 'word' && (text === 'AND' || text === 'OR') && !/BETWEEN [^\n]*$/.test(out.split('\n').pop() ?? '')) {
      newline();
      out += '  ';
    }
    if (t.kind === 'comment') {
      out += (out && !out.endsWith('\n') && !out.endsWith(' ') ? ' ' : '') + text;
      if (text.startsWith('--')) newline();
      continue;
    }
    if (t.kind === 'punct') {
      if (text === '(') {
        out += (/[\w)"'\]`]$/.test(out) && !/\b(?:IN|VALUES|AS|EXISTS|USING|ON|AND|OR|NOT|WHERE)$/i.test(out) && !/\b(?:INTO|TABLE|EXISTS|VIEW)\s+[\w"`.[\]]+$/i.test(out) ? '' : out && !out.endsWith(' ') && !out.endsWith('\n') ? ' ' : '') + '(';
        const next = toks[k + 1];
        const sub = next?.kind === 'word' && ['SELECT', 'WITH'].includes(next.text.toUpperCase());
        const base = lineIndent();
        parens.push({ sub, indent: base });
        if (sub) {
          indents.push(base + 2);
          newline();
        }
        continue;
      }
      if (text === ')') {
        const open = parens.pop();
        if (open?.sub) {
          indents.pop();
          out = out.replace(/\s+$/, '') + '\n' + ' '.repeat(open.indent) + ')';
        } else out = out.replace(/ $/, '') + ')';
        continue;
      }
      if (text === ',') {
        out = out.replace(/ $/, '') + ', ';
        continue;
      }
      if (text === ';') {
        out = out.replace(/\s+$/, '') + ';';
        continue;
      }
      if (text === '.') {
        out = out.replace(/ $/, '') + '.';
        continue;
      }
    }
    const glue = !out || out.endsWith('\n') || out.endsWith(' ') || out.endsWith('(') || out.endsWith('.') || /\n\s*$/.test(out);
    out += (glue ? '' : ' ') + text;
    if (t.kind === 'punct' && text !== '*') out += ' ';
  }
  return out
    .split('\n')
    .map((l) => l.replace(/\s+$/, ''))
    .join('\n')
    .trim();
}

// ---------- Heurísticas ----------

export type FindingCode =
  | 'select-star'
  | 'no-where-delete'
  | 'no-where-update'
  | 'destructive-ddl'
  | 'no-filter'
  | 'cartesian'
  | 'leading-wildcard'
  | 'function-on-column'
  | 'scan-with-filter'
  | 'temp-btree';

export type FindingSeverity = 'danger' | 'warning' | 'info';

export interface Finding {
  code: FindingCode;
  severity: FindingSeverity;
  /** índice da instrução no script */
  statement: number;
  /** origem: heurística textual ou interpretação de uma linha do plano do SQLite */
  source: 'heuristic' | 'plan';
  detail?: string;
}

function words(sql: string): string[] {
  return tokenizeSql(sql)
    .filter((t) => t.kind !== 'space' && t.kind !== 'comment')
    .map((t) => (t.kind === 'word' ? t.text.toUpperCase() : t.text));
}

export function statementKind(sql: string): string {
  const w = words(sql);
  if (w[0] === 'WITH') {
    // tipo da instrução principal depois das CTEs
    let depth = 0;
    for (let i = 1; i < w.length; i++) {
      if (w[i] === '(') depth++;
      else if (w[i] === ')') depth--;
      else if (depth === 0 && ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'REPLACE'].includes(w[i])) return w[i];
    }
  }
  if (w[0] === 'EXPLAIN') return 'EXPLAIN';
  return w[0] ?? '';
}

/** Verificações textuais de uma instrução (sem acesso ao banco) */
export function lintStatement(sql: string, statement: number): Finding[] {
  const f: Finding[] = [];
  const w = words(sql);
  const kind = statementKind(sql);
  const add = (code: FindingCode, severity: FindingSeverity, detail?: string) => f.push({ code, severity, statement, source: 'heuristic', detail });
  const top = topLevel(w);
  if (kind === 'DELETE' && !top.includes('WHERE')) add('no-where-delete', 'danger');
  if (kind === 'UPDATE' && !top.includes('WHERE')) add('no-where-update', 'danger');
  if (['DROP', 'ALTER'].includes(w[0]) || (w[0] === 'DELETE' && false)) add('destructive-ddl', 'danger', `${w[0]} ${w[1] ?? ''}`.trim());
  if (kind === 'SELECT') {
    for (let i = 0; i < w.length - 1; i++) if (w[i] === 'SELECT' && (w[i + 1] === '*' || (w[i + 1] === 'DISTINCT' && w[i + 2] === '*'))) add('select-star', 'warning');
    if (!top.includes('WHERE') && !top.includes('LIMIT') && top.includes('FROM') && !top.includes('GROUP') && !hasAggregateOnly(w)) add('no-filter', 'info');
    // FROM a, b sem condição ou JOIN sem ON/USING
    const fromIdx = top.indexOf('FROM');
    if (fromIdx >= 0) {
      const end = ['WHERE', 'GROUP', 'ORDER', 'LIMIT', 'HAVING', 'UNION', 'EXCEPT', 'INTERSECT', 'WINDOW'].map((k) => top.indexOf(k, fromIdx)).filter((x) => x > 0);
      const fromPart = top.slice(fromIdx + 1, end.length ? Math.min(...end) : top.length);
      const commas = fromPart.filter((x) => x === ',').length;
      if (commas > 0 && !top.includes('WHERE')) add('cartesian', 'warning', 'FROM a, b');
      for (let i = 0; i < fromPart.length; i++) {
        if (fromPart[i] !== 'JOIN' || fromPart[i - 1] === 'CROSS' || fromPart[i - 1] === 'NATURAL') continue;
        // procura ON/USING antes do próximo JOIN
        let j = i + 1;
        let ok = false;
        while (j < fromPart.length && fromPart[j] !== 'JOIN') {
          if (fromPart[j] === 'ON' || fromPart[j] === 'USING') ok = true;
          j++;
        }
        if (!ok) add('cartesian', 'warning', 'JOIN … (ON?)');
      }
      if (fromPart.includes('CROSS')) add('cartesian', 'info', 'CROSS JOIN');
    }
  }
  // LIKE '%…' e funções sobre colunas no WHERE impedem índices
  const tokens = tokenizeSql(sql).filter((t) => t.kind !== 'space' && t.kind !== 'comment');
  for (let i = 0; i < tokens.length - 1; i++) {
    if (tokens[i].kind === 'word' && tokens[i].text.toUpperCase() === 'LIKE' && tokens[i + 1].kind === 'string' && tokens[i + 1].text.startsWith("'%")) add('leading-wildcard', 'info', tokens[i + 1].text);
  }
  const whereAt = w.indexOf('WHERE');
  if (whereAt >= 0) {
    const where = w.slice(whereAt);
    for (let i = 0; i < where.length - 2; i++) if (['LOWER', 'UPPER', 'SUBSTR', 'DATE', 'STRFTIME', 'TRIM', 'ABS', 'IFNULL', 'COALESCE'].includes(where[i]) && where[i + 1] === '(') add('function-on-column', 'info', where[i]);
  }
  return dedupe(f);
}

function hasAggregateOnly(w: string[]): boolean {
  const sel = w.indexOf('SELECT');
  const from = w.indexOf('FROM');
  const cols = w.slice(sel + 1, from);
  return cols.length > 0 && ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'TOTAL', 'GROUP_CONCAT'].includes(cols[0]) && !cols.includes(',');
}

/** Palavras fora de parênteses (nível da instrução principal) */
function topLevel(w: string[]): string[] {
  const out: string[] = [];
  let depth = 0;
  for (const x of w) {
    if (x === '(') depth++;
    else if (x === ')') depth--;
    else if (depth === 0) out.push(x);
    if (x === '(' || x === ')') if (depth === 0) out.push(x);
  }
  return out;
}

function dedupe(f: Finding[]): Finding[] {
  const seen = new Set<string>();
  return f.filter((x) => {
    const k = `${x.code}|${x.detail ?? ''}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

// ---------- Plano do SQLite ----------

export interface PlanRow {
  id: number;
  parent: number;
  detail: string;
}

export interface PlanNode {
  id: number;
  detail: string;
  children: PlanNode[];
}

export function planTree(rows: PlanRow[]): PlanNode[] {
  const nodes = new Map<number, PlanNode>();
  const roots: PlanNode[] = [];
  for (const r of rows) nodes.set(r.id, { id: r.id, detail: r.detail, children: [] });
  for (const r of rows) {
    const n = nodes.get(r.id)!;
    const p = nodes.get(r.parent);
    if (p && r.parent !== r.id) p.children.push(n);
    else roots.push(n);
  }
  return roots;
}

/**
 * Interpreta linhas do plano: "SCAN tabela" (sem índice) numa consulta com WHERE sugere avaliar um
 * índice nas colunas filtradas; "USE TEMP B-TREE" indica ordenação/agrupamento sem índice.
 */
export function planFindings(rows: PlanRow[], sql: string, statement: number): Finding[] {
  const f: Finding[] = [];
  const w = words(sql);
  const top = topLevel(w);
  const filtered = top.includes('WHERE');
  for (const r of rows) {
    const scan = /^SCAN (\w+)(?: AS \w+)?$/i.exec(r.detail.trim());
    if (scan && filtered) f.push({ code: 'scan-with-filter', severity: 'info', statement, source: 'plan', detail: scan[1] });
    if (/USE TEMP B-TREE FOR (ORDER BY|GROUP BY|DISTINCT)/i.test(r.detail)) f.push({ code: 'temp-btree', severity: 'info', statement, source: 'plan', detail: /FOR (.+)$/i.exec(r.detail)![1] });
  }
  return dedupe(f);
}

/** Colunas comparadas no WHERE (candidatas a índice), por nome simples */
export function whereColumns(sql: string): string[] {
  const toks = tokenizeSql(sql).filter((t) => t.kind !== 'space' && t.kind !== 'comment');
  const out = new Set<string>();
  let inWhere = false;
  for (let i = 0; i < toks.length; i++) {
    const u = toks[i].kind === 'word' ? toks[i].text.toUpperCase() : toks[i].text;
    if (u === 'WHERE' || u === 'ON') inWhere = true;
    else if (['GROUP', 'ORDER', 'LIMIT', 'HAVING', 'UNION', 'JOIN'].includes(u)) inWhere = false;
    else if (inWhere && (toks[i].kind === 'word' || toks[i].kind === 'quoted') && !KEYWORDS.has(toks[i].text.toLowerCase())) {
      const next = toks[i + 1]?.text;
      if (['=', '<', '>', '<=', '>=', '<>', '!='].includes(next ?? '') || (toks[i + 1]?.kind === 'word' && ['IN', 'BETWEEN', 'LIKE', 'IS'].includes(next!.toUpperCase()))) out.add(toks[i].text.replace(/^["`[]|["`\]]$/g, ''));
    }
  }
  return [...out];
}
