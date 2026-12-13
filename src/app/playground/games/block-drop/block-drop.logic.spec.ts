import { seededRng } from '../../core/random';
import { BLOCK_CONTENT } from './block-drop.content';
import {
  BlockState,
  COLS,
  PIECES,
  PieceType,
  ROWS,
  clearLines,
  collides,
  cells,
  createGame,
  emptyBoard,
  gravityMs,
  hardDrop,
  hold,
  move,
  refill,
  rotate,
  rotateMatrix,
  shapeOf,
  tick,
} from './block-drop.logic';
import { SNIPPETS } from './block-drop.snippets';

function withPiece(type: PieceType, x: number, y: number, board = emptyBoard()): BlockState {
  return { ...createGame(seededRng(1)), board, piece: { type, rotation: 0, x, y } };
}

describe('Queda de Blocos — lógica', () => {
  it('rotaciona matrizes no sentido horário e volta após quatro rotações', () => {
    const m = [[1, 2], [3, 4]];
    expect(rotateMatrix(m)).toEqual([[3, 1], [4, 2]]);
    for (const type of PIECES) {
      let shape = shapeOf(type, 0);
      for (let i = 0; i < 4; i++) shape = rotateMatrix(shape);
      expect(shape).toEqual(shapeOf(type, 0));
      for (const r of [0, 1, 2, 3] as const) expect(shapeOf(type, r).flat().filter(Boolean).length).toBe(4);
    }
  });

  it('gira a peça T no meio do tabuleiro sem deslocamento', () => {
    const s = rotate(withPiece('T', 4, 5), 1);
    expect(s.piece).toEqual({ type: 'T', rotation: 1, x: 4, y: 5 });
  });

  it('aplica wall kick ao girar encostado na parede', () => {
    // I vertical encostado na parede esquerda: girar exige deslocamento
    const vertical = { ...withPiece('I', -2, 5), piece: { type: 'I' as const, rotation: 1 as const, x: -2, y: 5 } };
    expect(collides(vertical.board, vertical.piece)).toBeFalse();
    const rotated = rotate(vertical, 1);
    expect(rotated.piece!.rotation).toBe(2);
    expect(collides(rotated.board, rotated.piece!)).toBeFalse();
    expect(rotated.piece!.x).not.toBe(-2);
  });

  it('detecta colisões com paredes, chão e blocos', () => {
    const board = emptyBoard().map((row) => [...row]);
    board[10][5] = 'O';
    expect(collides(board, { type: 'O', rotation: 0, x: -1, y: 0 })).toBeTrue();
    expect(collides(board, { type: 'O', rotation: 0, x: COLS - 1, y: 0 })).toBeTrue();
    expect(collides(board, { type: 'O', rotation: 0, x: 0, y: ROWS - 1 })).toBeTrue();
    expect(collides(board, { type: 'O', rotation: 0, x: 4, y: 9 })).toBeTrue();
    expect(collides(board, { type: 'O', rotation: 0, x: 0, y: -1 })).toBeFalse();
  });

  it('impede movimento através da parede', () => {
    const s = withPiece('O', 0, 0);
    expect(move(s, -1)).toBe(s);
    expect(move(s, 1).piece!.x).toBe(1);
  });

  it('elimina linhas completas e desce as de cima', () => {
    const board = emptyBoard().map((row) => [...row]);
    board[ROWS - 1] = Array(COLS).fill('I');
    board[ROWS - 2] = Array(COLS).fill('I');
    board[ROWS - 3][0] = 'T';
    const { board: result, cleared } = clearLines(board);
    expect(cleared).toBe(2);
    expect(result[ROWS - 1][0]).toBe('T');
    expect(result.length).toBe(ROWS);
  });

  it('pontua linhas multiplicadas pelo nível ao fixar a peça', () => {
    const board = emptyBoard().map((row) => [...row]);
    for (let x = 0; x < COLS; x++) if (x < 3 || x > 6) board[ROWS - 1][x] = 'J';
    // I horizontal completa a última linha
    let s: BlockState = { ...withPiece('I', 3, 0, board), level: 2 };
    s = hardDrop(s, seededRng(2));
    expect(s.lines).toBe(1);
    expect(s.score).toBe(100 * 2 + 2 * (ROWS - 2));
    expect(s.board[ROWS - 1].every((c) => c === null)).toBeTrue();
  });

  it('gravidade fixa a peça apoiada e chama a próxima', () => {
    let s = withPiece('O', 4, ROWS - 2);
    s = tick(s, seededRng(3));
    expect(s.board[ROWS - 1][4]).toBe('O');
    expect(s.piece).not.toBeNull();
    expect(s.piece!.y).toBeLessThan(2);
  });

  it('7-bag entrega as sete peças em cada grupo de sete', () => {
    const queue = refill([], seededRng(4));
    let all = queue;
    while (all.length < 70) all = [...all, ...refill([], seededRng(all.length))];
    for (let i = 0; i + 7 <= 70; i += 7) expect([...all.slice(i, i + 7)].sort()).toEqual([...PIECES].sort());
  });

  it('reserva troca a peça uma vez por queda', () => {
    const start = createGame(seededRng(5));
    const first = start.piece!.type;
    const held = hold(start, seededRng(6));
    expect(held.hold).toBe(first);
    expect(held.canHold).toBeFalse();
    expect(hold(held, seededRng(7))).toBe(held);
  });

  it('termina a partida quando a peça nova não cabe', () => {
    const board = emptyBoard().map((row, y) => (y < 2 ? row.map((_, x) => (x === COLS - 1 ? null : ('Z' as const))) : [...row]));
    const s = hardDrop({ ...withPiece('O', 0, 5, board) }, seededRng(8));
    expect(s.over).toBeTrue();
  });

  it('acelera a gravidade com o nível', () => {
    expect(gravityMs(1)).toBe(1000);
    expect(gravityMs(5)).toBeLessThan(gravityMs(4));
    expect(gravityMs(50)).toBeGreaterThanOrEqual(30);
  });

  it('cells devolve 4 blocos', () => {
    expect(cells({ type: 'L', rotation: 3, x: 0, y: 0 }).length).toBe(4);
  });

  it('todos os trechos de "Por trás do código" existem no fonte', () => {
    for (const ref of BLOCK_CONTENT.behind.snippets) expect(SNIPPETS[ref.id]).withContext(ref.id).toBeDefined();
  });
});
