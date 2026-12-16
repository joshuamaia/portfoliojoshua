import { parseFen } from './chess.fen';
import { GameTree, MoveNode, startPlyOf } from './chess.game';
import { parseSan } from './chess.notation';

export const PGN_LIMITS = { maxLength: 200_000, maxNodes: 4000, maxDepth: 24 } as const;

export type PgnError = 'too-long' | 'empty' | 'tag' | 'fen' | 'token' | 'illegal-move' | 'variation' | 'too-many-moves';

export interface PgnGame {
  tags: Map<string, string>;
  tree: GameTree;
  result: string;
}

export type PgnResult = { ok: true; game: PgnGame } | { ok: false; error: PgnError; detail: string };

const GLYPHS: Record<string, number> = { '!': 1, '?': 2, '!!': 3, '??': 4, '!?': 5, '?!': 6 };
const RESULTS = new Set(['1-0', '0-1', '1/2-1/2', '*']);

// #region snippet:pgn-parser
/**
 * Importa a PRIMEIRA partida de um texto PGN. Subconjunto suportado: pares de tags,
 * lances SAN, números de lance, comentários {…} e ;…, variantes ( ) aninhadas, NAGs ($n)
 * e glifos (! ? !! ?? !? ?!), resultado final. O texto é apenas analisado (nunca executado);
 * qualquer token desconhecido, lance ilegal ou variante desbalanceada rejeita a importação.
 */
export function parsePgn(text: string): PgnResult {
  if (text.length > PGN_LIMITS.maxLength) return { ok: false, error: 'too-long', detail: String(text.length) };
  const tags = new Map<string, string>();
  let i = 0;
  const src = text.replace(/\r\n?/g, '\n');
  const skipSpace = () => {
    while (i < src.length && /\s/.test(src[i])) i++;
  };
  // Seção de tags
  for (;;) {
    skipSpace();
    if (src[i] === '%') {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    if (src[i] !== '[') break;
    const match = /^\[([A-Za-z0-9_]+)\s+"((?:[^"\\]|\\.)*)"\s*\]/.exec(src.slice(i, i + 4096));
    if (!match) return { ok: false, error: 'tag', detail: src.slice(i, i + 40) };
    tags.set(match[1], match[2].replace(/\\(.)/g, '$1'));
    i += match[0].length;
  }

  let startFen: string | undefined;
  const fenTag = tags.get('FEN');
  if (fenTag !== undefined) {
    const fen = parseFen(fenTag);
    if (!fen.ok) return { ok: false, error: 'fen', detail: fen.error };
    startFen = fenTag;
  }
  const tree = new GameTree(startFen);
  let cursor: MoveNode = tree.root;
  let last: MoveNode | null = null;
  const stack: { cursor: MoveNode; last: MoveNode | null }[] = [];
  let result = tags.get('Result') ?? '*';
  let nodes = 0;
  let moves = 0;

  const tokenRe = /\s*(?:(\{[^}]*\})|(;[^\n]*)|(\()|(\))|(\$\d{1,3})|(\d+\.(?:\.\.)?|\d+\.\.\.)|(1-0|0-1|1\/2-1\/2|\*)|([!?]{1,2})|((?:[A-Za-z]|0-0)[A-Za-z0-9=+#\-]*))/y;
  tokenRe.lastIndex = i;
  while (tokenRe.lastIndex < src.length) {
    const start = tokenRe.lastIndex;
    if (/^\s*$/.test(src.slice(start))) break;
    const m = tokenRe.exec(src);
    if (!m) return { ok: false, error: 'token', detail: src.slice(start, start + 20).trim() };
    const [, brace, semi, open, close, nag, , res, glyph, word] = m;
    const target = last ?? cursor;
    if (brace !== undefined || semi !== undefined) {
      const comment = (brace ? brace.slice(1, -1) : semi.slice(1)).trim();
      target.comment = target.comment ? `${target.comment} ${comment}` : comment;
    } else if (open) {
      if (!last || stack.length >= PGN_LIMITS.maxDepth) return { ok: false, error: 'variation', detail: '(' };
      stack.push({ cursor, last });
      cursor = last.parent!;
      last = null;
    } else if (close) {
      const top = stack.pop();
      if (!top) return { ok: false, error: 'variation', detail: ')' };
      cursor = top.cursor;
      last = top.last;
    } else if (nag) {
      if (last) last.nags.push(Number(nag.slice(1)));
    } else if (glyph) {
      if (!last || !GLYPHS[glyph]) return { ok: false, error: 'token', detail: glyph };
      last.nags.push(GLYPHS[glyph]);
    } else if (res) {
      if (stack.length) return { ok: false, error: 'variation', detail: res };
      result = res;
      break;
    } else if (word) {
      const pos = tree.position(cursor);
      const move = parseSan(pos, word);
      if (!move) return { ok: false, error: 'illegal-move', detail: word };
      const existed = cursor.children.some((c) => c.move === move);
      const node = tree.play(move, cursor);
      if (!existed && ++nodes > PGN_LIMITS.maxNodes) return { ok: false, error: 'too-many-moves', detail: String(nodes) };
      moves++;
      cursor = node;
      last = node;
    }
  }
  if (stack.length) return { ok: false, error: 'variation', detail: '(' };
  if (!moves && !tags.size) return { ok: false, error: 'empty', detail: '' };
  if (!RESULTS.has(result)) result = '*';
  tree.current = tree.root;
  return { ok: true, game: { tags, tree, result } };
}
// #endregion

const ROSTER = ['Event', 'Site', 'Date', 'Round', 'White', 'Black', 'Result'];

const escapeTag = (value: string) => value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
const cleanComment = (text: string) => text.replace(/[{}]/g, '');

/** Exporta a partida com tags, comentários, NAGs e variantes; linhas de até 80 colunas */
export function exportPgn(tree: GameTree, tags: ReadonlyMap<string, string>, result: string): string {
  const all = new Map<string, string>();
  for (const key of ROSTER) all.set(key, tags.get(key) ?? (key === 'Result' ? result : '?'));
  all.set('Result', result);
  if (tree.startFen !== 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1') {
    all.set('SetUp', '1');
    all.set('FEN', tree.startFen);
  }
  for (const [key, value] of tags) if (!all.has(key)) all.set(key, value);
  const header = [...all].map(([k, v]) => `[${k} "${escapeTag(v)}"]`).join('\n');

  const startPly = startPlyOf(tree.startFen);
  const tokens: string[] = [];
  const number = (node: MoveNode, force: boolean) => {
    const ply = startPly + node.ply - 1;
    if (ply % 2 === 0) return `${Math.floor(ply / 2) + 1}. `;
    return force ? `${Math.floor(ply / 2) + 1}... ` : '';
  };
  const writeMove = (node: MoveNode, force: boolean) => {
    tokens.push(number(node, force) + node.san + node.nags.map((n) => ` $${n}`).join(''));
    if (node.comment) tokens.push(`{${cleanComment(node.comment)}}`);
  };
  const emit = (parent: MoveNode, force: boolean) => {
    const [main, ...variations] = parent.children;
    if (!main) return;
    writeMove(main, force);
    for (const v of variations) {
      tokens.push('(');
      writeMove(v, true);
      emit(v, !!v.comment);
      tokens.push(')');
    }
    emit(main, variations.length > 0 || !!main.comment);
  };
  if (tree.root.comment) tokens.push(`{${cleanComment(tree.root.comment)}}`);
  emit(tree.root, true);
  tokens.push(result);

  const lines: string[] = [];
  let line = '';
  for (const raw of tokens) {
    const token = raw;
    const joiner = !line || line.endsWith('(') || token === ')' ? '' : ' ';
    if (line && (line + joiner + token).length > 80) {
      lines.push(line);
      line = token;
    } else line += joiner + token;
  }
  if (line) lines.push(line);
  return `${header}\n\n${lines.join('\n')}\n`;
}
