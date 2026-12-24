/**
 * Núcleo do Regex Studio (motor: RegExp do JavaScript). Executa correspondências e substituições
 * com limites, monta os segmentos destacados e aponta padrões com risco de backtracking excessivo
 * (análise heurística). A execução real acontece em Web Worker, que é encerrado se passar do prazo.
 */

export const REGEX_TEXT_LIMIT = 1_000_000;
export const REGEX_MAX_MATCHES = 10_000;
export const REGEX_PATTERN_LIMIT = 5_000;
export const REGEX_TIMEOUT_MS = 2_000;
export const SUPPORTED_FLAGS = ['g', 'i', 'm', 's', 'u', 'v', 'y', 'd'] as const;
export type RegexFlag = (typeof SUPPORTED_FLAGS)[number];

export interface RegexGroup {
  index: number;
  name: string | null;
  value: string | null;
  start: number | null;
  end: number | null;
}

export interface RegexMatch {
  index: number;
  start: number;
  end: number;
  value: string;
  groups: RegexGroup[];
}

export interface RegexRun {
  matches: RegexMatch[];
  truncated: boolean;
  replaced: string | null;
  ms: number;
  groupCount: number;
  groupNames: string[];
}

export type RegexCompile = { ok: true; re: RegExp } | { ok: false; message: string };

export function compileRegex(pattern: string, flags: string): RegexCompile {
  if (pattern.length > REGEX_PATTERN_LIMIT) return { ok: false, message: `pattern > ${REGEX_PATTERN_LIMIT}` };
  const clean = [...new Set(flags.split(''))].filter((f) => (SUPPORTED_FLAGS as readonly string[]).includes(f)).join('');
  if (clean.includes('u') && clean.includes('v')) return { ok: false, message: 'flags u and v cannot be combined' };
  try {
    return { ok: true, re: new RegExp(pattern, clean) };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : String(e) };
  }
}

/** Nomes dos grupos nomeados, na ordem em que aparecem */
export function groupNames(pattern: string): string[] {
  return [...pattern.matchAll(/\(\?<([A-Za-z_$][\w$]*)>/g)].map((m) => m[1]);
}

/** Executa sobre o texto todo (com limite de correspondências); usa a flag d para posições dos grupos */
export function runRegex(pattern: string, flags: string, text: string, replacement: string | null): RegexRun {
  const t0 = performance.now();
  const withIndices = flags.includes('d') ? flags : `${flags}d`;
  const compiled = compileRegex(pattern, withIndices);
  if (!compiled.ok) throw new SyntaxError(compiled.message);
  const re = compiled.re;
  const names = groupNames(pattern);
  const layout = groupLayout(pattern);
  const matches: RegexMatch[] = [];
  let truncated = false;
  let groupCount = 0;
  if (!re.global && !re.sticky) {
    const m = re.exec(text);
    if (m) matches.push(toMatch(m, 0, layout));
    groupCount = m ? m.length - 1 : countGroups(re);
  } else {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      if (matches.length >= REGEX_MAX_MATCHES) {
        truncated = true;
        break;
      }
      matches.push(toMatch(m, matches.length, layout));
      groupCount = m.length - 1;
      // correspondência vazia: avança para não repetir para sempre
      if (m[0] === '') re.lastIndex += re.unicode || re.flags.includes('v') ? codePointLength(text, re.lastIndex) : 1;
      if (!re.global) break;
    }
    if (!matches.length) groupCount = countGroups(re);
  }
  let replaced: string | null = null;
  if (replacement !== null) {
    // sem a flag d e com a mesma semântica de g/y escolhida pelo usuário
    const r = compileRegex(pattern, flags.replace('d', ''));
    replaced = text.replace(r.ok ? r.re : re, replacement);
  }
  return { matches, truncated, replaced, ms: performance.now() - t0, groupCount, groupNames: names };
}

function codePointLength(text: string, i: number): number {
  const c = text.codePointAt(i);
  return c !== undefined && c > 0xffff ? 2 : 1;
}

/** Quantidade de grupos de captura (via uma alternativa vazia que sempre casa) */
function countGroups(re: RegExp): number {
  try {
    return (new RegExp(`${re.source}|`, re.flags.replace(/[gy]/g, '')).exec('') ?? []).length - 1;
  } catch {
    return 0;
  }
}

/**
 * Nome de cada grupo de captura, na ordem dos parênteses de abertura (null = grupo sem nome).
 * Ignora escapes, classes [...] e grupos não capturantes (?:...), lookarounds e (?<=...)/(?<!...).
 */
export function groupLayout(pattern: string): (string | null)[] {
  const out: (string | null)[] = [];
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === '\\') i++;
    else if (c === '[') {
      let j = i + 1;
      while (j < pattern.length && pattern[j] !== ']') j += pattern[j] === '\\' ? 2 : 1;
      i = j;
    } else if (c === '(') {
      if (pattern[i + 1] !== '?') out.push(null);
      else {
        const named = /^\(\?<([A-Za-z_$][\w$]*)>/.exec(pattern.slice(i));
        if (named) out.push(named[1]);
      }
    }
  }
  return out;
}

function toMatch(m: RegExpExecArray, index: number, layout: (string | null)[]): RegexMatch {
  const idx = (m as RegExpExecArray & { indices?: ([number, number] | undefined)[] }).indices;
  const groups: RegexGroup[] = [];
  for (let g = 1; g < m.length; g++) {
    groups.push({ index: g, name: layout[g - 1] ?? null, value: m[g] ?? null, start: idx?.[g]?.[0] ?? null, end: idx?.[g]?.[1] ?? null });
  }
  return { index, start: m.index, end: m.index + m[0].length, value: m[0], groups };
}

export interface Segment {
  text: string;
  /** Índice da correspondência (null = texto fora de correspondência) */
  match: number | null;
}

/** Divide o texto em trechos com e sem correspondência, para destacar com <mark> (sem innerHTML) */
export function segments(text: string, matches: RegexMatch[], limit = 2000): Segment[] {
  const out: Segment[] = [];
  let pos = 0;
  for (const m of matches.slice(0, limit)) {
    if (m.start < pos) continue;
    if (m.start > pos) out.push({ text: text.slice(pos, m.start), match: null });
    out.push({ text: m.end > m.start ? text.slice(m.start, m.end) : '', match: m.index });
    pos = m.end;
  }
  if (pos < text.length) out.push({ text: text.slice(pos), match: null });
  return out;
}

export type RegexWarning = 'nested-quantifier' | 'adjacent-wildcards' | 'overlapping-alternation' | 'backreference' | 'long-text';

/**
 * Heurística de risco de backtracking catastrófico. Não prova nada: aponta padrões conhecidos
 * (grupo quantificado que contém quantificador, como (a+)+; curingas gulosos adjacentes, como .*.*;
 * alternativas que se sobrepõem dentro de repetição, como (a|ab)*).
 */
export function regexWarnings(pattern: string): RegexWarning[] {
  const out = new Set<RegexWarning>();
  const src = stripClassesAndEscapes(pattern);
  // grupo com quantificador interno, seguido de quantificador
  const stack: { start: number; quantified: boolean; alternation: string[] }[] = [];
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '(') stack.push({ start: i, quantified: false, alternation: [] });
    else if (c === ')') {
      const g = stack.pop();
      const next = src[i + 1];
      const quantifiedOutside = next === '+' || next === '*' || (next === '{' && /^\{\d+,\d*\}/.test(src.slice(i + 1)));
      if (g && quantifiedOutside) {
        const inner = src.slice(g.start + 1, i);
        const body = inner.replace(/^\?(?:[:=!]|<[=!]|<[\w$]+>)/, '');
        // grupo que começa com separador literal, como (?:\.\w+)+, não é ambíguo: cada repetição exige o separador
        const separated = /^(?:p|[,;:\-/@#=])/.test(body);
        if (!separated && /[+*]|\{\d+,\d*\}/.test(body)) out.add('nested-quantifier');
        const alts = splitTopLevel(inner.replace(/^\?(?:[:=!]|<[=!]|<[\w$]+>)/, ''));
        if (alts.length > 1 && alts.some((a, j) => alts.some((b, k) => j !== k && a !== '' && b.startsWith(a)))) out.add('overlapping-alternation');
      }
      if (g && stack.length) stack[stack.length - 1].quantified ||= quantifiedOutside;
    }
  }
  if (/\.[*+][^)]*\.[*+]/.test(src)) out.add('adjacent-wildcards');
  if (/\\[1-9]|\\k<[\w$]+>/.test(pattern)) out.add('backreference');
  return [...out];
}

/** Remove classes [...] e escapes para a análise estrutural não confundir \( ou [(] com grupos */
function stripClassesAndEscapes(p: string): string {
  let out = '';
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (c === '\\') {
      // pontuação escapada (\. \- \/) é um literal fixo: "p"; classes como \w ou \d viram "x"
      out += /[^A-Za-z0-9]/.test(p[i + 1] ?? '') ? 'p' : 'x';
      i++;
    } else if (c === '[') {
      let j = i + 1;
      while (j < p.length && p[j] !== ']') j += p[j] === '\\' ? 2 : 1;
      out += 'x';
      i = j;
    } else out += c;
  }
  return out;
}

function splitTopLevel(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const c of s) {
    if (c === '(') depth++;
    if (c === ')') depth--;
    if (c === '|' && depth === 0) {
      out.push(cur);
      cur = '';
    } else cur += c;
  }
  out.push(cur);
  return out;
}

/** Escapa caracteres especiais (para transformar texto literal em padrão) */
export function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
}
