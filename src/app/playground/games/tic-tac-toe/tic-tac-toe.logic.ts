import { Rng, pick } from '../../core/random';
import { Level } from '../../playground-strings';

export type Player = 'X' | 'O';
export type Cell = Player | null;
/** Tabuleiro 3×3 em um array de 9 posições (linha * 3 + coluna) */
export type Board = readonly Cell[];
export type Mode = 'cpu' | 'pvp';

export interface Win {
  player: Player;
  line: readonly number[];
}

export interface GameState {
  board: Board;
  turn: Player;
  winner: Win | null;
  draw: boolean;
}

export const LINES: readonly (readonly number[])[] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // linhas
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // colunas
  [0, 4, 8], [2, 4, 6], // diagonais
];

export function emptyBoard(): Board {
  return Array<Cell>(9).fill(null);
}

export function other(player: Player): Player {
  return player === 'X' ? 'O' : 'X';
}

export function newGame(first: Player = 'X'): GameState {
  return { board: emptyBoard(), turn: first, winner: null, draw: false };
}

// #region snippet:winner
export function findWinner(board: Board): Win | null {
  for (const line of LINES) {
    const [a, b, c] = line;
    const player = board[a];
    if (player && player === board[b] && player === board[c]) return { player, line };
  }
  return null;
}
// #endregion

export function availableMoves(board: Board): number[] {
  const moves: number[] = [];
  board.forEach((cell, index) => cell === null && moves.push(index));
  return moves;
}

export function isOver(state: GameState): boolean {
  return state.winner !== null || state.draw;
}

/** Aplica uma jogada sem alterar o estado anterior (imutável). Jogadas inválidas devolvem o mesmo estado. */
export function play(state: GameState, index: number): GameState {
  if (isOver(state) || index < 0 || index > 8 || state.board[index] !== null) return state;
  const board = state.board.map((cell, i) => (i === index ? state.turn : cell));
  const winner = findWinner(board);
  return { board, turn: other(state.turn), winner, draw: !winner && board.every((cell) => cell !== null) };
}

// #region snippet:minimax
/**
 * Minimax com poda alfa-beta. Pontua do ponto de vista de `ai`:
 * vitória = 10 - profundidade (vencer rápido vale mais), derrota = profundidade - 10, empate = 0.
 */
export function minimax(board: Board, toMove: Player, ai: Player, depth = 0, alpha = -Infinity, beta = Infinity): number {
  const win = findWinner(board);
  if (win) return win.player === ai ? 10 - depth : depth - 10;
  const moves = availableMoves(board);
  if (moves.length === 0) return 0;

  const maximizing = toMove === ai;
  let best = maximizing ? -Infinity : Infinity;
  for (const move of moves) {
    const next = board.map((cell, i) => (i === move ? toMove : cell));
    const score = minimax(next, other(toMove), ai, depth + 1, alpha, beta);
    if (maximizing) {
      best = Math.max(best, score);
      alpha = Math.max(alpha, score);
    } else {
      best = Math.min(best, score);
      beta = Math.min(beta, score);
    }
    if (beta <= alpha) break; // o adversário nunca permitiria este ramo
  }
  return best;
}

/** Todas as jogadas com a melhor pontuação Minimax (o sorteio entre elas varia as partidas) */
export function bestMoves(board: Board, ai: Player): number[] {
  let bestScore = -Infinity;
  let best: number[] = [];
  for (const move of availableMoves(board)) {
    const next = board.map((cell, i) => (i === move ? ai : cell));
    const score = minimax(next, other(ai), ai, 1);
    if (score > bestScore) {
      bestScore = score;
      best = [move];
    } else if (score === bestScore) {
      best.push(move);
    }
  }
  return best;
}
// #endregion

/** Jogada que completa uma linha de `player`, se existir */
export function winningMove(board: Board, player: Player): number | null {
  for (const move of availableMoves(board)) {
    const next = board.map((cell, i) => (i === move ? player : cell));
    if (findWinner(next)?.player === player) return move;
  }
  return null;
}

// #region snippet:choose-move
export function chooseMove(board: Board, ai: Player, level: Level, rng: Rng): number {
  const moves = availableMoves(board);
  if (moves.length === 0) throw new Error('Não há jogadas disponíveis');
  switch (level) {
    case 'easy':
      return pick(moves, rng);
    case 'medium': {
      // Estratégia intermediária: vence ou bloqueia quando possível; no resto,
      // metade das vezes joga de forma ótima e metade aleatoriamente.
      const win = winningMove(board, ai);
      if (win !== null) return win;
      const block = winningMove(board, other(ai));
      if (block !== null) return block;
      return rng() < 0.5 ? pick(bestMoves(board, ai), rng) : pick(moves, rng);
    }
    case 'hard':
      return pick(bestMoves(board, ai), rng);
  }
}
// #endregion

export interface Score {
  X: number;
  O: number;
  draws: number;
}

export function addResult(score: Score, state: GameState): Score {
  if (state.winner) return { ...score, [state.winner.player]: score[state.winner.player] + 1 };
  if (state.draw) return { ...score, draws: score.draws + 1 };
  return score;
}
