import { seededRng } from '../../core/random';
import { Board, Cell, GameState, Player, addResult, bestMoves, chooseMove, findWinner, isOver, minimax, newGame, play } from './tic-tac-toe.logic';
import { TTT_CONTENT } from './tic-tac-toe.content';
import { SNIPPETS } from './tic-tac-toe.snippets';

/** "XO.\n..." → Board */
function board(rows: string): Board {
  return rows
    .replace(/\s/g, '')
    .split('')
    .map((c) => (c === '.' ? null : (c as Cell)));
}

describe('Jogo da Velha — lógica', () => {
  it('detecta vitória em linha, coluna e diagonal', () => {
    expect(findWinner(board('XXX ... ...'))?.line).toEqual([0, 1, 2]);
    expect(findWinner(board('O.. O.. O..'))?.player).toBe('O');
    expect(findWinner(board('X.. .X. ..X'))?.line).toEqual([0, 4, 8]);
    expect(findWinner(board('XO. ... ...'))).toBeNull();
  });

  it('detecta empate', () => {
    let state = newGame('X');
    for (const move of [0, 1, 2, 4, 3, 5, 7, 6, 8]) state = play(state, move);
    expect(state.winner).toBeNull();
    expect(state.draw).toBeTrue();
    expect(isOver(state)).toBeTrue();
  });

  it('ignora jogadas inválidas e não altera o estado anterior', () => {
    const start = newGame('X');
    const next = play(start, 4);
    expect(start.board[4]).toBeNull();
    expect(next.board[4]).toBe('X');
    expect(next.turn).toBe('O');
    expect(play(next, 4)).toBe(next);
    expect(play(next, 9)).toBe(next);
  });

  it('Minimax pontua vitória iminente e bloqueio', () => {
    // O vence jogando na posição 2
    expect(bestMoves(board('OO. XX. X..'), 'O')).toEqual([2]);
    // X ameaça a coluna da esquerda: O precisa bloquear a posição 6
    expect(bestMoves(board('X.. X.O ...'), 'O')).toEqual([6]);
    // Tabuleiro vazio com jogo perfeito termina empatado
    expect(minimax(board('... ... ...'), 'X', 'X')).toBe(0);
  });

  it('nível difícil nunca perde, qualquer que seja a sequência de jogadas humanas', () => {
    const rng = seededRng(3);
    let games = 0;
    const explore = (state: GameState, human: Player) => {
      if (isOver(state)) {
        games++;
        expect(state.winner?.player).not.toBe(human);
        return;
      }
      if (state.turn === human) {
        state.board.forEach((cell, index) => cell === null && explore(play(state, index), human));
      } else {
        explore(play(state, chooseMove(state.board, state.turn, 'hard', rng)), human);
      }
    };
    explore(newGame('X'), 'X'); // humano começa
    explore(newGame('X'), 'O'); // computador começa
    expect(games).toBeGreaterThan(100);
  });

  it('nível médio sempre vence ou bloqueia quando possível', () => {
    const rng = seededRng(9);
    for (let i = 0; i < 20; i++) {
      expect(chooseMove(board('OO. XX. X..'), 'O', 'medium', rng)).toBe(2);
      expect(chooseMove(board('XX. .O. ...'), 'O', 'medium', rng)).toBe(2);
    }
  });

  it('nível fácil escolhe apenas casas livres', () => {
    const rng = seededRng(5);
    const b = board('XOX OX. ...');
    for (let i = 0; i < 30; i++) expect(b[chooseMove(b, 'O', 'easy', rng)]).toBeNull();
  });

  it('acumula o placar', () => {
    let state = newGame('X');
    for (const move of [0, 3, 1, 4, 2]) state = play(state, move);
    expect(addResult({ X: 1, O: 0, draws: 2 }, state)).toEqual({ X: 2, O: 0, draws: 2 });
  });

  it('todos os trechos de "Por trás do código" existem no fonte', () => {
    for (const ref of TTT_CONTENT.behind.snippets) expect(SNIPPETS[ref.id]).withContext(ref.id).toBeDefined();
  });
});
