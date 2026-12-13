import { seededRng } from '../../core/random';
import { SUDOKU_CONTENT } from './sudoku.content';
import { Grid, PEERS, UNITS, conflicts, countSolutions, generate, grade, solve, solvedGrid } from './sudoku.logic';
import { enterDigit, erase, hint, recordTime, revealSolution, startPlay, toggleNote } from './sudoku.play';
import { SNIPPETS } from './sudoku.snippets';

const parse = (s: string): Grid => s.split('').map((c) => (c === '.' ? 0 : Number(c)));

// Desafio clássico, resolvível só com singles
const EASY = parse('003020600900305001001806400008102900700000008006708200002609500800203009005010300');

function isValidSolution(grid: Grid): boolean {
  return UNITS.every((unit) => new Set(unit.map((i) => grid[i])).size === 9) && grid.every((v) => v >= 1 && v <= 9);
}

describe('Sudoku — lógica', () => {
  it('tem 27 unidades e 20 pares por casa', () => {
    expect(UNITS.length).toBe(27);
    expect(PEERS.every((p) => p.length === 20)).toBeTrue();
  });

  it('resolve por backtracking e respeita as pistas', () => {
    const solution = solve(EASY)!;
    expect(isValidSolution(solution)).toBeTrue();
    EASY.forEach((v, i) => v && expect(solution[i]).toBe(v));
  });

  it('gera grades completas válidas', () => {
    expect(isValidSolution(solvedGrid(seededRng(1)))).toBeTrue();
  });

  it('conta soluções e detecta ambiguidade', () => {
    expect(countSolutions(EASY)).toBe(1);
    const ambiguous = [...solve(EASY)!];
    // Remover um retângulo 2×2 de dígitos trocáveis cria duas soluções
    const s = ambiguous;
    let found = false;
    for (let a = 0; a < 81 && !found; a++) {
      for (let b = a + 1; b < 81 && !found; b++) {
        const ra = Math.floor(a / 9), rb = Math.floor(b / 9), ca = a % 9, cb = b % 9;
        if (ra === rb || ca === cb || Math.floor(ra / 3) !== Math.floor(rb / 3)) continue;
        const c1 = ra * 9 + cb, c2 = rb * 9 + ca;
        if (s[a] === s[b] && s[c1] === s[c2] && s[a] !== s[c1]) {
          const g = [...s];
          g[a] = g[b] = g[c1] = g[c2] = 0;
          expect(countSolutions(g)).toBe(2);
          found = true;
        }
      }
    }
    expect(found).toBeTrue();
  });

  it('classifica pelo resolvedor lógico', () => {
    expect(grade(EASY)).toBe(1);
  });

  it('gera desafios com solução única e a dificuldade pedida', () => {
    const easy = generate('easy', seededRng(3));
    expect(countSolutions(easy.puzzle)).toBe(1);
    expect(easy.grade).toBe(1);
    expect(solve(easy.puzzle)).toEqual(easy.solution);

    const medium = generate('medium', seededRng(4));
    expect(countSolutions(medium.puzzle)).toBe(1);
    expect(medium.grade).toBe(2);

    const hard = generate('hard', seededRng(5));
    expect(countSolutions(hard.puzzle)).toBe(1);
    expect(hard.grade).toBeGreaterThanOrEqual(3);
    expect(hard.clues).toBeLessThan(easy.clues);
  });

  it('detecta conflitos em linhas, colunas e regiões', () => {
    const g: Grid = Array(81).fill(0);
    g[0] = 5;
    g[8] = 5; // mesma linha
    g[20] = 7;
    g[74] = 7; // mesma coluna (2)
    g[30] = 3;
    g[40] = 3; // mesma região central
    const c = conflicts(g);
    expect([...c].sort((a, b) => a - b)).toEqual([0, 8, 20, 30, 40, 74]);
    expect(conflicts(solve(EASY)!).size).toBe(0);
  });

  describe('partida', () => {
    const puzzle = { puzzle: EASY, solution: solve(EASY)!, level: 'easy' as const, grade: 1, clues: 32 };
    const empty = EASY.indexOf(0);

    it('conta erros, não altera pistas e remove anotações relacionadas', () => {
      let s = startPlay(puzzle);
      const wrong = (puzzle.solution[empty] % 9) + 1;
      s = enterDigit(s, empty, wrong);
      expect(s.errors).toBe(1);
      expect(enterDigit(s, EASY.findIndex((v) => v !== 0), 1)).toBe(s);
      const peer = PEERS[empty].find((p) => EASY[p] === 0)!;
      s = toggleNote(s, peer, puzzle.solution[empty]);
      s = enterDigit(s, empty, puzzle.solution[empty]);
      expect(s.errors).toBe(1);
      expect(s.notes[peer]).toBe(0);
      s = erase(s, empty);
      expect(s.values[empty]).toBe(0);
    });

    it('dica preenche a casa e conta', () => {
      const { state, index } = hint(startPlay(puzzle), empty);
      expect(index).toBe(empty);
      expect(state.values[empty]).toBe(puzzle.solution[empty]);
      expect(state.hints).toBe(1);
    });

    it('detecta a conclusão e a solução exibida', () => {
      let s = startPlay(puzzle);
      puzzle.puzzle.forEach((v, i) => !v && (s = enterDigit(s, i, puzzle.solution[i])));
      expect(s.won).toBeTrue();
      expect(revealSolution(startPlay(puzzle)).revealed).toBeTrue();
      expect(recordTime(60_000, 2)).toBe(120_000);
    });
  });

  it('todos os trechos de "Por trás do código" existem no fonte', () => {
    for (const ref of SUDOKU_CONTENT.behind.snippets) expect(SNIPPETS[ref.id]).withContext(ref.id).toBeDefined();
  });
});
