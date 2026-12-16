import {
  BISHOP_OFFSETS,
  BLACK,
  Color,
  KING_OFFSETS,
  KNIGHT_OFFSETS,
  Piece,
  Position,
  ROOK_OFFSETS,
  SQUARES,
  WHITE,
  pieceColor,
  pieceType,
} from './chess.board';
import { PIECE_VALUES } from './chess.eval';

/** Converte casa 0x88 ↔ índice 0..63 da interface */
export const to64 = (s: number): number => (s >> 4) * 8 + (s & 7);
export const to88 = (i: number): number => (i >> 3) * 16 + (i & 7);

// #region snippet:attack-map
/** Casas (0x88) de onde peças da cor `by` atacam a casa s */
export function attackersOf(pos: Position, s: number, by: Color): number[] {
  const b = pos.board;
  const found: number[] = [];
  const pawnFrom = by === WHITE ? [s - 15, s - 17] : [s + 15, s + 17];
  for (const f of pawnFrom) if ((f & 0x88) === 0 && b[f] === (Piece.Pawn | (by << 3))) found.push(f);
  for (const o of KNIGHT_OFFSETS) {
    const f = s + o;
    if ((f & 0x88) === 0 && b[f] === (Piece.Knight | (by << 3))) found.push(f);
  }
  for (const o of KING_OFFSETS) {
    const f = s + o;
    if ((f & 0x88) === 0 && b[f] === (Piece.King | (by << 3))) found.push(f);
  }
  for (const [dirs, types] of [
    [BISHOP_OFFSETS, [Piece.Bishop, Piece.Queen]],
    [ROOK_OFFSETS, [Piece.Rook, Piece.Queen]],
  ] as const) {
    for (const o of dirs) {
      for (let f = s + o; (f & 0x88) === 0; f += o) {
        const p = b[f];
        if (!p) continue;
        if (pieceColor(p) === by && (types as readonly number[]).includes(pieceType(p))) found.push(f);
        break;
      }
    }
  }
  return found;
}

/** Mapa de controle: nº de atacantes brancos − nº de atacantes pretos, por casa (índice 0..63) */
export function controlMap(pos: Position): number[] {
  const map = new Array<number>(64).fill(0);
  for (const s of SQUARES) map[to64(s)] = attackersOf(pos, s, WHITE).length - attackersOf(pos, s, BLACK).length;
  return map;
}
// #endregion

/** Casas (0..63) atacadas pela cor `by` */
export function attackedSquares(pos: Position, by: Color): number[] {
  return SQUARES.filter((s) => pos.isAttacked(s, by)).map(to64);
}

export interface Line {
  from: number;
  to: number;
}

/** Cravadas absolutas: peça entre um atacante deslizante e o próprio rei (linha atacante → rei) */
export function pins(pos: Position): (Line & { pinned: number })[] {
  const result: (Line & { pinned: number })[] = [];
  for (const color of [WHITE, BLACK] as Color[]) {
    const king = pos.kings[color];
    for (const [dirs, types] of [
      [BISHOP_OFFSETS, [Piece.Bishop, Piece.Queen]],
      [ROOK_OFFSETS, [Piece.Rook, Piece.Queen]],
    ] as const) {
      for (const o of dirs) {
        let blocker = -1;
        for (let s = king + o; (s & 0x88) === 0; s += o) {
          const p = pos.board[s];
          if (!p) continue;
          if (pieceColor(p) === color) {
            if (blocker >= 0) break;
            blocker = s;
            continue;
          }
          if (blocker >= 0 && (types as readonly number[]).includes(pieceType(p))) result.push({ from: to64(s), to: to64(king), pinned: to64(blocker) });
          break;
        }
      }
    }
  }
  return result;
}

/**
 * Ameaças contra o lado a jogar: peças adversárias que atacam uma peça nossa
 * indefesa ou de valor maior que o atacante (linha atacante → alvo).
 */
export function threats(pos: Position): Line[] {
  const us = pos.side;
  const them = (us ^ 1) as Color;
  const result: Line[] = [];
  for (const s of SQUARES) {
    const p = pos.board[s];
    if (!p || pieceColor(p) !== us || pieceType(p) === Piece.King) continue;
    const attackers = attackersOf(pos, s, them);
    if (!attackers.length) continue;
    const defended = attackersOf(pos, s, us).length > 0;
    const cheapest = attackers.reduce((a, c) => (PIECE_VALUES[pieceType(pos.board[c])] < PIECE_VALUES[pieceType(pos.board[a])] ? c : a));
    if (!defended || PIECE_VALUES[pieceType(pos.board[cheapest])] < PIECE_VALUES[pieceType(p)]) result.push({ from: to64(cheapest), to: to64(s) });
  }
  return result;
}

const INITIAL_COUNT = [0, 8, 2, 2, 2, 1, 1];

/** Peças capturadas de cada cor (a partir das contagens iniciais; promoções podem compensar) e saldo de material */
export function capturedPieces(pos: Position): { white: number[]; black: number[]; balance: number } {
  const counts = [new Array<number>(7).fill(0), new Array<number>(7).fill(0)];
  let balance = 0;
  for (const s of SQUARES) {
    const p = pos.board[s];
    if (!p) continue;
    counts[pieceColor(p)][pieceType(p)]++;
    balance += (pieceColor(p) === WHITE ? 1 : -1) * PIECE_VALUES[pieceType(p)];
  }
  const lost = (color: Color) => {
    const list: number[] = [];
    for (let type = Piece.Queen; type >= Piece.Pawn; type--) {
      for (let i = counts[color][type]; i < INITIAL_COUNT[type]; i++) list.push(type | (color << 3));
    }
    return list;
  };
  // "white" = peças brancas capturadas pelas pretas, e vice-versa
  return { white: lost(WHITE), black: lost(BLACK), balance };
}
