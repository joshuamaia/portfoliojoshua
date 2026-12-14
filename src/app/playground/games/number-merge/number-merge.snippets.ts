// Arquivo gerado por scripts/generate-snippets.mjs a partir dos marcadores
// "#region snippet:<id>" do código-fonte. Não editar manualmente.

export const SNIPPETS: Record<string, { file: string; code: string }> = {
  "spawn": {
    "file": "src/app/playground/games/number-merge/number-merge.logic.ts",
    "code": "/** Nova peça (90% \"2\", 10% \"4\") numa casa vazia sorteada */\nexport function spawn(state: MergeState, rng: Rng): MergeState {\n  const grid = toGrid(state.tiles);\n  const empty: [number, number][] = [];\n  grid.forEach((row, r) => row.forEach((v, c) => v === 0 && empty.push([r, c])));\n  if (!empty.length) return state;\n  const [row, col] = empty[randomInt(rng, empty.length)];\n  const tile: Tile = { id: state.nextId, value: rng() < 0.9 ? 2 : 4, row, col, fresh: true };\n  return { ...state, tiles: [...state.tiles, tile], nextId: state.nextId + 1 };\n}"
  },
  "merge-line": {
    "file": "src/app/playground/games/number-merge/number-merge.logic.ts",
    "code": "/**\n * Compacta uma linha na direção do movimento. Cada peça combina no máximo uma vez:\n * [2, 2, 2, 2] → [4, 4] (e não [8]); [4, 4, 8] → [8, 8].\n */\nexport function mergeLine(line: readonly Tile[], nextId: number) {\n  const result: Tile[] = [];\n  /** Peças absorvidas e a posição (na linha) da peça em que se transformaram */\n  const consumed: { tile: Tile; index: number }[] = [];\n  let gained = 0;\n  for (const tile of line) {\n    const last = result[result.length - 1];\n    if (last && !last.merged && last.value === tile.value) {\n      result[result.length - 1] = { ...last, id: nextId++, value: last.value * 2, merged: true };\n      consumed.push({ tile: last, index: result.length - 1 }, { tile, index: result.length - 1 });\n      gained += last.value * 2;\n    } else {\n      result.push({ ...tile, merged: false, fresh: false });\n    }\n  }\n  return { result, consumed, gained, nextId };\n}"
  },
  "move": {
    "file": "src/app/playground/games/number-merge/number-merge.logic.ts",
    "code": "export function move(state: MergeState, direction: Direction, rng: Rng): { state: MergeState; moved: boolean } {\n  if (state.over) return { state, moved: false };\n  const byCell = new Map(state.tiles.map((t) => [t.row * SIZE + t.col, t]));\n  let nextId = state.nextId;\n  let gained = 0;\n  let moved = false;\n  const tiles: Tile[] = [];\n  const consumed: Tile[] = [];\n\n  for (const cells of lines(direction)) {\n    const line = cells.map(([r, c]) => byCell.get(r * SIZE + c)).filter((t): t is Tile => !!t);\n    const merged = mergeLine(line, nextId);\n    nextId = merged.nextId;\n    gained += merged.gained;\n    merged.result.forEach((tile, index) => {\n      const [row, col] = cells[index];\n      if (tile.merged || tile.row !== row || tile.col !== col) moved = true;\n      tiles.push({ ...tile, row, col });\n    });\n    // Peças absorvidas deslizam até a casa da peça combinada antes de sumir\n    for (const { tile, index } of merged.consumed) {\n      const [row, col] = cells[index];\n      consumed.push({ ...tile, row, col });\n    }\n  }\n\n  if (!moved) return { state, moved: false };\n  const next = spawn({ ...state, tiles, consumed, nextId, score: state.score + gained }, rng);\n  const reached = state.reached || next.tiles.some((t) => t.value >= GOAL);\n  return { state: { ...next, reached, over: !canMove(next.tiles) }, moved: true };\n}"
  },
  "can-move": {
    "file": "src/app/playground/games/number-merge/number-merge.logic.ts",
    "code": "/** Ainda há jogada se existir casa vazia ou duas peças vizinhas iguais */\nexport function canMove(tiles: readonly Tile[]): boolean {\n  const grid = toGrid(tiles);\n  for (let r = 0; r < SIZE; r++) {\n    for (let c = 0; c < SIZE; c++) {\n      const v = grid[r][c];\n      if (v === 0) return true;\n      if (c + 1 < SIZE && grid[r][c + 1] === v) return true;\n      if (r + 1 < SIZE && grid[r + 1][c] === v) return true;\n    }\n  }\n  return false;\n}"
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
