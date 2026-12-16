import { BISHOP_OFFSETS, BLACK, KING_OFFSETS, KNIGHT_OFFSETS, Piece, Position, ROOK_OFFSETS, WHITE, fileOf, pieceColor, pieceType, rankOf } from './chess.board';

// #region snippet:eval-weights
/**
 * Pesos da avaliação, em centipeões (100 = um peão). Valores clássicos de material;
 * os bônus posicionais são pequenos de propósito: nunca devem superar uma peça.
 */
export const PIECE_VALUES = [0, 100, 320, 330, 500, 900, 0] as const;

export const EVAL_WEIGHTS = {
  bishopPair: 30,
  doubledPawn: -15,
  isolatedPawn: -12,
  /** Peão passado por fileira avançada (0 = fileira inicial), meio-jogo e final */
  passedMg: [0, 5, 10, 15, 25, 40, 60, 0],
  passedEg: [0, 10, 20, 35, 60, 90, 130, 0],
  rookOpenFile: 20,
  rookSemiOpenFile: 10,
  /** Mobilidade: bônus por casa alcançável acima de uma média típica da peça */
  mobility: { [Piece.Knight]: [4, 4], [Piece.Bishop]: [5, 5], [Piece.Rook]: [2, 4], [Piece.Queen]: [1, 2] } as Record<number, [number, number]>,
  mobilityBaseline: { [Piece.Knight]: 4, [Piece.Bishop]: 6, [Piece.Rook]: 7, [Piece.Queen]: 13 } as Record<number, number>,
  /** Ocupação do centro (d4, e4, d5, e5) e do centro expandido, só no meio-jogo */
  center: 10,
  extendedCenter: 4,
  /** Escudo de peões do rei (meio-jogo): por coluna à frente do rei */
  shieldNear: 12,
  shieldFar: 6,
  shieldMissing: -14,
  /** Fase: cavalo e bispo 1, torre 2, dama 4; 24 = todas as peças (meio-jogo puro) */
  phase: [0, 0, 1, 1, 2, 4, 0] as readonly number[],
} as const;
// #endregion

/*
 * Tabelas peça-casa (PST) do ponto de vista das brancas, da 8.ª fileira (topo) à 1.ª.
 * Valores próprios inspirados nos princípios clássicos: cavalos no centro, peões avançando,
 * rei protegido no meio-jogo e ativo no final.
 */
// prettier-ignore
const PST_MG: Record<number, number[]> = {
  [Piece.Pawn]: [
      0,  0,  0,  0,  0,  0,  0,  0,
     50, 50, 50, 50, 50, 50, 50, 50,
     10, 10, 20, 30, 30, 20, 10, 10,
      5,  5, 10, 25, 25, 10,  5,  5,
      0,  0,  0, 20, 20,  0,  0,  0,
      5, -5,-10,  0,  0,-10, -5,  5,
      5, 10, 10,-20,-20, 10, 10,  5,
      0,  0,  0,  0,  0,  0,  0,  0],
  [Piece.Knight]: [
    -50,-40,-30,-30,-30,-30,-40,-50,
    -40,-20,  0,  0,  0,  0,-20,-40,
    -30,  0, 10, 15, 15, 10,  0,-30,
    -30,  5, 15, 20, 20, 15,  5,-30,
    -30,  0, 15, 20, 20, 15,  0,-30,
    -30,  5, 10, 15, 15, 10,  5,-30,
    -40,-20,  0,  5,  5,  0,-20,-40,
    -50,-40,-30,-30,-30,-30,-40,-50],
  [Piece.Bishop]: [
    -20,-10,-10,-10,-10,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0,  5, 10, 10,  5,  0,-10,
    -10,  5,  5, 10, 10,  5,  5,-10,
    -10,  0, 10, 10, 10, 10,  0,-10,
    -10, 10, 10, 10, 10, 10, 10,-10,
    -10,  5,  0,  0,  0,  0,  5,-10,
    -20,-10,-10,-10,-10,-10,-10,-20],
  [Piece.Rook]: [
      0,  0,  0,  0,  0,  0,  0,  0,
      5, 10, 10, 10, 10, 10, 10,  5,
     -5,  0,  0,  0,  0,  0,  0, -5,
     -5,  0,  0,  0,  0,  0,  0, -5,
     -5,  0,  0,  0,  0,  0,  0, -5,
     -5,  0,  0,  0,  0,  0,  0, -5,
     -5,  0,  0,  0,  0,  0,  0, -5,
      0,  0,  0,  5,  5,  0,  0,  0],
  [Piece.Queen]: [
    -20,-10,-10, -5, -5,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0,  5,  5,  5,  5,  0,-10,
     -5,  0,  5,  5,  5,  5,  0, -5,
      0,  0,  5,  5,  5,  5,  0, -5,
    -10,  5,  5,  5,  5,  5,  0,-10,
    -10,  0,  5,  0,  0,  0,  0,-10,
    -20,-10,-10, -5, -5,-10,-10,-20],
  [Piece.King]: [
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -20,-30,-30,-40,-40,-30,-30,-20,
    -10,-20,-20,-20,-20,-20,-20,-10,
     20, 20,  0,  0,  0,  0, 20, 20,
     20, 30, 10,  0,  0, 10, 30, 20],
};

// prettier-ignore
const PST_EG: Record<number, number[]> = {
  ...PST_MG,
  [Piece.Pawn]: [
      0,  0,  0,  0,  0,  0,  0,  0,
     80, 80, 80, 80, 80, 80, 80, 80,
     50, 50, 50, 50, 50, 50, 50, 50,
     30, 30, 30, 30, 30, 30, 30, 30,
     15, 15, 15, 15, 15, 15, 15, 15,
      5,  5,  5,  5,  5,  5,  5,  5,
      0,  0,  0,  0,  0,  0,  0,  0,
      0,  0,  0,  0,  0,  0,  0,  0],
  [Piece.King]: [
    -50,-40,-30,-20,-20,-30,-40,-50,
    -30,-20,-10,  0,  0,-10,-20,-30,
    -30,-10, 20, 30, 30, 20,-10,-30,
    -30,-10, 30, 40, 40, 30,-10,-30,
    -30,-10, 30, 40, 40, 30,-10,-30,
    -30,-10, 20, 30, 30, 20,-10,-30,
    -30,-30,  0,  0,  0,  0,-30,-30,
    -50,-30,-30,-30,-30,-30,-30,-50],
};

/** Índice na PST: as tabelas estão escritas da 8.ª fileira para a 1.ª; as pretas são espelhadas */
const pstIndex = (s: number, color: number): number => (color === WHITE ? (7 - rankOf(s)) * 8 + fileOf(s) : rankOf(s) * 8 + fileOf(s));

export interface EvalFeatures {
  pst: boolean;
  pawns: boolean;
  bishopPair: boolean;
  rooks: boolean;
  mobility: boolean;
  center: boolean;
  kingSafety: boolean;
}

export const MATERIAL_ONLY: EvalFeatures = { pst: false, pawns: false, bishopPair: false, rooks: false, mobility: false, center: false, kingSafety: false };
export const FULL_EVAL: EvalFeatures = { pst: true, pawns: true, bishopPair: true, rooks: true, mobility: true, center: true, kingSafety: true };

/** Parcelas da avaliação (todas do ponto de vista das brancas, já interpoladas pela fase) */
export interface EvalBreakdown {
  material: number;
  pst: number;
  pawns: number;
  bishopPair: number;
  rooks: number;
  mobility: number;
  center: number;
  kingSafety: number;
  /** 24 = meio-jogo, 0 = final */
  phase: number;
  total: number;
}

const CENTER = new Set([0x33, 0x34, 0x43, 0x44]);
const EXTENDED_CENTER = new Set([0x22, 0x23, 0x24, 0x25, 0x32, 0x35, 0x42, 0x45, 0x52, 0x53, 0x54, 0x55]);

// #region snippet:evaluate
/**
 * Avaliação estática com interpolação por fase (tapered eval): cada termo tem um valor
 * de meio-jogo (mg) e de final (eg), e o resultado é mg·fase/24 + eg·(24 − fase)/24.
 * Assim o rei passa de "esconda-se" para "centralize-se" de forma contínua.
 */
export function evaluateDetailed(pos: Position, features: EvalFeatures = FULL_EVAL): EvalBreakdown {
  const b = pos.board;
  const W = EVAL_WEIGHTS;
  // [mg, eg] por termo, positivos para as brancas
  const t = { material: [0, 0], pst: [0, 0], pawns: [0, 0], bishopPair: [0, 0], rooks: [0, 0], mobility: [0, 0], center: [0, 0], kingSafety: [0, 0] };
  const pawnFiles = [new Int8Array(8), new Int8Array(8)];
  const bishops = [0, 0];
  let phase = 0;

  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const s = r * 16 + f;
      const p = b[s];
      if (!p) continue;
      const type = pieceType(p);
      const color = pieceColor(p);
      const sign = color === WHITE ? 1 : -1;
      t.material[0] += sign * PIECE_VALUES[type];
      t.material[1] += sign * PIECE_VALUES[type];
      phase += W.phase[type];
      if (features.pst) {
        const i = pstIndex(s, color);
        t.pst[0] += sign * PST_MG[type][i];
        t.pst[1] += sign * PST_EG[type][i];
      }
      if (type === Piece.Pawn) pawnFiles[color][f]++;
      else if (type === Piece.Bishop) bishops[color]++;
      if (features.center && type !== Piece.King) {
        if (CENTER.has(s)) t.center[0] += sign * W.center;
        else if (EXTENDED_CENTER.has(s)) t.center[0] += sign * W.extendedCenter;
      }
      if (features.mobility && type >= Piece.Knight && type <= Piece.Queen) {
        const n = mobilityOf(pos, s, type, color) - W.mobilityBaseline[type];
        const [mg, eg] = W.mobility[type];
        t.mobility[0] += sign * n * mg;
        t.mobility[1] += sign * n * eg;
      }
    }
  }

  if (features.bishopPair) {
    for (const color of [WHITE, BLACK]) {
      if (bishops[color] >= 2) {
        const sign = color === WHITE ? 1 : -1;
        t.bishopPair[0] += sign * W.bishopPair;
        t.bishopPair[1] += sign * W.bishopPair;
      }
    }
  }

  if (features.pawns || features.rooks) {
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const s = r * 16 + f;
        const p = b[s];
        if (!p) continue;
        const type = pieceType(p);
        const color = pieceColor(p);
        const sign = color === WHITE ? 1 : -1;
        const own = pawnFiles[color];
        const enemy = pawnFiles[color ^ 1];
        if (features.pawns && type === Piece.Pawn) {
          if (own[f] > 1) {
            // Penaliza cada peão dobrado uma vez (o primeiro da coluna não conta)
            t.pawns[0] += (sign * W.doubledPawn) / own[f] * (own[f] - 1);
            t.pawns[1] += (sign * W.doubledPawn) / own[f] * (own[f] - 1);
          }
          if ((f === 0 || !own[f - 1]) && (f === 7 || !own[f + 1])) {
            t.pawns[0] += sign * W.isolatedPawn;
            t.pawns[1] += sign * W.isolatedPawn;
          }
          if (isPassed(pos, s, color)) {
            const advance = color === WHITE ? r : 7 - r;
            t.pawns[0] += sign * W.passedMg[advance];
            t.pawns[1] += sign * W.passedEg[advance];
          }
        } else if (features.rooks && type === Piece.Rook && !own[f]) {
          const bonus = enemy[f] ? W.rookSemiOpenFile : W.rookOpenFile;
          t.rooks[0] += sign * bonus;
          t.rooks[1] += sign * bonus;
        }
      }
    }
  }

  if (features.kingSafety) {
    for (const color of [WHITE, BLACK]) {
      const sign = color === WHITE ? 1 : -1;
      t.kingSafety[0] += sign * pawnShield(pos, color);
    }
  }

  const ph = Math.min(24, phase);
  const taper = ([mg, eg]: number[]) => Math.round((mg * ph + eg * (24 - ph)) / 24);
  const result: EvalBreakdown = {
    material: taper(t.material),
    pst: taper(t.pst),
    pawns: taper(t.pawns),
    bishopPair: taper(t.bishopPair),
    rooks: taper(t.rooks),
    mobility: taper(t.mobility),
    center: taper(t.center),
    kingSafety: taper(t.kingSafety),
    phase: ph,
    total: 0,
  };
  result.total = result.material + result.pst + result.pawns + result.bishopPair + result.rooks + result.mobility + result.center + result.kingSafety;
  return result;
}
// #endregion

/** Avaliação do ponto de vista do lado a jogar (convenção do negamax) */
export function evaluate(pos: Position, features: EvalFeatures = FULL_EVAL): number {
  const score = evaluateDetailed(pos, features).total;
  return pos.side === WHITE ? score : -score;
}

function mobilityOf(pos: Position, s: number, type: number, color: number): number {
  const b = pos.board;
  let count = 0;
  if (type === Piece.Knight) {
    for (const o of KNIGHT_OFFSETS) {
      const to = s + o;
      if ((to & 0x88) === 0 && (!b[to] || pieceColor(b[to]) !== color)) count++;
    }
    return count;
  }
  const dirs = type === Piece.Bishop ? BISHOP_OFFSETS : type === Piece.Rook ? ROOK_OFFSETS : KING_OFFSETS;
  for (const o of dirs) {
    for (let to = s + o; (to & 0x88) === 0; to += o) {
      if (!b[to]) {
        count++;
        continue;
      }
      if (pieceColor(b[to]) !== color) count++;
      break;
    }
  }
  return count;
}

/** Peão passado: nenhum peão adversário à frente na mesma coluna ou nas vizinhas */
export function isPassed(pos: Position, s: number, color: number): boolean {
  const enemyPawn = (Piece.Pawn | ((color ^ 1) << 3)) as number;
  const dir = color === WHITE ? 16 : -16;
  const f = fileOf(s);
  for (let to = s + dir; (to & 0x88) === 0; to += dir) {
    for (const df of [-1, 0, 1]) {
      const ff = f + df;
      if (ff < 0 || ff > 7) continue;
      if (pos.board[(to & 0x70) + ff] === enemyPawn) return false;
    }
  }
  return true;
}

/** Escudo de peões nas três colunas em frente ao rei (só conta no meio-jogo) */
function pawnShield(pos: Position, color: number): number {
  const king = pos.kings[color];
  const W = EVAL_WEIGHTS;
  const pawn = (Piece.Pawn | (color << 3)) as number;
  const dir = color === WHITE ? 16 : -16;
  // Rei no centro (colunas c–f) e fora da fileira inicial: sem escudo a avaliar
  const homeRank = color === WHITE ? 0 : 7;
  if (rankOf(king) !== homeRank && rankOf(king) !== homeRank + (color === WHITE ? 1 : -1)) return 0;
  let score = 0;
  for (const df of [-1, 0, 1]) {
    const f = fileOf(king) + df;
    if (f < 0 || f > 7) continue;
    const near = king + dir + df;
    const far = near + dir;
    if ((near & 0x88) === 0 && pos.board[near] === pawn) score += W.shieldNear;
    else if ((far & 0x88) === 0 && pos.board[far] === pawn) score += W.shieldFar;
    else score += W.shieldMissing;
  }
  return score;
}
