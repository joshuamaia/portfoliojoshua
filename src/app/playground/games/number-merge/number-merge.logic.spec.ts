import { seededRng } from '../../core/random';
import { MERGE_CONTENT } from './number-merge.content';
import { MergeState, canMove, fromGrid, mergeLine, move, newGame, toGrid } from './number-merge.logic';
import { SNIPPETS } from './number-merge.snippets';

/** Grade sem a peça nova gerada após o movimento */
function withoutFresh(state: MergeState): number[][] {
  return toGrid(state.tiles.filter((t) => !t.fresh));
}

const line = (values: number[]) => values.map((value, i) => ({ id: i + 1, value, row: 0, col: i }));

describe('Fusão de Números — lógica', () => {
  it('combina cada peça no máximo uma vez por movimento', () => {
    expect(mergeLine(line([2, 2, 2, 2]), 10).result.map((t) => t.value)).toEqual([4, 4]);
    expect(mergeLine(line([4, 4, 8]), 10).result.map((t) => t.value)).toEqual([8, 8]);
    expect(mergeLine(line([2, 2, 4]), 10).result.map((t) => t.value)).toEqual([4, 4]);
    expect(mergeLine(line([2, 4, 2]), 10).result.map((t) => t.value)).toEqual([2, 4, 2]);
  });

  it('pontua a soma das combinações', () => {
    expect(mergeLine(line([2, 2, 4, 4]), 10).gained).toBe(12);
  });

  it('move nas quatro direções', () => {
    const grid = [
      [2, 0, 2, 0],
      [0, 4, 0, 4],
      [0, 0, 0, 0],
      [8, 0, 0, 8],
    ];
    const rng = seededRng(1);
    expect(withoutFresh(move(fromGrid(grid), 'left', rng).state)).toEqual([
      [4, 0, 0, 0],
      [8, 0, 0, 0],
      [0, 0, 0, 0],
      [16, 0, 0, 0],
    ]);
    expect(withoutFresh(move(fromGrid(grid), 'right', rng).state)[0]).toEqual([0, 0, 0, 4]);
    expect(withoutFresh(move(fromGrid(grid), 'up', rng).state)[0]).toEqual([2, 4, 2, 4]);
    expect(withoutFresh(move(fromGrid(grid), 'up', rng).state)[1]).toEqual([8, 0, 0, 8]);
    expect(withoutFresh(move(fromGrid(grid), 'down', rng).state)[3]).toEqual([8, 4, 2, 8]);
  });

  it('acumula a pontuação e gera exatamente uma peça nova', () => {
    const { state, moved } = move(fromGrid([[2, 2, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]), 'left', seededRng(2));
    expect(moved).toBeTrue();
    expect(state.score).toBe(4);
    expect(state.tiles.filter((t) => t.fresh).length).toBe(1);
    expect(state.tiles.length).toBe(2);
  });

  it('não gera peça quando nada se move', () => {
    const start = fromGrid([[2, 4, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
    const result = move(start, 'left', seededRng(3));
    expect(result.moved).toBeFalse();
    expect(result.state).toBe(start);
  });

  it('detecta ausência de movimentos', () => {
    const blocked = fromGrid([[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 2]]);
    expect(canMove(blocked.tiles)).toBeFalse();
    const mergeable = fromGrid([[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 4]]);
    expect(canMove(mergeable.tiles)).toBeTrue();
  });

  it('marca o objetivo 2048 sem encerrar a partida', () => {
    const { state } = move(fromGrid([[1024, 1024, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]), 'left', seededRng(4));
    expect(state.reached).toBeTrue();
    expect(state.over).toBeFalse();
  });

  it('não altera o estado anterior (imutabilidade permite desfazer)', () => {
    const start = newGame(seededRng(5));
    const snapshot = JSON.stringify(start);
    for (const d of ['left', 'up', 'right', 'down'] as const) move(start, d, seededRng(6));
    expect(JSON.stringify(start)).toBe(snapshot);
    expect(start.tiles.length).toBe(2);
  });

  it('peças absorvidas deslizam até a casa da peça combinada', () => {
    const { state } = move(fromGrid([[2, 2, 2, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]), 'left', seededRng(7));
    expect(state.consumed.map((t) => t.col)).toEqual([0, 0, 1, 1]);
  });

  it('todos os trechos de "Por trás do código" existem no fonte', () => {
    for (const ref of MERGE_CONTENT.behind.snippets) expect(SNIPPETS[ref.id]).withContext(ref.id).toBeDefined();
  });
});
