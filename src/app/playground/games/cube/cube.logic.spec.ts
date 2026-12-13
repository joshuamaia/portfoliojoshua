import { seededRng } from '../../core/random';
import {
  CubeState,
  FACES,
  Move,
  SLICES,
  applyMove,
  applyMoves,
  layerMove,
  facelets,
  formatMove,
  inverse,
  inverseSequence,
  invariants,
  isSolvable,
  isSolved,
  parseMove,
  parseSequence,
  scramble,
  simplify,
  solvedCube,
  solvedFaces,
} from './cube.logic';

const SOLVED = 'UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB';
const same = (a: CubeState, b: CubeState) => facelets(a) === facelets(b) && JSON.stringify(a) === JSON.stringify(b);
const allMoves: Move[] = [...FACES, ...SLICES].flatMap((face) => [1, -1, 2].map((turns) => ({ face, turns }) as Move));

describe('cube logic', () => {
  it('starts solved with 26 pieces', () => {
    const cube = solvedCube();
    expect(cube.length).toBe(26);
    expect(facelets(cube)).toBe(SOLVED);
    expect(isSolved(cube)).toBeTrue();
    expect(isSolvable(cube)).toBeTrue();
  });

  it('matches the standard facelet result of each quarter turn', () => {
    const cube = solvedCube();
    expect(facelets(applyMove(cube, parseMove('R')))).toBe('UUFUUFUUFRRRRRRRRRFFDFFDFFDDDBDDBDDBLLLLLLLLLUBBUBBUBB');
    expect(facelets(applyMove(cube, parseMove('U')))).toBe('UUUUUUUUUBBBRRRRRRRRRFFFFFFDDDDDDDDDFFFLLLLLLLLLBBBBBB');
    expect(facelets(applyMove(cube, parseMove('F')))).toBe('UUUUUULLLURRURRURRFFFFFFFFFRRRDDDDDDLLDLLDLLDBBBBBBBBB');
  });

  it('restores the cube after four quarter turns of any face', () => {
    for (const face of FACES) {
      const move: Move = { face, turns: 1 };
      expect(same(applyMoves(solvedCube(), [move, move, move, move]), solvedCube())).withContext(face).toBeTrue();
    }
  });

  it('restores any state after a move followed by its inverse', () => {
    const start = applyMoves(solvedCube(), scramble(seededRng(7)));
    for (const move of allMoves) {
      expect(same(applyMove(applyMove(start, move), inverse(move)), start)).withContext(formatMove(move)).toBeTrue();
    }
  });

  it('turns the middle layers like L (M), D (E) and F (S)', () => {
    const centerOf = (cube: CubeState, home: string) => cube.find((c) => c.home.join() === home)!.pos.join();
    // M leva o centro da frente para baixo, E leva a frente para a direita, S leva o topo para a direita
    expect(centerOf(applyMove(solvedCube(), parseMove('M')), '0,0,1')).toBe('0,-1,0');
    expect(centerOf(applyMove(solvedCube(), parseMove('E')), '0,0,1')).toBe('1,0,0');
    expect(centerOf(applyMove(solvedCube(), parseMove('S')), '0,1,0')).toBe('1,0,0');
    // Faces externas não são afetadas
    const m = applyMove(solvedCube(), parseMove('M'));
    expect(facelets(m).slice(9, 18)).toBe('RRRRRRRRR');
    expect(facelets(m).slice(36, 45)).toBe('LLLLLLLLL');
    for (const face of SLICES) {
      const move: Move = { face, turns: 1 };
      expect(same(applyMoves(solvedCube(), [move, move, move, move]), solvedCube())).withContext(face).toBeTrue();
    }
  });

  it('M combined with R′ L is a whole-cube rotation, so every face stays uniform', () => {
    // M seguido de R′ L devolve todas as peças à mesma configuração relativa aos centros
    const cube = applyMoves(solvedCube(), parseSequence("M R' L"));
    expect(isSolved(cube)).toBeTrue();
  });

  it('maps a layer rotation to the named move used by drags', () => {
    expect(layerMove(0, 1, -1)).toEqual({ face: 'R', turns: 1 });
    expect(layerMove(0, 0, 1)).toEqual({ face: 'M', turns: 1 });
    expect(layerMove(1, 0, 1)).toEqual({ face: 'E', turns: 1 });
    expect(layerMove(2, 0, -1)).toEqual({ face: 'S', turns: 1 });
    expect(layerMove(2, -1, -1)).toEqual({ face: 'B', turns: -1 });
  });

  it('treats a half turn as two quarter turns', () => {
    const start = applyMoves(solvedCube(), scramble(seededRng(3)));
    for (const face of FACES) {
      expect(same(applyMove(start, { face, turns: 2 }), applyMoves(start, [{ face, turns: 1 }, { face, turns: 1 }]))).toBeTrue();
    }
  });

  it('has the known order of classic sequences', () => {
    const sexy = parseSequence("R U R' U'");
    let cube = solvedCube();
    for (let i = 1; i <= 6; i++) {
      cube = applyMoves(cube, sexy);
      expect(isSolved(cube)).toBe(i === 6);
    }
  });

  it('parses and formats the notation', () => {
    const moves = parseSequence("R U' F2  D");
    expect(moves).toEqual([
      { face: 'R', turns: 1 },
      { face: 'U', turns: -1 },
      { face: 'F', turns: 2 },
      { face: 'D', turns: 1 },
    ]);
    expect(moves.map(formatMove).join(' ')).toBe("R U' F2 D");
    expect(() => parseMove('X')).toThrowError();
    expect(() => parseMove('r')).toThrowError();
    expect(parseSequence("M' E2 S")).toEqual([
      { face: 'M', turns: -1 },
      { face: 'E', turns: 2 },
      { face: 'S', turns: 1 },
    ]);
  });

  it('inverts and simplifies sequences', () => {
    expect(inverse({ face: 'L', turns: 1 })).toEqual({ face: 'L', turns: -1 });
    expect(inverse({ face: 'L', turns: 2 })).toEqual({ face: 'L', turns: 2 });
    expect(simplify(parseSequence("R R U U' R"))).toEqual(parseSequence("R'"));
    expect(simplify(parseSequence("F F2 F'"))).toEqual(parseSequence('F2'));
    expect(simplify(parseSequence("D D'"))).toEqual([]);
    expect(inverseSequence(parseSequence("R U F'")).map(formatMove)).toEqual(['F', "U'", "R'"]);
  });

  it('solves any scramble by replaying its inverse sequence', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const moves = scramble(seededRng(seed));
      const cube = applyMoves(solvedCube(), moves);
      expect(isSolved(applyMoves(cube, inverseSequence(moves)))).withContext(`seed ${seed}`).toBeTrue();
    }
  });

  it('generates deterministic scrambles without redundant moves', () => {
    const a = scramble(seededRng(42), 25);
    expect(a).toEqual(scramble(seededRng(42), 25));
    expect(a.length).toBe(25);
    for (let i = 1; i < a.length; i++) expect(a[i].face).not.toBe(a[i - 1].face);
    expect(simplify(a).length).toBe(25);
    expect(isSolved(applyMoves(solvedCube(), a))).toBeFalse();
  });

  it('keeps states with middle-layer moves solvable', () => {
    const rng = seededRng(99);
    const layers = [...FACES, ...SLICES];
    let cube = solvedCube();
    for (let i = 0; i < 300; i++) {
      cube = applyMove(cube, { face: layers[Math.floor(rng() * layers.length)], turns: 1 });
      expect(isSolvable(cube)).withContext(`passo ${i}`).toBeTrue();
    }
  });

  it('keeps every scrambled state solvable', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const cube = applyMoves(solvedCube(), scramble(seededRng(seed), 30));
      expect(isSolvable(cube)).withContext(JSON.stringify(invariants(cube))).toBeTrue();
      expect(new Set(cube.map((c) => c.pos.join())).size).toBe(26);
    }
  });

  it('detects states that cannot be reached by legal moves', () => {
    const cube = solvedCube();
    const twistCorner = cube.map((c) => (c.home.join() === '1,1,1' ? { ...c, rot: [0, 0, 1, 1, 0, 0, 0, 1, 0] } : c));
    expect(invariants(twistCorner).cornerTwist).not.toBe(0);
    expect(isSolvable(twistCorner)).toBeFalse();

    const flipEdge = cube.map((c) => (c.home.join() === '0,1,1' ? { ...c, rot: [-1, 0, 0, 0, 0, 1, 0, 1, 0] } : c));
    expect(invariants(flipEdge).edgeFlip).toBe(1);
    expect(isSolvable(flipEdge)).toBeFalse();

    const a = cube.findIndex((c) => c.home.join() === '0,1,1');
    const b = cube.findIndex((c) => c.home.join() === '1,1,0');
    const swapEdges = cube.map((c, i) => (i === a ? { ...c, pos: cube[b].pos } : i === b ? { ...c, pos: cube[a].pos } : c));
    expect(invariants(swapEdges).edgeParity).toBe(1);
    expect(isSolvable(swapEdges)).toBeFalse();
  });

  it('counts solved faces for the accessible summary', () => {
    expect(solvedFaces(solvedCube())).toBe(6);
    expect(solvedFaces(applyMove(solvedCube(), parseMove('R')))).toBe(2);
  });

  it('does not mutate the previous state (camera or view changes cannot alter it)', () => {
    const cube = solvedCube();
    const snapshot = JSON.stringify(cube);
    applyMoves(cube, parseSequence("R U F D L B"));
    expect(JSON.stringify(cube)).toBe(snapshot);
  });
});
