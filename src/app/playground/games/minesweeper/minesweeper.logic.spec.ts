import { seededRng } from '../../core/random';
import { MINES_CONTENT } from './minesweeper.content';
import { MinesState, createBoard, floodReveal, minesLeft, neighbours, placeMines, reveal, toggleFlag } from './minesweeper.logic';
import { SNIPPETS } from './minesweeper.snippets';

/** Monta um tabuleiro com minas em posições conhecidas ("*" = mina) */
function board(rows: string[]): MinesState {
  const r = rows.length;
  const c = rows[0].length;
  const mines = rows.join('').split('').filter((ch) => ch === '*').length;
  const base = createBoard(r, c, mines);
  const mineSet = new Set<number>();
  rows.join('').split('').forEach((ch, i) => ch === '*' && mineSet.add(i));
  const cells = base.cells.map((cell, i) => ({
    ...cell,
    mine: mineSet.has(i),
    adjacent: neighbours(i, r, c).filter((n) => mineSet.has(n)).length,
  }));
  return { ...base, cells, status: 'playing' };
}

describe('Campo Minado — lógica', () => {
  it('calcula vizinhos nas bordas e no meio', () => {
    expect(neighbours(0, 3, 3).sort()).toEqual([1, 3, 4]);
    expect(neighbours(4, 3, 3).length).toBe(8);
  });

  it('gera a quantidade correta de minas e um primeiro clique seguro', () => {
    for (let seed = 0; seed < 30; seed++) {
      const start = createBoard(9, 9, 10);
      const placed = placeMines(start, 40, seededRng(seed));
      expect(placed.cells.filter((c) => c.mine).length).toBe(10);
      for (const i of [40, ...neighbours(40, 9, 9)]) expect(placed.cells[i].mine).toBeFalse();
    }
  });

  it('primeiro clique continua seguro mesmo em tabuleiro lotado', () => {
    const placed = placeMines(createBoard(3, 3, 8), 4, seededRng(1));
    expect(placed.cells[4].mine).toBeFalse();
    expect(placed.cells.filter((c) => c.mine).length).toBe(8);
  });

  it('flood fill abre a área vazia e para nos números', () => {
    const s = board(['....', '....', '...*']);
    const next = reveal(s, 0, seededRng(1));
    // Todas as casas exceto a mina ficam abertas: vitória
    expect(next.revealed).toBe(11);
    expect(next.status).toBe('won');
    expect(next.flags).toBe(1);
  });

  it('flood fill é iterativo e suporta tabuleiros grandes', () => {
    const big = createBoard(300, 300, 0);
    const cells = [...big.cells];
    expect(floodReveal(cells, 0, 300, 300)).toBe(90_000);
  });

  it('revelar uma mina encerra a partida', () => {
    const s = board(['*..', '...', '...']);
    const next = reveal(s, 0, seededRng(1));
    expect(next.status).toBe('lost');
    expect(next.exploded).toBe(0);
  });

  it('número não expande a área', () => {
    const s = board(['*..', '...', '...']);
    const next = reveal(s, 1, seededRng(1));
    expect(next.revealed).toBe(1);
    expect(next.status).toBe('playing');
  });

  it('bandeiras alternam, contam minas restantes e bloqueiam revelação', () => {
    let s = board(['*..', '...', '...']);
    s = toggleFlag(s, 0);
    expect(minesLeft(s)).toBe(0);
    expect(reveal(s, 0, seededRng(1)).status).toBe('playing');
    s = toggleFlag(s, 0);
    expect(minesLeft(s)).toBe(1);
  });

  it('chord abre as vizinhas quando as bandeiras batem', () => {
    let s = board(['*..', '...', '...']);
    s = reveal(s, 4, seededRng(1)); // centro: 1 mina vizinha
    s = toggleFlag(s, 0);
    s = reveal(s, 4, seededRng(1));
    expect(s.status).toBe('won');
  });

  it('todos os trechos de "Por trás do código" existem no fonte', () => {
    for (const ref of MINES_CONTENT.behind.snippets) expect(SNIPPETS[ref.id]).withContext(ref.id).toBeDefined();
  });
});
