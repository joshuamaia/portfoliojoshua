import { Rng, shuffle } from '../../core/random';

export const COLS = 10;
export const ROWS = 20;
export const PREVIEW = 3;

export type PieceType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';
export const PIECES: readonly PieceType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
export type Rotation = 0 | 1 | 2 | 3;
export type Board = readonly (readonly (PieceType | null)[])[];

export interface Piece {
  type: PieceType;
  rotation: Rotation;
  /** Canto superior esquerdo da caixa da peça no tabuleiro (y pode ser negativo, acima do topo) */
  x: number;
  y: number;
}

export interface BlockState {
  board: Board;
  piece: Piece | null;
  /** Próximas peças (sempre pelo menos PREVIEW) */
  queue: readonly PieceType[];
  hold: PieceType | null;
  /** A reserva só pode ser usada uma vez por peça */
  canHold: boolean;
  score: number;
  lines: number;
  level: number;
  over: boolean;
}

/** Forma na rotação 0, dentro da caixa de rotação (3×3; 4×4 para o I; 2×2 para o O) */
const SHAPES: Record<PieceType, number[][]> = {
  I: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
  O: [[1, 1], [1, 1]],
  T: [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
  S: [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
  Z: [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
  J: [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
  L: [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
};

// #region snippet:rotate-matrix
/** Rotação horária de uma matriz quadrada: (linha, coluna) → (coluna, n - 1 - linha) */
export function rotateMatrix(matrix: readonly (readonly number[])[]): number[][] {
  const n = matrix.length;
  return Array.from({ length: n }, (_, row) => Array.from({ length: n }, (_, col) => matrix[n - 1 - col][row]));
}
// #endregion

/** As quatro rotações de cada peça, pré-calculadas uma única vez */
const ROTATIONS: Record<PieceType, number[][][]> = Object.fromEntries(
  PIECES.map((type) => {
    const states = [SHAPES[type]];
    for (let i = 1; i < 4; i++) states.push(rotateMatrix(states[i - 1]));
    return [type, states];
  }),
) as Record<PieceType, number[][][]>;

export function shapeOf(type: PieceType, rotation: Rotation): number[][] {
  return ROTATIONS[type][rotation];
}

/** Células ocupadas pela peça no tabuleiro */
export function cells(piece: Piece): [number, number][] {
  const result: [number, number][] = [];
  shapeOf(piece.type, piece.rotation).forEach((row, dy) =>
    row.forEach((filled, dx) => filled && result.push([piece.x + dx, piece.y + dy])),
  );
  return result;
}

// #region snippet:collides
export function collides(board: Board, piece: Piece): boolean {
  return cells(piece).some(([x, y]) => x < 0 || x >= COLS || y >= ROWS || (y >= 0 && board[y][x] !== null));
}
// #endregion

/*
 * Tabelas de "wall kick" do Super Rotation System (SRS): deslocamentos testados em ordem
 * quando a rotação simples colide. Valores em (x, y) com y para cima, como na especificação.
 */
const KICKS_JLSTZ: Record<string, [number, number][]> = {
  '0>1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '1>0': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '1>2': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '2>1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '2>3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  '3>2': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '3>0': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '0>3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
};
const KICKS_I: Record<string, [number, number][]> = {
  '0>1': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '1>0': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '1>2': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
  '2>1': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '2>3': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '3>2': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '3>0': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '0>3': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
};

// #region snippet:rotate
/** Rotação com wall kicks: tenta cada deslocamento da tabela SRS até achar posição livre */
export function rotate(state: BlockState, direction: 1 | -1): BlockState {
  const piece = state.piece;
  if (!piece || state.over || piece.type === 'O') return state;
  const to = ((piece.rotation + direction + 4) % 4) as Rotation;
  const table = piece.type === 'I' ? KICKS_I : KICKS_JLSTZ;
  for (const [kx, ky] of table[`${piece.rotation}>${to}`]) {
    // y da tabela aponta para cima; no tabuleiro, y cresce para baixo
    const candidate = { ...piece, rotation: to, x: piece.x + kx, y: piece.y - ky };
    if (!collides(state.board, candidate)) return { ...state, piece: candidate };
  }
  return state;
}
// #endregion

// #region snippet:seven-bag
/** Gerador 7-bag: cada sequência de 7 peças contém as 7 formas em ordem aleatória */
export function refill(queue: readonly PieceType[], rng: Rng): PieceType[] {
  const result = [...queue];
  while (result.length <= PREVIEW) result.push(...shuffle(PIECES, rng));
  return result;
}
// #endregion

export function emptyBoard(): Board {
  return Array.from({ length: ROWS }, () => Array<PieceType | null>(COLS).fill(null));
}

function spawnPiece(type: PieceType): Piece {
  const size = SHAPES[type].length;
  return { type, rotation: 0, x: Math.floor((COLS - size) / 2), y: type === 'I' ? -1 : 0 };
}

/** Tira a próxima peça da fila; se ela já nasce colidindo, a partida termina */
function spawnNext(state: BlockState, rng: Rng): BlockState {
  const [next, ...rest] = refill(state.queue, rng);
  const piece = spawnPiece(next);
  const queue = refill(rest, rng);
  if (collides(state.board, piece)) return { ...state, piece: null, queue, over: true };
  return { ...state, piece, queue, canHold: true };
}

export function createGame(rng: Rng): BlockState {
  const base: BlockState = {
    board: emptyBoard(),
    piece: null,
    queue: refill([], rng),
    hold: null,
    canHold: true,
    score: 0,
    lines: 0,
    level: 1,
    over: false,
  };
  return spawnNext(base, rng);
}

export function move(state: BlockState, dx: number): BlockState {
  if (!state.piece || state.over) return state;
  const candidate = { ...state.piece, x: state.piece.x + dx };
  return collides(state.board, candidate) ? state : { ...state, piece: candidate };
}

// #region snippet:clear-lines
/** Remove linhas completas e insere linhas vazias no topo */
export function clearLines(board: Board): { board: Board; cleared: number } {
  const remaining = board.filter((row) => row.some((cell) => cell === null));
  const cleared = ROWS - remaining.length;
  const empty = Array.from({ length: cleared }, () => Array<PieceType | null>(COLS).fill(null));
  return { board: [...empty, ...remaining], cleared };
}
// #endregion

const LINE_POINTS = [0, 100, 300, 500, 800];

/** Fixa a peça, limpa linhas, pontua e chama a próxima */
function lock(state: BlockState, rng: Rng): BlockState {
  const piece = state.piece!;
  const pieceCells = cells(piece);
  // Peça fixada totalmente acima do topo: não há espaço para continuar
  if (pieceCells.every(([, y]) => y < 0)) return { ...state, piece: null, over: true };
  const board = state.board.map((row) => [...row]);
  for (const [x, y] of pieceCells) if (y >= 0) board[y][x] = piece.type;
  const { board: clearedBoard, cleared } = clearLines(board);
  const lines = state.lines + cleared;
  const next: BlockState = {
    ...state,
    board: clearedBoard,
    piece: null,
    lines,
    score: state.score + LINE_POINTS[cleared] * state.level,
    level: Math.floor(lines / 10) + 1,
  };
  return spawnNext(next, rng);
}

/** Linha em que a peça pararia (usada pela peça fantasma e pela queda instantânea) */
export function dropDistance(state: BlockState): number {
  if (!state.piece) return 0;
  let distance = 0;
  while (!collides(state.board, { ...state.piece, y: state.piece.y + distance + 1 })) distance++;
  return distance;
}

export function ghost(state: BlockState): Piece | null {
  return state.piece ? { ...state.piece, y: state.piece.y + dropDistance(state) } : null;
}

/** Gravidade: desce uma linha ou fixa a peça se já estiver apoiada */
export function tick(state: BlockState, rng: Rng): BlockState {
  if (!state.piece || state.over) return state;
  const candidate = { ...state.piece, y: state.piece.y + 1 };
  return collides(state.board, candidate) ? lock(state, rng) : { ...state, piece: candidate };
}

/** Queda acelerada: 1 ponto por linha */
export function softDrop(state: BlockState, rng: Rng): BlockState {
  if (!state.piece || state.over) return state;
  const candidate = { ...state.piece, y: state.piece.y + 1 };
  if (collides(state.board, candidate)) return lock(state, rng);
  return { ...state, piece: candidate, score: state.score + 1 };
}

/** Queda instantânea: 2 pontos por linha e fixação imediata */
export function hardDrop(state: BlockState, rng: Rng): BlockState {
  if (!state.piece || state.over) return state;
  const distance = dropDistance(state);
  return lock({ ...state, piece: { ...state.piece, y: state.piece.y + distance }, score: state.score + distance * 2 }, rng);
}

// #region snippet:hold
export function hold(state: BlockState, rng: Rng): BlockState {
  if (!state.piece || !state.canHold || state.over) return state;
  const current = state.piece.type;
  if (state.hold === null) {
    return { ...spawnNext({ ...state, hold: current }, rng), canHold: false };
  }
  const piece = spawnPiece(state.hold);
  if (collides(state.board, piece)) return state;
  return { ...state, piece, hold: current, canHold: false };
}
// #endregion

// #region snippet:gravity
/** Intervalo da gravidade por nível (curva usada em jogos do gênero: (0,8 − (n−1)·0,007)^(n−1) s) */
export function gravityMs(level: number): number {
  const n = Math.min(level, 20);
  return Math.max(30, Math.pow(0.8 - (n - 1) * 0.007, n - 1) * 1000);
}
// #endregion
