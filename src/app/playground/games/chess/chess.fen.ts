import {
  BLACK,
  CASTLE_BK,
  CASTLE_BQ,
  CASTLE_WK,
  CASTLE_WQ,
  Color,
  Piece,
  Position,
  WHITE,
  fileOf,
  makePiece,
  parseSquare,
  pieceColor,
  pieceType,
  rankOf,
  sq,
  squareName,
} from './chess.board';

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export type FenError =
  | 'fields'
  | 'ranks'
  | 'rank-length'
  | 'piece-char'
  | 'kings'
  | 'pawn-rank'
  | 'side'
  | 'castling'
  | 'en-passant'
  | 'counters'
  | 'opponent-in-check'
  | 'too-many-pieces';

export type FenResult = { ok: true; position: Position } | { ok: false; error: FenError };

const PIECE_CHARS = ' pnbrqk';

// #region snippet:fen-parser
/**
 * Lê e valida uma FEN. Além da sintaxe, rejeita posições impossíveis de usar:
 * número de reis, peões na primeira/última fileira, lado que não joga em xeque,
 * direitos de roque sem rei e torre nas casas iniciais e en passant incoerente.
 */
export function parseFen(text: string): FenResult {
  const fields = text.trim().split(/\s+/);
  if (fields.length !== 6 && fields.length !== 4) return { ok: false, error: 'fields' };
  const [placement, side, castling, ep, half = '0', full = '1'] = fields;
  const ranks = placement.split('/');
  if (ranks.length !== 8) return { ok: false, error: 'ranks' };
  const pos = new Position();
  const counts = [0, 0];
  for (let i = 0; i < 8; i++) {
    const rank = 7 - i;
    let file = 0;
    for (const ch of ranks[i]) {
      if (ch >= '1' && ch <= '8') {
        file += Number(ch);
        continue;
      }
      const type = PIECE_CHARS.indexOf(ch.toLowerCase());
      if (type <= 0) return { ok: false, error: 'piece-char' };
      if (file > 7) return { ok: false, error: 'rank-length' };
      const color: Color = ch === ch.toLowerCase() ? BLACK : WHITE;
      if (type === Piece.Pawn && (rank === 0 || rank === 7)) return { ok: false, error: 'pawn-rank' };
      const s = sq(file, rank);
      pos.board[s] = makePiece(type, color);
      counts[color]++;
      if (type === Piece.King) {
        if (pos.kings[color] >= 0) return { ok: false, error: 'kings' };
        pos.kings[color] = s;
      }
      file++;
    }
    if (file !== 8) return { ok: false, error: 'rank-length' };
  }
  if (pos.kings[0] < 0 || pos.kings[1] < 0) return { ok: false, error: 'kings' };
  if (counts[0] > 16 || counts[1] > 16) return { ok: false, error: 'too-many-pieces' };
  if (side !== 'w' && side !== 'b') return { ok: false, error: 'side' };
  pos.side = side === 'w' ? WHITE : BLACK;

  if (!/^(-|K?Q?k?q?)$/.test(castling) || castling === '') return { ok: false, error: 'castling' };
  const rights: [string, number, number, number][] = [
    ['K', CASTLE_WK, sq(4, 0), sq(7, 0)],
    ['Q', CASTLE_WQ, sq(4, 0), sq(0, 0)],
    ['k', CASTLE_BK, sq(4, 7), sq(7, 7)],
    ['q', CASTLE_BQ, sq(4, 7), sq(0, 7)],
  ];
  for (const [ch, bit, king, rook] of rights) {
    if (!castling.includes(ch)) continue;
    const color: Color = ch === 'K' || ch === 'Q' ? WHITE : BLACK;
    if (pos.board[king] !== makePiece(Piece.King, color) || pos.board[rook] !== makePiece(Piece.Rook, color)) return { ok: false, error: 'castling' };
    pos.castling |= bit;
  }

  if (ep !== '-') {
    const s = parseSquare(ep);
    // A casa de en passant fica atrás de um peão adversário que acabou de avançar duas casas
    const expectedRank = pos.side === WHITE ? 5 : 2;
    const pawnSq = s + (pos.side === WHITE ? -16 : 16);
    const origin = s + (pos.side === WHITE ? 16 : -16);
    if (s < 0 || rankOf(s) !== expectedRank || pos.board[s] || pos.board[origin] || pos.board[pawnSq] !== makePiece(Piece.Pawn, (pos.side ^ 1) as Color)) {
      return { ok: false, error: 'en-passant' };
    }
    pos.ep = s;
  }

  if (!/^\d+$/.test(half) || !/^\d+$/.test(full) || Number(full) < 1) return { ok: false, error: 'counters' };
  pos.halfmove = Number(half);
  pos.fullmove = Number(full);
  if (pos.inCheck((pos.side ^ 1) as Color)) return { ok: false, error: 'opponent-in-check' };
  pos.refreshHash();
  return { ok: true, position: pos };
}
// #endregion

export function toFen(pos: Position): string {
  const rows: string[] = [];
  for (let rank = 7; rank >= 0; rank--) {
    let row = '';
    let empty = 0;
    for (let file = 0; file < 8; file++) {
      const p = pos.board[sq(file, rank)];
      if (!p) {
        empty++;
        continue;
      }
      if (empty) row += empty;
      empty = 0;
      const ch = PIECE_CHARS[pieceType(p)];
      row += pieceColor(p) === WHITE ? ch.toUpperCase() : ch;
    }
    if (empty) row += empty;
    rows.push(row);
  }
  let castling = '';
  if (pos.castling & CASTLE_WK) castling += 'K';
  if (pos.castling & CASTLE_WQ) castling += 'Q';
  if (pos.castling & CASTLE_BK) castling += 'k';
  if (pos.castling & CASTLE_BQ) castling += 'q';
  return [rows.join('/'), pos.side === WHITE ? 'w' : 'b', castling || '-', pos.ep >= 0 ? squareName(pos.ep) : '-', pos.halfmove, pos.fullmove].join(' ');
}

export function positionFromFen(fen: string): Position {
  const result = parseFen(fen);
  if (!result.ok) throw new Error(`FEN inválida (${result.error}): ${fen}`);
  return result.position;
}

/** Cor da casa (0 = escura, 1 = clara): a1 é escura */
export const squareShade = (s: number): number => (fileOf(s) + rankOf(s)) & 1;
