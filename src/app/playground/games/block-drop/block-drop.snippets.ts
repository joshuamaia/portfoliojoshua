// Arquivo gerado por scripts/generate-snippets.mjs a partir dos marcadores
// "#region snippet:<id>" do código-fonte. Não editar manualmente.

export const SNIPPETS: Record<string, { file: string; code: string }> = {
  "rotate-matrix": {
    "file": "src/app/playground/games/block-drop/block-drop.logic.ts",
    "code": "/** Rotação horária de uma matriz quadrada: (linha, coluna) → (coluna, n - 1 - linha) */\nexport function rotateMatrix(matrix: readonly (readonly number[])[]): number[][] {\n  const n = matrix.length;\n  return Array.from({ length: n }, (_, row) => Array.from({ length: n }, (_, col) => matrix[n - 1 - col][row]));\n}"
  },
  "collides": {
    "file": "src/app/playground/games/block-drop/block-drop.logic.ts",
    "code": "export function collides(board: Board, piece: Piece): boolean {\n  return cells(piece).some(([x, y]) => x < 0 || x >= COLS || y >= ROWS || (y >= 0 && board[y][x] !== null));\n}"
  },
  "rotate": {
    "file": "src/app/playground/games/block-drop/block-drop.logic.ts",
    "code": "/** Rotação com wall kicks: tenta cada deslocamento da tabela SRS até achar posição livre */\nexport function rotate(state: BlockState, direction: 1 | -1): BlockState {\n  const piece = state.piece;\n  if (!piece || state.over || piece.type === 'O') return state;\n  const to = ((piece.rotation + direction + 4) % 4) as Rotation;\n  const table = piece.type === 'I' ? KICKS_I : KICKS_JLSTZ;\n  for (const [kx, ky] of table[`${piece.rotation}>${to}`]) {\n    // y da tabela aponta para cima; no tabuleiro, y cresce para baixo\n    const candidate = { ...piece, rotation: to, x: piece.x + kx, y: piece.y - ky };\n    if (!collides(state.board, candidate)) return { ...state, piece: candidate };\n  }\n  return state;\n}"
  },
  "seven-bag": {
    "file": "src/app/playground/games/block-drop/block-drop.logic.ts",
    "code": "/** Gerador 7-bag: cada sequência de 7 peças contém as 7 formas em ordem aleatória */\nexport function refill(queue: readonly PieceType[], rng: Rng): PieceType[] {\n  const result = [...queue];\n  while (result.length <= PREVIEW) result.push(...shuffle(PIECES, rng));\n  return result;\n}"
  },
  "clear-lines": {
    "file": "src/app/playground/games/block-drop/block-drop.logic.ts",
    "code": "/** Remove linhas completas e insere linhas vazias no topo */\nexport function clearLines(board: Board): { board: Board; cleared: number } {\n  const remaining = board.filter((row) => row.some((cell) => cell === null));\n  const cleared = ROWS - remaining.length;\n  const empty = Array.from({ length: cleared }, () => Array<PieceType | null>(COLS).fill(null));\n  return { board: [...empty, ...remaining], cleared };\n}"
  },
  "hold": {
    "file": "src/app/playground/games/block-drop/block-drop.logic.ts",
    "code": "export function hold(state: BlockState, rng: Rng): BlockState {\n  if (!state.piece || !state.canHold || state.over) return state;\n  const current = state.piece.type;\n  if (state.hold === null) {\n    return { ...spawnNext({ ...state, hold: current }, rng), canHold: false };\n  }\n  const piece = spawnPiece(state.hold);\n  if (collides(state.board, piece)) return state;\n  return { ...state, piece, hold: current, canHold: false };\n}"
  },
  "gravity": {
    "file": "src/app/playground/games/block-drop/block-drop.logic.ts",
    "code": "/** Intervalo da gravidade por nível (curva usada em jogos do gênero: (0,8 − (n−1)·0,007)^(n−1) s) */\nexport function gravityMs(level: number): number {\n  const n = Math.min(level, 20);\n  return Math.max(30, Math.pow(0.8 - (n - 1) * 0.007, n - 1) * 1000);\n}"
  },
  "game-loop": {
    "file": "src/app/playground/core/game-loop.ts",
    "code": "private tick(now: number): void {\n  const step = Math.max(16, this.interval());\n  this.accumulator = Math.min(this.accumulator + (now - this.last), step * 5);\n  this.last = now;\n  while (this.accumulator >= step && this.running) {\n    this.accumulator -= step;\n    this.update();\n    this.dirty = true;\n  }\n  if (this.dirty) {\n    this.dirty = false;\n    this.render();\n  }\n  if (this.running) this.frame = this.scheduler.requestAnimationFrame((t) => this.tick(t));\n}"
  },
  "seeded-random": {
    "file": "src/app/playground/core/random.ts",
    "code": "/**\n * Gerador pseudoaleatório Mulberry32 (rápido, 32 bits, reproduzível pela semente).\n * O estado é um único inteiro: pode ser salvo e restaurado (ex.: ao mover o treino para um Web Worker).\n */\nexport class Mulberry32 {\n  state: number;\n\n  constructor(seed: number) {\n    this.state = seed >>> 0;\n  }\n\n  next(): number {\n    this.state = (this.state + 0x6d2b79f5) >>> 0;\n    let t = this.state;\n    t = Math.imul(t ^ (t >>> 15), t | 1);\n    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);\n    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;\n  }\n}"
  },
  "fisher-yates": {
    "file": "src/app/playground/core/random.ts",
    "code": "/** Embaralhamento Fisher-Yates: O(n), cada permutação com a mesma probabilidade */\nexport function shuffle<T>(items: readonly T[], rng: Rng): T[] {\n  const result = [...items];\n  for (let i = result.length - 1; i > 0; i--) {\n    const j = randomInt(rng, i + 1);\n    [result[i], result[j]] = [result[j], result[i]];\n  }\n  return result;\n}"
  }
};
