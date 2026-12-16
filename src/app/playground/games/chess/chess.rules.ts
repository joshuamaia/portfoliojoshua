import { BLACK, Color, Piece, Position, SQUARES, WHITE, pieceColor, pieceType } from './chess.board';
import { squareShade } from './chess.fen';

export type GameResult = '1-0' | '0-1' | '1/2-1/2';
export type EndReason =
  | 'checkmate'
  | 'stalemate'
  | 'dead-position'
  | 'fivefold'
  | 'seventy-five'
  | 'threefold'
  | 'fifty-move'
  | 'agreement'
  | 'timeout'
  | 'timeout-draw'
  | 'resignation';

export interface Outcome {
  result: GameResult;
  reason: EndReason;
}

export const winnerResult = (winner: Color): GameResult => (winner === WHITE ? '1-0' : '0-1');

interface Material {
  pawns: number;
  knights: number;
  rooksQueens: number;
  /** Bispos por cor de casa: [escuras, claras] */
  bishops: [number, number];
}

function material(pos: Position, color: Color): Material {
  const m: Material = { pawns: 0, knights: 0, rooksQueens: 0, bishops: [0, 0] };
  for (const s of SQUARES) {
    const p = pos.board[s];
    if (!p || pieceColor(p) !== color) continue;
    const t = pieceType(p);
    if (t === Piece.Pawn) m.pawns++;
    else if (t === Piece.Knight) m.knights++;
    else if (t === Piece.Bishop) m.bishops[squareShade(s)]++;
    else if (t === Piece.Rook || t === Piece.Queen) m.rooksQueens++;
  }
  return m;
}

// #region snippet:dead-position
/**
 * A cor `color` consegue dar mate por ALGUMA sequência de lances legais (mesmo com a
 * cooperação do adversário)? Regras conservadoras, cobrindo os casos de material mínimo:
 * - peão, torre ou dama: sim;
 * - só o rei: não;
 * - um cavalo sozinho: só se o adversário tiver alguma peça que possa bloquear a fuga do rei;
 * - só bispos de uma única cor de casa: só se o adversário tiver peão, cavalo, torre, dama
 *   ou bispo da outra cor (algo que possa ocupar uma casa da cor que os bispos não controlam);
 * - dois cavalos, ou cavalo + bispo, ou bispos das duas cores: sim (mate de ajuda possível).
 * Na dúvida responde "sim": nunca declara empate quando ainda existe mate possível.
 */
export function canMate(pos: Position, color: Color): boolean {
  const us = material(pos, color);
  const them = material(pos, (color ^ 1) as Color);
  if (us.pawns || us.rooksQueens) return true;
  const bishops = us.bishops[0] + us.bishops[1];
  if (!us.knights && !bishops) return false;
  if (us.knights >= 2 || (us.knights && bishops) || (us.bishops[0] && us.bishops[1])) return true;
  const theirAny = them.pawns + them.knights + them.rooksQueens + them.bishops[0] + them.bishops[1];
  if (us.knights === 1) return theirAny > 0;
  // Só bispos em casas de uma cor
  const shade = us.bishops[0] ? 0 : 1;
  return them.pawns + them.knights + them.rooksQueens + them.bishops[shade ^ 1] > 0;
}

/** Posição morta: nenhum dos lados consegue dar mate por nenhuma sequência legal */
export function isDeadPosition(pos: Position): boolean {
  return !canMate(pos, WHITE) && !canMate(pos, BLACK);
}
// #endregion

// #region snippet:game-status
/**
 * Fins de partida automáticos, na ordem de prioridade das regras:
 * mate e afogamento primeiro (o mate no 75.º lance vale), depois posição morta,
 * quíntupla repetição e regra dos 75 lances. Tripla repetição e 50 lances
 * NÃO encerram sozinhas: são empates por reivindicação (ver claimableDraw).
 */
export function automaticOutcome(pos: Position, repetitions: number, legalMoves = pos.generateLegal()): Outcome | null {
  if (!legalMoves.length) {
    return pos.inCheck() ? { result: winnerResult((pos.side ^ 1) as Color), reason: 'checkmate' } : { result: '1/2-1/2', reason: 'stalemate' };
  }
  if (isDeadPosition(pos)) return { result: '1/2-1/2', reason: 'dead-position' };
  if (repetitions >= 5) return { result: '1/2-1/2', reason: 'fivefold' };
  if (pos.halfmove >= 150) return { result: '1/2-1/2', reason: 'seventy-five' };
  return null;
}

export type DrawClaim = 'threefold' | 'fifty-move';

/** Empates que o jogador da vez pode reivindicar na posição atual */
export function claimableDraw(pos: Position, repetitions: number): DrawClaim | null {
  if (repetitions >= 3) return 'threefold';
  if (pos.halfmove >= 100) return 'fifty-move';
  return null;
}

/**
 * Reivindicação com lance anunciado: o jogador declara o lance que pretende fazer e,
 * se a posição RESULTANTE repetir pela terceira vez ou completar 50 lances, o empate vale
 * sem executar o lance no tabuleiro. `previousKeys` são as chaves das posições anteriores.
 */
export function claimWithMove(pos: Position, move: number, previousKeys: readonly string[]): DrawClaim | null {
  pos.make(move);
  const key = pos.repetitionKey();
  const halfmove = pos.halfmove;
  pos.unmake();
  const repetitions = previousKeys.filter((k) => k === key).length + 1;
  if (repetitions >= 3) return 'threefold';
  if (halfmove >= 100) return 'fifty-move';
  return null;
}

/** Tempo esgotado: perde, exceto se o adversário não puder dar mate de nenhuma forma (empate) */
export function timeoutOutcome(pos: Position, flagged: Color): Outcome {
  const opponent = (flagged ^ 1) as Color;
  return canMate(pos, opponent) ? { result: winnerResult(opponent), reason: 'timeout' } : { result: '1/2-1/2', reason: 'timeout-draw' };
}
// #endregion
