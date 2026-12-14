// Arquivo gerado por scripts/generate-snippets.mjs a partir dos marcadores
// "#region snippet:<id>" do código-fonte. Não editar manualmente.

export const SNIPPETS: Record<string, { file: string; code: string }> = {
  "winner": {
    "file": "src/app/playground/games/tic-tac-toe/tic-tac-toe.logic.ts",
    "code": "export function findWinner(board: Board): Win | null {\n  for (const line of LINES) {\n    const [a, b, c] = line;\n    const player = board[a];\n    if (player && player === board[b] && player === board[c]) return { player, line };\n  }\n  return null;\n}"
  },
  "minimax": {
    "file": "src/app/playground/games/tic-tac-toe/tic-tac-toe.logic.ts",
    "code": "/**\n * Minimax com poda alfa-beta. Pontua do ponto de vista de `ai`:\n * vitória = 10 - profundidade (vencer rápido vale mais), derrota = profundidade - 10, empate = 0.\n */\nexport function minimax(board: Board, toMove: Player, ai: Player, depth = 0, alpha = -Infinity, beta = Infinity): number {\n  const win = findWinner(board);\n  if (win) return win.player === ai ? 10 - depth : depth - 10;\n  const moves = availableMoves(board);\n  if (moves.length === 0) return 0;\n\n  const maximizing = toMove === ai;\n  let best = maximizing ? -Infinity : Infinity;\n  for (const move of moves) {\n    const next = board.map((cell, i) => (i === move ? toMove : cell));\n    const score = minimax(next, other(toMove), ai, depth + 1, alpha, beta);\n    if (maximizing) {\n      best = Math.max(best, score);\n      alpha = Math.max(alpha, score);\n    } else {\n      best = Math.min(best, score);\n      beta = Math.min(beta, score);\n    }\n    if (beta <= alpha) break; // o adversário nunca permitiria este ramo\n  }\n  return best;\n}\n\n/** Todas as jogadas com a melhor pontuação Minimax (o sorteio entre elas varia as partidas) */\nexport function bestMoves(board: Board, ai: Player): number[] {\n  let bestScore = -Infinity;\n  let best: number[] = [];\n  for (const move of availableMoves(board)) {\n    const next = board.map((cell, i) => (i === move ? ai : cell));\n    const score = minimax(next, other(ai), ai, 1);\n    if (score > bestScore) {\n      bestScore = score;\n      best = [move];\n    } else if (score === bestScore) {\n      best.push(move);\n    }\n  }\n  return best;\n}"
  },
  "choose-move": {
    "file": "src/app/playground/games/tic-tac-toe/tic-tac-toe.logic.ts",
    "code": "export function chooseMove(board: Board, ai: Player, level: Level, rng: Rng): number {\n  const moves = availableMoves(board);\n  if (moves.length === 0) throw new Error('Não há jogadas disponíveis');\n  switch (level) {\n    case 'easy':\n      return pick(moves, rng);\n    case 'medium': {\n      // Estratégia intermediária: vence ou bloqueia quando possível; no resto,\n      // metade das vezes joga de forma ótima e metade aleatoriamente.\n      const win = winningMove(board, ai);\n      if (win !== null) return win;\n      const block = winningMove(board, other(ai));\n      if (block !== null) return block;\n      return rng() < 0.5 ? pick(bestMoves(board, ai), rng) : pick(moves, rng);\n    }\n    case 'hard':\n      return pick(bestMoves(board, ai), rng);\n  }\n}"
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
