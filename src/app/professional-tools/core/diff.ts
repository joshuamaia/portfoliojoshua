/**
 * Diff de sequências pelo algoritmo de Myers (O(ND)) na variante de espaço linear: busca da "cobra
 * do meio" a partir das duas pontas e divisão recursiva. Prefixo e sufixo comuns são removidos antes.
 * Linhas, palavras ou caracteres viram inteiros (mesma chave normalizada = mesmo inteiro).
 */

export type OpKind = 'equal' | 'delete' | 'insert';

/** Trecho [aStart, aEnd) de A e [bStart, bEnd) de B */
export interface DiffOp {
  kind: OpKind;
  aStart: number;
  aEnd: number;
  bStart: number;
  bEnd: number;
}

export class DiffTimeout extends Error {
  constructor() {
    super('diff-timeout');
  }
}

/** Diff de duas sequências de inteiros; deadline (ms de performance.now) interrompe com DiffTimeout */
export function diffSequences(a: ArrayLike<number>, b: ArrayLike<number>, deadline = Infinity): DiffOp[] {
  const pairs: number[] = []; // pares (i, j) de elementos iguais, em ordem
  let steps = 0;
  const check = () => {
    if ((++steps & 1023) === 0 && performance.now() > deadline) throw new DiffTimeout();
  };

  const solve = (aLo: number, aHi: number, bLo: number, bHi: number): void => {
    // prefixo comum
    while (aLo < aHi && bLo < bHi && a[aLo] === b[bLo]) {
      pairs.push(aLo++, bLo++);
    }
    // sufixo comum (guardado para depois)
    let sa = aHi;
    let sb = bHi;
    while (sa > aLo && sb > bLo && a[sa - 1] === b[sb - 1]) {
      sa--;
      sb--;
    }
    if (aLo < sa && bLo < sb) bisect(aLo, sa, bLo, sb);
    for (let i = 0; i < aHi - sa; i++) pairs.push(sa + i, sb + i);
  };

  const bisect = (aLo: number, aHi: number, bLo: number, bHi: number): void => {
    const n = aHi - aLo;
    const m = bHi - bLo;
    const maxD = Math.ceil((n + m) / 2);
    const off = maxD;
    const len = 2 * maxD + 2;
    const v1 = new Int32Array(len).fill(-1);
    const v2 = new Int32Array(len).fill(-1);
    v1[off + 1] = 0;
    v2[off + 1] = 0;
    const delta = n - m;
    const front = (delta & 1) !== 0;
    let k1start = 0, k1end = 0, k2start = 0, k2end = 0;
    for (let d = 0; d < maxD; d++) {
      check();
      for (let k1 = -d + k1start; k1 <= d - k1end; k1 += 2) {
        const k1o = off + k1;
        let x1 = k1 === -d || (k1 !== d && v1[k1o - 1] < v1[k1o + 1]) ? v1[k1o + 1] : v1[k1o - 1] + 1;
        let y1 = x1 - k1;
        while (x1 < n && y1 < m && a[aLo + x1] === b[bLo + y1]) {
          x1++;
          y1++;
        }
        v1[k1o] = x1;
        if (x1 > n) k1end += 2;
        else if (y1 > m) k1start += 2;
        else if (front) {
          const k2o = off + delta - k1;
          if (k2o >= 0 && k2o < len && v2[k2o] !== -1 && x1 >= n - v2[k2o]) return split(aLo, aHi, bLo, bHi, x1, y1);
        }
      }
      for (let k2 = -d + k2start; k2 <= d - k2end; k2 += 2) {
        const k2o = off + k2;
        let x2 = k2 === -d || (k2 !== d && v2[k2o - 1] < v2[k2o + 1]) ? v2[k2o + 1] : v2[k2o - 1] + 1;
        let y2 = x2 - k2;
        while (x2 < n && y2 < m && a[aHi - x2 - 1] === b[bHi - y2 - 1]) {
          x2++;
          y2++;
        }
        v2[k2o] = x2;
        if (x2 > n) k2end += 2;
        else if (y2 > m) k2start += 2;
        else if (!front) {
          const k1o = off + delta - k2;
          if (k1o >= 0 && k1o < len && v1[k1o] !== -1) {
            const x1 = v1[k1o];
            const y1 = off + x1 - k1o;
            if (x1 >= n - x2) return split(aLo, aHi, bLo, bHi, x1, y1);
          }
        }
      }
    }
    // sem nada em comum: tudo removido e inserido
  };

  const split = (aLo: number, aHi: number, bLo: number, bHi: number, x: number, y: number): void => {
    solve(aLo, aLo + x, bLo, bLo + y);
    solve(aLo + x, aHi, bLo + y, bHi);
  };

  solve(0, a.length, 0, b.length);

  // pares → operações
  const ops: DiffOp[] = [];
  const push = (kind: OpKind, aStart: number, aEnd: number, bStart: number, bEnd: number) => {
    if (aStart === aEnd && bStart === bEnd) return;
    const last = ops[ops.length - 1];
    if (last && last.kind === kind && last.aEnd === aStart && last.bEnd === bStart) {
      last.aEnd = aEnd;
      last.bEnd = bEnd;
    } else ops.push({ kind, aStart, aEnd, bStart, bEnd });
  };
  let i = 0;
  let j = 0;
  for (let p = 0; p < pairs.length; p += 2) {
    const pi = pairs[p];
    const pj = pairs[p + 1];
    push('delete', i, pi, j, j);
    push('insert', pi, pi, j, pj);
    push('equal', pi, pi + 1, pj, pj + 1);
    i = pi + 1;
    j = pj + 1;
  }
  push('delete', i, a.length, j, j);
  push('insert', a.length, a.length, j, b.length);
  return ops;
}

// ---------- Tokenização e normalização ----------

export interface DiffOptions {
  ignoreWhitespace: boolean;
  ignoreIndent: boolean;
  ignoreCase: boolean;
  ignoreBlankLines: boolean;
  /** CRLF/CR → LF antes de comparar */
  normalizeNewlines: boolean;
}

export const DEFAULT_DIFF_OPTIONS: DiffOptions = { ignoreWhitespace: false, ignoreIndent: false, ignoreCase: false, ignoreBlankLines: false, normalizeNewlines: true };

export type DiffMode = 'line' | 'word' | 'char';

export function splitLines(text: string, normalize: boolean): string[] {
  if (text === '') return [];
  const t = normalize ? text.replace(/\r\n?/g, '\n') : text;
  const lines = t.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  return lines;
}

export function lineKey(line: string, o: DiffOptions): string {
  let s = o.normalizeNewlines ? line : line;
  if (o.ignoreWhitespace) s = s.replace(/\s+/g, '');
  else if (o.ignoreIndent) s = s.replace(/^\s+/, '').replace(/\s+$/, '');
  if (o.ignoreCase) s = s.toLowerCase();
  return s;
}

/** Palavras, espaços e pontuação como tokens separados */
export function splitWords(text: string): string[] {
  return text.match(/\s+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]/gu) ?? [];
}

export function splitChars(text: string): string[] {
  return Array.from(text);
}

class Interner {
  private readonly map = new Map<string, number>();
  id(s: string): number {
    let v = this.map.get(s);
    if (v === undefined) this.map.set(s, (v = this.map.size));
    return v;
  }
}

export interface TokenDiff {
  ops: DiffOp[];
  a: string[];
  b: string[];
}

/** Diff de tokens (palavras ou caracteres) com normalização de caixa e espaço */
export function diffTokens(aText: string, bText: string, mode: 'word' | 'char', o: DiffOptions, deadline = Infinity): TokenDiff {
  const norm = (t: string) => (o.normalizeNewlines ? t.replace(/\r\n?/g, '\n') : t);
  const a = (mode === 'word' ? splitWords : splitChars)(norm(aText));
  const b = (mode === 'word' ? splitWords : splitChars)(norm(bText));
  const key = (t: string) => {
    let s = t;
    if (o.ignoreWhitespace && /^\s+$/.test(s)) s = ' ';
    if (o.ignoreCase) s = s.toLowerCase();
    return s;
  };
  const it = new Interner();
  const ai = Int32Array.from(a, (t) => it.id(key(t)));
  const bi = Int32Array.from(b, (t) => it.id(key(t)));
  return { ops: diffSequences(ai, bi, deadline), a, b };
}

// ---------- Diff de linhas com linhas emparelhadas ----------

export interface LineRef {
  /** Número da linha (1-based) */
  n: number;
  text: string;
}

export interface Segment {
  text: string;
  changed: boolean;
}

export type RowKind = 'equal' | 'add' | 'del' | 'mod';

export interface DiffRow {
  kind: RowKind;
  left: LineRef | null;
  right: LineRef | null;
  /** Destaque dentro da linha (linhas modificadas) */
  leftSegs?: Segment[];
  rightSegs?: Segment[];
  /** Índice do bloco de mudança (para navegação e merge) */
  block: number;
}

export interface DiffStats {
  added: number;
  removed: number;
  modified: number;
  unchanged: number;
  blocks: number;
  /** 0–1: linhas iguais / maior documento */
  similarity: number;
}

export interface LineDiffResult {
  rows: DiffRow[];
  stats: DiffStats;
  ops: DiffOp[];
  aLines: string[];
  bLines: string[];
}

/**
 * Segmentos de uma linha modificada (diff por palavra). Linhas pouco parecidas (menos de 40% do
 * conteúdo em comum) não recebem destaque interno: a linha inteira já aparece como alterada.
 */
export function inlineSegments(a: string, b: string, o: DiffOptions): { left: Segment[]; right: Segment[] } | null {
  const d = diffTokens(a, b, 'word', { ...o, normalizeNewlines: false });
  let common = 0;
  for (const op of d.ops) if (op.kind === 'equal') for (let i = op.aStart; i < op.aEnd; i++) if (d.a[i].trim()) common += d.a[i].length;
  const size = Math.max(a.trim().length, b.trim().length);
  if (!size || common / size < 0.4) return null;
  const left: Segment[] = [];
  const right: Segment[] = [];
  const add = (list: Segment[], text: string, changed: boolean) => {
    if (!text) return;
    const last = list[list.length - 1];
    if (last && last.changed === changed) last.text += text;
    else list.push({ text, changed });
  };
  for (const op of d.ops) {
    const at = d.a.slice(op.aStart, op.aEnd).join('');
    const bt = d.b.slice(op.bStart, op.bEnd).join('');
    if (op.kind === 'equal') {
      add(left, at, false);
      add(right, bt, false);
    } else if (op.kind === 'delete') add(left, at, true);
    else add(right, bt, true);
  }
  return { left, right };
}

export function diffLines(aText: string, bText: string, o: DiffOptions = DEFAULT_DIFF_OPTIONS, deadline = Infinity): LineDiffResult {
  const aLines = splitLines(aText, o.normalizeNewlines);
  const bLines = splitLines(bText, o.normalizeNewlines);
  const it = new Interner();
  // Linhas em branco ignoradas: ficam fora da comparação e voltam como "iguais" na exibição
  const blank = (s: string) => o.ignoreBlankLines && s.trim() === '';
  const aIdx = aLines.map((_, i) => i).filter((i) => !blank(aLines[i]));
  const bIdx = bLines.map((_, i) => i).filter((i) => !blank(bLines[i]));
  const ai = Int32Array.from(aIdx, (i) => it.id(lineKey(aLines[i], o)));
  const bi = Int32Array.from(bIdx, (i) => it.id(lineKey(bLines[i], o)));
  const ops = diffSequences(ai, bi, deadline);

  const rows: DiffRow[] = [];
  const stats: DiffStats = { added: 0, removed: 0, modified: 0, unchanged: 0, blocks: 0, similarity: 0 };
  let ia = 0;
  let ib = 0;
  let block = -1;
  // Linhas em branco ignoradas até as posições reais indicadas: exibidas como iguais
  const flush = (toA: number, toB: number) => {
    while (ia < toA || ib < toB) {
      const l = ia < toA ? { n: ia + 1, text: aLines[ia] } : null;
      const r = ib < toB ? { n: ib + 1, text: bLines[ib] } : null;
      rows.push({ kind: 'equal', left: l, right: r, block: -1 });
      if (l) ia++;
      if (r) ib++;
    }
  };
  for (let k = 0; k < ops.length; k++) {
    const op = ops[k];
    if (op.kind === 'equal') {
      for (let x = 0; x < op.aEnd - op.aStart; x++) {
        const ra = aIdx[op.aStart + x];
        const rb = bIdx[op.bStart + x];
        flush(ra, rb);
        rows.push({ kind: 'equal', left: { n: ra + 1, text: aLines[ra] }, right: { n: rb + 1, text: bLines[rb] }, block: -1 });
        stats.unchanged++;
        ia = ra + 1;
        ib = rb + 1;
      }
      continue;
    }
    // remoção seguida de inserção = modificação
    let dels: number[] = [];
    let inss: number[] = [];
    if (op.kind === 'delete') {
      dels = aIdx.slice(op.aStart, op.aEnd);
      const next = ops[k + 1];
      if (next && next.kind === 'insert') {
        inss = bIdx.slice(next.bStart, next.bEnd);
        k++;
      }
    } else inss = bIdx.slice(op.bStart, op.bEnd);
    flush(dels.length ? dels[0] : ia, inss.length ? inss[0] : ib);
    block++;
    const n = Math.max(dels.length, inss.length);
    for (let x = 0; x < n; x++) {
      const da = dels[x];
      const db = inss[x];
      flush(da ?? ia, db ?? ib);
      const l = da !== undefined ? { n: da + 1, text: aLines[da] } : null;
      const r = db !== undefined ? { n: db + 1, text: bLines[db] } : null;
      if (l && r) {
        const segs = l.text.length + r.text.length < 4000 ? inlineSegments(l.text, r.text, o) : null;
        rows.push({ kind: 'mod', left: l, right: r, leftSegs: segs?.left, rightSegs: segs?.right, block });
        stats.modified++;
      } else if (l) {
        rows.push({ kind: 'del', left: l, right: null, block });
        stats.removed++;
      } else {
        rows.push({ kind: 'add', left: null, right: r, block });
        stats.added++;
      }
      if (l) ia = da + 1;
      if (r) ib = db + 1;
    }
  }
  flush(aLines.length, bLines.length);
  stats.blocks = block + 1;
  const larger = Math.max(aLines.length, bLines.length);
  stats.similarity = larger ? stats.unchanged / larger : 1;
  return { rows, stats, ops, aLines, bLines };
}

/** Diff unificado (formato do diff -u / git) com contexto */
export function unifiedDiff(r: LineDiffResult, nameA = 'a', nameB = 'b', context = 3): string {
  const { rows } = r;
  const out: string[] = [`--- ${nameA}`, `+++ ${nameB}`];
  const changed = rows.map((x) => x.kind !== 'equal');
  let i = 0;
  while (i < rows.length) {
    if (!changed[i]) {
      i++;
      continue;
    }
    let start = Math.max(0, i - context);
    let end = i;
    // estende enquanto houver mudança a até 2×contexto linhas
    for (;;) {
      while (end < rows.length && changed[end]) end++;
      let gap = end;
      while (gap < rows.length && !changed[gap] && gap - end < context * 2) gap++;
      if (gap < rows.length && changed[gap]) end = gap;
      else break;
    }
    end = Math.min(rows.length, end + context);
    const hunk = rows.slice(start, end);
    const aFirst = hunk.find((x) => x.left)?.left?.n ?? 0;
    const bFirst = hunk.find((x) => x.right)?.right?.n ?? 0;
    const aCount = hunk.filter((x) => x.left).length;
    const bCount = hunk.filter((x) => x.right).length;
    out.push(`@@ -${aCount ? aFirst : Math.max(0, aFirst - 1)},${aCount} +${bCount ? bFirst : Math.max(0, bFirst - 1)},${bCount} @@`);
    // na saída unificada, remoções do bloco vêm antes das adições
    let k = 0;
    while (k < hunk.length) {
      const row = hunk[k];
      if (row.kind === 'equal') {
        out.push(` ${row.left?.text ?? row.right?.text ?? ''}`);
        k++;
        continue;
      }
      const blockRows: DiffRow[] = [];
      while (k < hunk.length && hunk[k].kind !== 'equal' && hunk[k].block === row.block) blockRows.push(hunk[k++]);
      for (const b of blockRows) if (b.left) out.push(`-${b.left.text}`);
      for (const b of blockRows) if (b.right) out.push(`+${b.right.text}`);
    }
    i = end;
    start = end;
  }
  return out.length > 2 ? out.join('\n') + '\n' : '';
}

// ---------- Merge de duas vias ----------

export type TwoWayChoice = 'left' | 'right' | 'both' | 'none';

/** Documento consolidado: partes iguais + a escolha de cada bloco */
export function mergeTwoWay(r: LineDiffResult, choices: readonly TwoWayChoice[], eol = '\n'): string {
  const out: string[] = [];
  let k = 0;
  const rows = r.rows;
  while (k < rows.length) {
    const row = rows[k];
    if (row.kind === 'equal') {
      out.push(row.left?.text ?? row.right?.text ?? '');
      k++;
      continue;
    }
    const b = row.block;
    const left: string[] = [];
    const right: string[] = [];
    while (k < rows.length && rows[k].kind !== 'equal' && rows[k].block === b) {
      if (rows[k].left) left.push(rows[k].left!.text);
      if (rows[k].right) right.push(rows[k].right!.text);
      k++;
    }
    const c = choices[b] ?? 'left';
    if (c === 'left' || c === 'both') out.push(...left);
    if (c === 'right' || c === 'both') out.push(...right);
  }
  return out.length ? out.join(eol) + eol : '';
}

// ---------- Merge de três vias (diff3) ----------

export type Merge3Chunk =
  | { kind: 'stable'; lines: string[] }
  /** Mudança só de um lado (ou igual nos dois): aplicada automaticamente */
  | { kind: 'auto'; from: 'left' | 'right' | 'both'; base: string[]; lines: string[] }
  | { kind: 'conflict'; id: number; base: string[]; left: string[]; right: string[] };

export interface Merge3Result {
  chunks: Merge3Chunk[];
  conflicts: number;
  autoLeft: number;
  autoRight: number;
  autoBoth: number;
}

function matchMap(base: string[], other: string[], o: DiffOptions, deadline: number): Int32Array {
  const it = new Interner();
  const a = Int32Array.from(base, (s) => it.id(lineKey(s, o)));
  const b = Int32Array.from(other, (s) => it.id(lineKey(s, o)));
  const map = new Int32Array(base.length).fill(-1);
  for (const op of diffSequences(a, b, deadline)) if (op.kind === 'equal') for (let x = 0; x < op.aEnd - op.aStart; x++) map[op.aStart + x] = op.bStart + x;
  return map;
}

/**
 * diff3 por pontos de sincronização: linhas da base que casam nos dois lados delimitam trechos;
 * em cada trecho, se só um lado mudou a mudança é aplicada, se os dois mudaram igual também,
 * e se mudaram de formas diferentes há conflito real.
 */
export function merge3(baseText: string, leftText: string, rightText: string, o: DiffOptions = DEFAULT_DIFF_OPTIONS, deadline = Infinity): Merge3Result {
  const base = splitLines(baseText, o.normalizeNewlines);
  const left = splitLines(leftText, o.normalizeNewlines);
  const right = splitLines(rightText, o.normalizeNewlines);
  const mL = matchMap(base, left, o, deadline);
  const mR = matchMap(base, right, o, deadline);
  const chunks: Merge3Chunk[] = [];
  const res: Merge3Result = { chunks, conflicts: 0, autoLeft: 0, autoRight: 0, autoBoth: 0 };
  const same = (x: string[], y: string[]) => x.length === y.length && x.every((s, i) => lineKey(s, o) === lineKey(y[i], o));
  const stable = (line: string) => {
    const last = chunks[chunks.length - 1];
    if (last?.kind === 'stable') last.lines.push(line);
    else chunks.push({ kind: 'stable', lines: [line] });
  };
  let i = 0, jl = 0, jr = 0;
  while (i < base.length || jl < left.length || jr < right.length) {
    if (i < base.length && mL[i] === jl && mR[i] === jr) {
      stable(left[jl]);
      i++;
      jl++;
      jr++;
      continue;
    }
    // próximo ponto de sincronização
    let k = i;
    while (k < base.length && !(mL[k] >= jl && mR[k] >= jr)) k++;
    const endL = k < base.length ? mL[k] : left.length;
    const endR = k < base.length ? mR[k] : right.length;
    const b = base.slice(i, k);
    const l = left.slice(jl, endL);
    const r = right.slice(jr, endR);
    const lChanged = !same(b, l);
    const rChanged = !same(b, r);
    if (!lChanged && !rChanged) for (const line of l) stable(line);
    else if (lChanged && !rChanged) {
      chunks.push({ kind: 'auto', from: 'left', base: b, lines: l });
      res.autoLeft++;
    } else if (!lChanged && rChanged) {
      chunks.push({ kind: 'auto', from: 'right', base: b, lines: r });
      res.autoRight++;
    } else if (same(l, r)) {
      chunks.push({ kind: 'auto', from: 'both', base: b, lines: l });
      res.autoBoth++;
    } else {
      chunks.push({ kind: 'conflict', id: res.conflicts++, base: b, left: l, right: r });
    }
    i = k;
    jl = endL;
    jr = endR;
  }
  return res;
}

export type ConflictChoice = 'left' | 'right' | 'left-right' | 'right-left' | 'base' | 'unresolved';

export const CONFLICT_MARKERS = { start: '<<<<<<< ', base: '||||||| ', sep: '=======', end: '>>>>>>> ' };

/** Texto consolidado; conflitos sem escolha saem com marcadores no estilo do git (diff3) */
export function renderMerge3(r: Merge3Result, choices: readonly ConflictChoice[], names = { left: 'left', base: 'base', right: 'right' }, eol = '\n'): string {
  const out: string[] = [];
  for (const c of r.chunks) {
    if (c.kind === 'stable' || c.kind === 'auto') out.push(...c.lines);
    else {
      const ch = choices[c.id] ?? 'unresolved';
      if (ch === 'left') out.push(...c.left);
      else if (ch === 'right') out.push(...c.right);
      else if (ch === 'left-right') out.push(...c.left, ...c.right);
      else if (ch === 'right-left') out.push(...c.right, ...c.left);
      else if (ch === 'base') out.push(...c.base);
      else out.push(CONFLICT_MARKERS.start + names.left, ...c.left, CONFLICT_MARKERS.base + names.base, ...c.base, CONFLICT_MARKERS.sep, ...c.right, CONFLICT_MARKERS.end + names.right);
    }
  }
  return out.length ? out.join(eol) + eol : '';
}

// ---------- Arquivos de configuração (key=value) ----------

export type ConfigParse = { ok: true; value: Record<string, string> ; duplicates: string[] } | { ok: false; line: number };

/** .properties / .env / .ini: chave = valor ou chave: valor; [seção] prefixa chaves; # e ; são comentários */
export function parseConfig(text: string): ConfigParse {
  const value: Record<string, string> = {};
  const duplicates: string[] = [];
  let section = '';
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].trim();
    if (!raw || raw.startsWith('#') || raw.startsWith(';') || raw.startsWith('!')) continue;
    const sec = /^\[([^\]]+)\]$/.exec(raw);
    if (sec) {
      section = sec[1].trim() + '.';
      continue;
    }
    const m = /^(?:export\s+)?([^=:\s][^=:]*?)\s*[=:]\s*(.*)$/.exec(raw);
    if (!m) return { ok: false, line: i + 1 };
    let v = m[2];
    if (/^".*"$|^'.*'$/.test(v)) v = v.slice(1, -1);
    const key = section + m[1];
    if (Object.prototype.hasOwnProperty.call(value, key)) duplicates.push(key);
    Object.defineProperty(value, key, { value: v, enumerable: true, writable: true, configurable: true });
  }
  return { ok: true, value, duplicates };
}
