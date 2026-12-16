import { Mulberry32 } from '../../core/random';

/*
 * Representação 0x88: um vetor de 128 casas, das quais só as 64 com (casa & 0x88) === 0
 * existem no tabuleiro. Casa = fileira * 16 + coluna (a1 = 0, h1 = 7, a8 = 0x70, h8 = 0x77).
 * Vantagem: "saiu do tabuleiro?" vira um único teste de bits (casa & 0x88), sem comparar
 * linha e coluna, o que simplifica e acelera a geração de lances deslizantes.
 */

export const enum Piece {
  Empty = 0,
  Pawn = 1,
  Knight = 2,
  Bishop = 3,
  Rook = 4,
  Queen = 5,
  King = 6,
}

export const WHITE = 0;
export const BLACK = 1;
export type Color = 0 | 1;
export const pieceType = (p: number): number => p & 7;
export const pieceColor = (p: number): Color => (p >> 3) as Color;
export const makePiece = (type: number, color: Color): number => type | (color << 3);

export const CASTLE_WK = 1;
export const CASTLE_WQ = 2;
export const CASTLE_BK = 4;
export const CASTLE_BQ = 8;

/** Sinalizadores do lance (bits 17+) */
export const FLAG_CAPTURE = 1;
export const FLAG_DOUBLE = 2;
export const FLAG_EP = 4;
export const FLAG_CASTLE = 8;
export const FLAG_PROMO = 16;

// #region snippet:move-encoding
/**
 * Um lance cabe em um inteiro: origem (7 bits) | destino (7 bits) | promoção (3 bits) | sinalizadores.
 * Sem objetos na geração de lances: listas de números não geram lixo para o coletor.
 */
export const encodeMove = (from: number, to: number, promo = 0, flags = 0): number => from | (to << 7) | (promo << 14) | (flags << 17);
export const moveFrom = (m: number): number => m & 0x7f;
export const moveTo = (m: number): number => (m >> 7) & 0x7f;
export const movePromo = (m: number): number => (m >> 14) & 7;
export const moveFlags = (m: number): number => m >> 17;
// #endregion

export const sq = (file: number, rank: number): number => rank * 16 + file;
export const fileOf = (s: number): number => s & 7;
export const rankOf = (s: number): number => s >> 4;
export const squareName = (s: number): string => 'abcdefgh'[fileOf(s)] + (rankOf(s) + 1);
export function parseSquare(name: string): number {
  if (!/^[a-h][1-8]$/.test(name)) return -1;
  return sq(name.charCodeAt(0) - 97, name.charCodeAt(1) - 49);
}
/** As 64 casas válidas, de a1 a h8 */
export const SQUARES: readonly number[] = Array.from({ length: 64 }, (_, i) => sq(i & 7, i >> 3));

export const KNIGHT_OFFSETS = [33, 31, 18, 14, -14, -18, -31, -33];
export const BISHOP_OFFSETS = [17, 15, -15, -17];
export const ROOK_OFFSETS = [16, 1, -1, -16];
export const KING_OFFSETS = [17, 16, 15, 1, -1, -15, -16, -17];

export function moveToUci(m: number): string {
  const promo = movePromo(m);
  return squareName(moveFrom(m)) + squareName(moveTo(m)) + (promo ? ' pnbrqk'[promo] : '');
}

// #region snippet:zobrist
/**
 * Chaves de Zobrist em duas metades de 32 bits (hi/lo = 64 bits sem BigInt).
 * O hash da posição é o XOR das chaves de cada peça na sua casa, do lado a jogar,
 * dos direitos de roque e da coluna de en passant. Cada lance altera só poucas
 * chaves, então o hash é atualizado de forma incremental em O(1).
 * Semente fixa: o mesmo hash em todas as execuções (e no Web Worker).
 */
const zobristRng = new Mulberry32(0x5eed_c4e5);
const rand32 = (): number => (zobristRng.next() * 4294967296) | 0;
export const Z_PIECE_HI = new Int32Array(16 * 128);
export const Z_PIECE_LO = new Int32Array(16 * 128);
for (let i = 0; i < Z_PIECE_HI.length; i++) {
  Z_PIECE_HI[i] = rand32();
  Z_PIECE_LO[i] = rand32();
}
export const Z_SIDE_HI = rand32();
export const Z_SIDE_LO = rand32();
export const Z_CASTLE_HI = Int32Array.from({ length: 16 }, rand32);
export const Z_CASTLE_LO = Int32Array.from({ length: 16 }, rand32);
export const Z_EP_HI = Int32Array.from({ length: 8 }, rand32);
export const Z_EP_LO = Int32Array.from({ length: 8 }, rand32);
// #endregion

/** Máscara aplicada aos direitos de roque quando uma peça sai de / chega a uma casa */
const CASTLE_MASK = new Uint8Array(128).fill(15);
CASTLE_MASK[sq(4, 0)] = 15 & ~(CASTLE_WK | CASTLE_WQ);
CASTLE_MASK[sq(7, 0)] = 15 & ~CASTLE_WK;
CASTLE_MASK[sq(0, 0)] = 15 & ~CASTLE_WQ;
CASTLE_MASK[sq(4, 7)] = 15 & ~(CASTLE_BK | CASTLE_BQ);
CASTLE_MASK[sq(7, 7)] = 15 & ~CASTLE_BK;
CASTLE_MASK[sq(0, 7)] = 15 & ~CASTLE_BQ;

const MAX_PLY = 2048;

export class Position {
  readonly board = new Int8Array(128);
  side: Color = WHITE;
  castling = 0;
  /** Casa de en passant (casa atrás do peão que avançou duas) ou -1 */
  ep = -1;
  halfmove = 0;
  fullmove = 1;
  readonly kings = [-1, -1];
  hashHi = 0;
  hashLo = 0;

  // Pilha de desfazer em vetores tipados: make/unmake sem alocação
  private ply = 0;
  private readonly uMove = new Int32Array(MAX_PLY);
  private readonly uCaptured = new Int8Array(MAX_PLY);
  private readonly uCastling = new Int8Array(MAX_PLY);
  private readonly uEp = new Int16Array(MAX_PLY);
  private readonly uHalf = new Int32Array(MAX_PLY);
  private readonly uHashHi = new Int32Array(MAX_PLY);
  private readonly uHashLo = new Int32Array(MAX_PLY);

  clone(): Position {
    const p = new Position();
    p.board.set(this.board);
    p.side = this.side;
    p.castling = this.castling;
    p.ep = this.ep;
    p.halfmove = this.halfmove;
    p.fullmove = this.fullmove;
    p.kings[0] = this.kings[0];
    p.kings[1] = this.kings[1];
    p.hashHi = this.hashHi;
    p.hashLo = this.hashLo;
    return p;
  }

  /** Profundidade atual da pilha de desfazer */
  get depth(): number {
    return this.ply;
  }

  /** Recalcula o hash do zero: usado na carga de FEN e para conferir o incremental nos testes */
  computeHash(): [number, number] {
    let hi = 0;
    let lo = 0;
    for (const s of SQUARES) {
      const p = this.board[s];
      if (p) {
        hi ^= Z_PIECE_HI[p * 128 + s];
        lo ^= Z_PIECE_LO[p * 128 + s];
      }
    }
    if (this.side === BLACK) {
      hi ^= Z_SIDE_HI;
      lo ^= Z_SIDE_LO;
    }
    hi ^= Z_CASTLE_HI[this.castling];
    lo ^= Z_CASTLE_LO[this.castling];
    if (this.ep >= 0) {
      hi ^= Z_EP_HI[fileOf(this.ep)];
      lo ^= Z_EP_LO[fileOf(this.ep)];
    }
    return [hi, lo];
  }

  refreshHash(): void {
    [this.hashHi, this.hashLo] = this.computeHash();
  }

  private toggle(p: number, s: number): void {
    this.hashHi ^= Z_PIECE_HI[p * 128 + s];
    this.hashLo ^= Z_PIECE_LO[p * 128 + s];
  }

  // #region snippet:make-unmake
  /** Executa um lance (pseudolegal) atualizando tabuleiro, estado e hash de forma incremental */
  make(m: number): void {
    const from = moveFrom(m);
    const to = moveTo(m);
    const flags = moveFlags(m);
    const b = this.board;
    const piece = b[from];
    const us = this.side;
    const i = this.ply++;
    this.uMove[i] = m;
    this.uCastling[i] = this.castling;
    this.uEp[i] = this.ep;
    this.uHalf[i] = this.halfmove;
    this.uHashHi[i] = this.hashHi;
    this.uHashLo[i] = this.hashLo;

    let captured = 0;
    if (flags & FLAG_EP) {
      const victim = to + (us === WHITE ? -16 : 16);
      captured = b[victim];
      this.toggle(captured, victim);
      b[victim] = 0;
    } else if (b[to]) {
      captured = b[to];
      this.toggle(captured, to);
    }
    this.uCaptured[i] = captured;

    this.toggle(piece, from);
    b[from] = 0;
    const placed = flags & FLAG_PROMO ? makePiece(movePromo(m), us) : piece;
    b[to] = placed;
    this.toggle(placed, to);

    if (flags & FLAG_CASTLE) {
      const rook = makePiece(Piece.Rook, us);
      const [rFrom, rTo] = to > from ? [from + 3, from + 1] : [from - 4, from - 1];
      b[rFrom] = 0;
      b[rTo] = rook;
      this.toggle(rook, rFrom);
      this.toggle(rook, rTo);
    }
    if (pieceType(piece) === Piece.King) this.kings[us] = to;

    if (this.ep >= 0) {
      this.hashHi ^= Z_EP_HI[fileOf(this.ep)];
      this.hashLo ^= Z_EP_LO[fileOf(this.ep)];
    }
    this.ep = flags & FLAG_DOUBLE ? (from + to) >> 1 : -1;
    if (this.ep >= 0) {
      this.hashHi ^= Z_EP_HI[fileOf(this.ep)];
      this.hashLo ^= Z_EP_LO[fileOf(this.ep)];
    }

    const castling = this.castling & CASTLE_MASK[from] & CASTLE_MASK[to];
    if (castling !== this.castling) {
      this.hashHi ^= Z_CASTLE_HI[this.castling] ^ Z_CASTLE_HI[castling];
      this.hashLo ^= Z_CASTLE_LO[this.castling] ^ Z_CASTLE_LO[castling];
      this.castling = castling;
    }

    this.halfmove = captured || pieceType(piece) === Piece.Pawn ? 0 : this.halfmove + 1;
    if (us === BLACK) this.fullmove++;
    this.side = (us ^ 1) as Color;
    this.hashHi ^= Z_SIDE_HI;
    this.hashLo ^= Z_SIDE_LO;
  }

  /** Desfaz o último lance restaurando exatamente o estado anterior (inclusive o hash) */
  unmake(): void {
    const i = --this.ply;
    const m = this.uMove[i];
    const from = moveFrom(m);
    const to = moveTo(m);
    const flags = moveFlags(m);
    const b = this.board;
    this.side = (this.side ^ 1) as Color;
    const us = this.side;
    if (us === BLACK) this.fullmove--;
    const moved = flags & FLAG_PROMO ? makePiece(Piece.Pawn, us) : b[to];
    b[from] = moved;
    b[to] = 0;
    const captured = this.uCaptured[i];
    if (flags & FLAG_EP) b[to + (us === WHITE ? -16 : 16)] = captured;
    else b[to] = captured;
    if (flags & FLAG_CASTLE) {
      const [rFrom, rTo] = to > from ? [from + 3, from + 1] : [from - 4, from - 1];
      b[rFrom] = b[rTo];
      b[rTo] = 0;
    }
    if (pieceType(moved) === Piece.King) this.kings[us] = from;
    this.castling = this.uCastling[i];
    this.ep = this.uEp[i];
    this.halfmove = this.uHalf[i];
    this.hashHi = this.uHashHi[i];
    this.hashLo = this.uHashLo[i];
  }
  // #endregion

  // #region snippet:attacks
  /** A casa s é atacada por alguma peça da cor `by`? Procura a partir da casa, no sentido inverso */
  isAttacked(s: number, by: Color): boolean {
    const b = this.board;
    // Peões: um peão branco ataca de baixo (s - 15, s - 17)
    const pawn = makePiece(Piece.Pawn, by);
    if (by === WHITE) {
      if ((((s - 15) & 0x88) === 0 && b[s - 15] === pawn) || (((s - 17) & 0x88) === 0 && b[s - 17] === pawn)) return true;
    } else if ((((s + 15) & 0x88) === 0 && b[s + 15] === pawn) || (((s + 17) & 0x88) === 0 && b[s + 17] === pawn)) return true;
    const knight = makePiece(Piece.Knight, by);
    for (const o of KNIGHT_OFFSETS) {
      const t = s + o;
      if ((t & 0x88) === 0 && b[t] === knight) return true;
    }
    const king = makePiece(Piece.King, by);
    for (const o of KING_OFFSETS) {
      const t = s + o;
      if ((t & 0x88) === 0 && b[t] === king) return true;
    }
    const bishop = makePiece(Piece.Bishop, by);
    const rook = makePiece(Piece.Rook, by);
    const queen = makePiece(Piece.Queen, by);
    for (const o of BISHOP_OFFSETS) {
      for (let t = s + o; (t & 0x88) === 0; t += o) {
        const p = b[t];
        if (!p) continue;
        if (p === bishop || p === queen) return true;
        break;
      }
    }
    for (const o of ROOK_OFFSETS) {
      for (let t = s + o; (t & 0x88) === 0; t += o) {
        const p = b[t];
        if (!p) continue;
        if (p === rook || p === queen) return true;
        break;
      }
    }
    return false;
  }
  // #endregion

  inCheck(color: Color = this.side): boolean {
    return this.isAttacked(this.kings[color], (color ^ 1) as Color);
  }

  // #region snippet:move-generation
  /**
   * Lances pseudolegais: respeitam o movimento de cada peça, mas podem deixar o próprio rei em xeque.
   * `capturesOnly` gera só capturas e promoções (usado pela busca de quiescência).
   */
  generatePseudo(out: number[], capturesOnly = false): number[] {
    const b = this.board;
    const us = this.side;
    const them = (us ^ 1) as Color;
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const from = r * 16 + f;
        const p = b[from];
        if (!p || pieceColor(p) !== us) continue;
        const type = pieceType(p);
        if (type === Piece.Pawn) {
          this.pawnMoves(from, us, out, capturesOnly);
          continue;
        }
        if (type === Piece.Knight || type === Piece.King) {
          for (const o of type === Piece.Knight ? KNIGHT_OFFSETS : KING_OFFSETS) {
            const to = from + o;
            if (to & 0x88) continue;
            const q = b[to];
            if (!q) {
              if (!capturesOnly) out.push(encodeMove(from, to));
            } else if (pieceColor(q) === them) out.push(encodeMove(from, to, 0, FLAG_CAPTURE));
          }
          if (type === Piece.King && !capturesOnly) this.castleMoves(from, us, out);
          continue;
        }
        const dirs = type === Piece.Bishop ? BISHOP_OFFSETS : type === Piece.Rook ? ROOK_OFFSETS : KING_OFFSETS;
        for (const o of dirs) {
          for (let to = from + o; (to & 0x88) === 0; to += o) {
            const q = b[to];
            if (!q) {
              if (!capturesOnly) out.push(encodeMove(from, to));
              continue;
            }
            if (pieceColor(q) === them) out.push(encodeMove(from, to, 0, FLAG_CAPTURE));
            break;
          }
        }
      }
    }
    return out;
  }

  private pawnMoves(from: number, us: Color, out: number[], capturesOnly: boolean): void {
    const b = this.board;
    const dir = us === WHITE ? 16 : -16;
    const startRank = us === WHITE ? 1 : 6;
    const lastRank = us === WHITE ? 7 : 0;
    const push = (to: number, flags: number) => {
      if (rankOf(to) === lastRank) {
        for (const promo of [Piece.Queen, Piece.Rook, Piece.Bishop, Piece.Knight]) out.push(encodeMove(from, to, promo, flags | FLAG_PROMO));
      } else out.push(encodeMove(from, to, 0, flags));
    };
    const one = from + dir;
    if ((one & 0x88) === 0 && !b[one]) {
      // Avanço que promove conta como lance "tático" na quiescência
      if (!capturesOnly || rankOf(one) === lastRank) push(one, 0);
      const two = one + dir;
      if (!capturesOnly && rankOf(from) === startRank && !b[two]) out.push(encodeMove(from, two, 0, FLAG_DOUBLE));
    }
    for (const side of [-1, 1]) {
      const to = one + side;
      if (to & 0x88) continue;
      const q = b[to];
      if (q && pieceColor(q) !== us) push(to, FLAG_CAPTURE);
      else if (to === this.ep) out.push(encodeMove(from, to, 0, FLAG_CAPTURE | FLAG_EP));
    }
  }

  /** Roque: direito ativo, casas entre rei e torre vazias e o rei não passa por casa atacada */
  private castleMoves(from: number, us: Color, out: number[]): void {
    const b = this.board;
    const them = (us ^ 1) as Color;
    const home = us === WHITE ? 0 : 0x70;
    if (from !== home + 4) return;
    const rook = makePiece(Piece.Rook, us);
    const kingSide = us === WHITE ? CASTLE_WK : CASTLE_BK;
    const queenSide = us === WHITE ? CASTLE_WQ : CASTLE_BQ;
    if (this.castling & (kingSide | queenSide) && this.isAttacked(from, them)) return;
    if (this.castling & kingSide && !b[home + 5] && !b[home + 6] && b[home + 7] === rook && !this.isAttacked(home + 5, them) && !this.isAttacked(home + 6, them)) {
      out.push(encodeMove(from, home + 6, 0, FLAG_CASTLE));
    }
    if (
      this.castling & queenSide &&
      !b[home + 3] &&
      !b[home + 2] &&
      !b[home + 1] &&
      b[home] === rook &&
      !this.isAttacked(home + 3, them) &&
      !this.isAttacked(home + 2, them)
    ) {
      out.push(encodeMove(from, home + 2, 0, FLAG_CASTLE));
    }
  }

  /** Lances legais: cada pseudolegal é executado e descartado se deixar o próprio rei atacado */
  generateLegal(out: number[] = [], capturesOnly = false): number[] {
    const pseudo = this.generatePseudo([], capturesOnly);
    const us = this.side;
    for (const m of pseudo) {
      this.make(m);
      if (!this.isAttacked(this.kings[us], this.side)) out.push(m);
      this.unmake();
    }
    return out;
  }
  // #endregion

  /** Um lance pseudolegal é legal? (sem gerar a lista inteira) */
  isLegal(m: number): boolean {
    const us = this.side;
    this.make(m);
    const ok = !this.isAttacked(this.kings[us], this.side);
    this.unmake();
    return ok;
  }

  /** Existe captura en passant legal? (define a chave de repetição) */
  hasLegalEp(): boolean {
    if (this.ep < 0) return false;
    const pawn = makePiece(Piece.Pawn, this.side);
    const from0 = this.ep + (this.side === WHITE ? -16 : 16);
    for (const s of [from0 - 1, from0 + 1]) {
      if (s & 0x88 || this.board[s] !== pawn) continue;
      if (this.isLegal(encodeMove(s, this.ep, 0, FLAG_CAPTURE | FLAG_EP))) return true;
    }
    return false;
  }

  /**
   * Chave de repetição: peças, lado a jogar, direitos de roque e en passant só quando
   * a captura é legal (regra da FIDE: posições "iguais" exigem as mesmas possibilidades).
   */
  repetitionKey(): string {
    let hi = this.hashHi;
    let lo = this.hashLo;
    if (this.ep >= 0 && !this.hasLegalEp()) {
      hi ^= Z_EP_HI[fileOf(this.ep)];
      lo ^= Z_EP_LO[fileOf(this.ep)];
    }
    return (hi >>> 0).toString(16).padStart(8, '0') + (lo >>> 0).toString(16).padStart(8, '0');
  }

  hashHex(): string {
    return (this.hashHi >>> 0).toString(16).padStart(8, '0') + (this.hashLo >>> 0).toString(16).padStart(8, '0');
  }

  /** Encontra o lance legal com a origem, destino e promoção indicados (ou 0) */
  findMove(from: number, to: number, promo = 0): number {
    for (const m of this.generateLegal()) {
      if (moveFrom(m) === from && moveTo(m) === to && (movePromo(m) === promo || (!promo && !movePromo(m)))) return m;
    }
    return 0;
  }

  fromUci(uci: string): number {
    const from = parseSquare(uci.slice(0, 2));
    const to = parseSquare(uci.slice(2, 4));
    const promo = uci.length > 4 ? ' pnbrqk'.indexOf(uci[4]) : 0;
    if (from < 0 || to < 0 || promo < 0) return 0;
    return this.findMove(from, to, promo);
  }
}

// #region snippet:perft
/**
 * Perft: conta as folhas da árvore de lances legais até a profundidade d.
 * Os totais são conhecidos para posições de referência; qualquer erro de regra
 * (roque, en passant, promoção, cravadas) muda a contagem.
 */
export function perft(pos: Position, depth: number): number {
  const moves = pos.generateLegal();
  if (depth <= 1) return depth === 1 ? moves.length : 1;
  let nodes = 0;
  for (const m of moves) {
    pos.make(m);
    nodes += perft(pos, depth - 1);
    pos.unmake();
  }
  return nodes;
}
// #endregion

/** Perft dividido por lance da raiz (para depurar divergências) */
export function divide(pos: Position, depth: number): Map<string, number> {
  const result = new Map<string, number>();
  for (const m of pos.generateLegal()) {
    pos.make(m);
    result.set(moveToUci(m), perft(pos, depth - 1));
    pos.unmake();
  }
  return result;
}
