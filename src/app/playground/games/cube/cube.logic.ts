import { Rng, randomInt } from '../../core/random';

/*
 * Modelo matemático do cubo 3×3×3, independente da renderização.
 * Eixos: x → direita (R), y → cima (U), z → frente (F). Cada uma das 26 peças
 * ("cubies") guarda a posição atual (inteiros −1, 0, 1) e a orientação como
 * matriz de rotação 3×3 inteira. Um movimento gira 90° as peças de uma camada:
 * posição' = M · posição e orientação' = M · orientação.
 * Além das seis faces, as camadas do meio seguem a notação padrão:
 * M (entre L e R, no sentido de L), E (entre U e D, no sentido de D) e S (entre F e B, no sentido de F).
 */

export type Vec = readonly [number, number, number];
/** Matriz 3×3 em ordem de linhas */
export type Mat = readonly number[];
export type Face = 'U' | 'D' | 'L' | 'R' | 'F' | 'B';
export type Slice = 'M' | 'E' | 'S';
/** Camada girada por um movimento: uma face ou uma camada do meio */
export type Layer = Face | Slice;
export type Turns = 1 | -1 | 2;

export interface Move {
  face: Layer;
  /** 1 = horário, −1 = anti-horário ('), 2 = meia volta */
  turns: Turns;
}

export interface Cubie {
  /** Posição no cubo resolvido (identifica a peça) */
  home: Vec;
  pos: Vec;
  rot: Mat;
}

export type CubeState = readonly Cubie[];

export const FACES: readonly Face[] = ['U', 'R', 'F', 'D', 'L', 'B'];
export const SLICES: readonly Slice[] = ['M', 'E', 'S'];

/**
 * Eixo (0 = x, 1 = y, 2 = z), camada (−1, 0, +1) e lado de referência do sentido horário:
 * o giro horário é visto de fora, do lado `side` do eixo (as camadas do meio herdam o lado de L, D e F).
 */
export const FACE_AXIS: Record<Layer, { axis: 0 | 1 | 2; layer: 1 | 0 | -1; side: 1 | -1 }> = {
  R: { axis: 0, layer: 1, side: 1 },
  L: { axis: 0, layer: -1, side: -1 },
  M: { axis: 0, layer: 0, side: -1 },
  U: { axis: 1, layer: 1, side: 1 },
  D: { axis: 1, layer: -1, side: -1 },
  E: { axis: 1, layer: 0, side: -1 },
  F: { axis: 2, layer: 1, side: 1 },
  B: { axis: 2, layer: -1, side: -1 },
  S: { axis: 2, layer: 0, side: 1 },
};

const IDENTITY: Mat = [1, 0, 0, 0, 1, 0, 0, 0, 1];

// #region snippet:rotation-matrix
/** Matriz de rotação de ±90° em torno de um eixo (cos = 0, sen = ±1: só inteiros, sem erro de arredondamento) */
export function rotation(axis: 0 | 1 | 2, quarter: 1 | -1): Mat {
  const s = quarter;
  if (axis === 0) return [1, 0, 0, 0, 0, -s, 0, s, 0];
  if (axis === 1) return [0, 0, s, 0, 1, 0, -s, 0, 0];
  return [0, -s, 0, s, 0, 0, 0, 0, 1];
}

export function multiply(a: Mat, b: Mat): Mat {
  const r: number[] = [];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) r.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]);
  }
  return r;
}

export function transform(m: Mat, v: Vec): Vec {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ];
}
// #endregion

export function solvedCube(): CubeState {
  const cubies: Cubie[] = [];
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue;
        cubies.push({ home: [x, y, z], pos: [x, y, z], rot: IDENTITY });
      }
    }
  }
  return cubies;
}

// #region snippet:apply-move
/**
 * Giro horário = rotação de −90° em torno da normal do lado de referência
 * (regra da mão direita). Para L, D, B, M e E esse lado é o negativo do eixo.
 */
export function quarterOf(move: Move): 1 | -1 {
  const { side } = FACE_AXIS[move.face];
  return (move.turns === -1 ? side : -side) as 1 | -1;
}

/** Movimento que gira a camada `layer` do eixo `axis` em +90° (quarter = 1) ou −90° em torno do eixo positivo */
export function layerMove(axis: 0 | 1 | 2, layer: 1 | 0 | -1, quarter: 1 | -1): Move {
  const face = (Object.keys(FACE_AXIS) as Layer[]).find((f) => FACE_AXIS[f].axis === axis && FACE_AXIS[f].layer === layer)!;
  return { face, turns: quarter === -FACE_AXIS[face].side ? 1 : -1 };
}

export function applyMove(state: CubeState, move: Move): CubeState {
  const { axis, layer } = FACE_AXIS[move.face];
  const m = rotation(axis, quarterOf(move));
  const times = move.turns === 2 ? 2 : 1;
  return state.map((cubie) => {
    if (cubie.pos[axis] !== layer) return cubie;
    let { pos, rot } = cubie;
    for (let i = 0; i < times; i++) {
      pos = transform(m, pos);
      rot = multiply(m, rot);
    }
    return { ...cubie, pos, rot };
  });
}
// #endregion

export function applyMoves(state: CubeState, moves: readonly Move[]): CubeState {
  return moves.reduce(applyMove, state);
}

export function inverse(move: Move): Move {
  return { face: move.face, turns: move.turns === 2 ? 2 : ((-move.turns) as Turns) };
}

// #region snippet:inverse-sequence
/**
 * Junta movimentos consecutivos da mesma face (R R → R2, R R' → nada).
 * Usado para reproduzir o inverso do embaralhamento e das jogadas sem passos redundantes.
 */
export function simplify(moves: readonly Move[]): Move[] {
  const result: Move[] = [];
  for (const move of moves) {
    const last = result[result.length - 1];
    if (last?.face !== move.face) {
      result.push(move);
      continue;
    }
    const quarter = (((last.turns === -1 ? 3 : last.turns) + (move.turns === -1 ? 3 : move.turns)) % 4) as 0 | 1 | 2 | 3;
    result.pop();
    if (quarter !== 0) result.push({ face: move.face, turns: quarter === 3 ? -1 : quarter });
  }
  return result;
}

/** Desfaz uma sequência: ordem invertida e cada movimento trocado pelo inverso */
export function inverseSequence(moves: readonly Move[]): Move[] {
  return [...simplify(moves)].reverse().map(inverse);
}
// #endregion

export function formatMove(move: Move): string {
  return move.face + (move.turns === -1 ? "'" : move.turns === 2 ? '2' : '');
}

export function parseMove(text: string): Move {
  const match = /^([UDLRFBMES])(['2]?)$/.exec(text.trim());
  if (!match) throw new Error(`Movimento inválido: ${text}`);
  return { face: match[1] as Layer, turns: match[2] === "'" ? -1 : match[2] === '2' ? 2 : 1 };
}

export function parseSequence(text: string): Move[] {
  return text.trim().split(/\s+/).filter(Boolean).map(parseMove);
}

/** Face para a qual um vetor normal aponta */
export function faceOfNormal(n: Vec): Face {
  if (n[0] === 1) return 'R';
  if (n[0] === -1) return 'L';
  if (n[1] === 1) return 'U';
  if (n[1] === -1) return 'D';
  if (n[2] === 1) return 'F';
  return 'B';
}

/** Linha e coluna (0..2) de uma posição vista de fora da face, em ordem de leitura */
function faceCell(face: Face, [x, y, z]: Vec): number {
  const cells: Record<Face, [number, number]> = {
    U: [z + 1, x + 1],
    D: [1 - z, x + 1],
    F: [1 - y, x + 1],
    B: [1 - y, 1 - x],
    R: [1 - y, 1 - z],
    L: [1 - y, z + 1],
  };
  const [row, col] = cells[face];
  return row * 3 + col;
}

const unitVectors = (home: Vec): Vec[] =>
  home.flatMap((v, axis) => (v === 0 ? [] : [[axis === 0 ? v : 0, axis === 1 ? v : 0, axis === 2 ? v : 0] as Vec]));

// #region snippet:facelets
/**
 * Cores das 54 etiquetas na ordem U R F D L B (9 por face, em ordem de leitura).
 * Cada etiqueta nasce com a cor da face de origem; sua normal atual é rot · normal_original.
 */
export function facelets(state: CubeState): string {
  const result = Array<string>(54).fill('?');
  for (const cubie of state) {
    for (const normal of unitVectors(cubie.home)) {
      const face = faceOfNormal(transform(cubie.rot, normal));
      result[FACES.indexOf(face) * 9 + faceCell(face, cubie.pos)] = faceOfNormal(normal);
    }
  }
  return result.join('');
}

/** Resolvido quando cada face tem uma única cor (a rotação da câmera não participa) */
export function isSolved(state: CubeState): boolean {
  const f = facelets(state);
  return FACES.every((_, i) => new Set(f.slice(i * 9, i * 9 + 9)).size === 1);
}
// #endregion

export function solvedFaces(state: CubeState): number {
  const f = facelets(state);
  return FACES.filter((_, i) => new Set(f.slice(i * 9, i * 9 + 9)).size === 1).length;
}

// #region snippet:scramble
/**
 * Embaralhamento por movimentos válidos (por isso sempre solucionável):
 * nunca repete a face anterior nem gira três vezes seguidas o mesmo eixo.
 */
export function scramble(rng: Rng, length = 22): Move[] {
  const moves: Move[] = [];
  const turns: Turns[] = [1, -1, 2];
  while (moves.length < length) {
    const face = FACES[randomInt(rng, 6)];
    const last = moves[moves.length - 1];
    const beforeLast = moves[moves.length - 2];
    if (last?.face === face) continue;
    const axis = FACE_AXIS[face].axis;
    if (last && beforeLast && FACE_AXIS[last.face].axis === axis && FACE_AXIS[beforeLast.face].axis === axis) continue;
    moves.push({ face, turns: turns[randomInt(rng, 3)] });
  }
  return moves;
}
// #endregion

/* ------------------------------------------------------------------------ */
/* Invariantes de solvabilidade (grupo do cubo)                             */
/* ------------------------------------------------------------------------ */

const sameVec = (a: Vec, b: Vec) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
const nonZero = (v: Vec) => v.filter((c) => c !== 0).length;
const axisOf = (v: Vec) => v.findIndex((c) => c !== 0);

function parity(permutation: number[]): number {
  const seen = new Set<number>();
  let cycles = 0;
  for (let i = 0; i < permutation.length; i++) {
    if (seen.has(i)) continue;
    cycles++;
    for (let j = i; !seen.has(j); j = permutation[j]) seen.add(j);
  }
  return (permutation.length - cycles) % 2;
}

/** Permutação das peças de um tipo: para cada posição de origem, qual peça está nela */
function permutationOf(state: CubeState, kind: 2 | 3): number[] {
  const pieces = state.filter((c) => nonZero(c.home) === kind);
  return pieces.map((slot) => pieces.findIndex((p) => sameVec(p.pos, slot.home)));
}

/**
 * Desfaz a rotação do cubo inteiro indicada pelos centros (que se movem com M, E e S):
 * a linha j de Rᵀ é a posição atual do centro que começou no eixo j.
 */
export function relativeToCenters(state: CubeState): CubeState {
  const center = (axis: number) => state.find((c) => nonZero(c.home) === 1 && c.home[axis] === 1)!.pos;
  const inverseRotation: Mat = [...center(0), ...center(1), ...center(2)];
  return state.map((c) => ({ ...c, pos: transform(inverseRotation, c.pos), rot: multiply(inverseRotation, c.rot) }));
}

// #region snippet:invariants
/**
 * Um estado é alcançável por movimentos válidos se e somente se, com os centros como referência:
 * soma das torções dos cantos ≡ 0 (mod 3), soma das inversões das arestas ≡ 0 (mod 2)
 * e as permutações de cantos e arestas têm a mesma paridade.
 */
export function invariants(current: CubeState): { cornerTwist: number; edgeFlip: number; cornerParity: number; edgeParity: number } {
  const state = relativeToCenters(current);
  let cornerTwist = 0;
  let edgeFlip = 0;
  for (const cubie of state) {
    const kind = nonZero(cubie.home);
    if (kind === 3) {
      // Etiqueta U/D do canto: 0 se continua em U/D; 1 ou 2 conforme o sentido da torção
      const axis = axisOf(transform(cubie.rot, [0, cubie.home[1], 0]));
      const [x, y, z] = cubie.pos;
      const order = x * y * z > 0 ? [1, 0, 2] : [1, 2, 0];
      cornerTwist += order.indexOf(axis);
    } else if (kind === 2) {
      // Etiqueta de referência: U/D se houver; senão F/B (arestas da camada do meio)
      const ref: Vec = cubie.home[1] !== 0 ? [0, cubie.home[1], 0] : [0, 0, cubie.home[2]];
      const axis = axisOf(transform(cubie.rot, ref));
      const good = axis === 1 || (axis === 2 && cubie.pos[1] === 0);
      edgeFlip += good ? 0 : 1;
    }
  }
  return {
    cornerTwist: cornerTwist % 3,
    edgeFlip: edgeFlip % 2,
    cornerParity: parity(permutationOf(state, 3)),
    edgeParity: parity(permutationOf(state, 2)),
  };
}

export function isSolvable(state: CubeState): boolean {
  const i = invariants(state);
  return i.cornerTwist === 0 && i.edgeFlip === 0 && i.cornerParity === i.edgeParity;
}
// #endregion
