// Arquivo gerado por scripts/generate-snippets.mjs a partir dos marcadores
// "#region snippet:<id>" do código-fonte. Não editar manualmente.

export const SNIPPETS: Record<string, { file: string; code: string }> = {
  "neighbours": {
    "file": "src/app/playground/games/minesweeper/minesweeper.logic.ts",
    "code": "/** Índices das até 8 casas vizinhas */\nexport function neighbours(index: number, rows: number, cols: number): number[] {\n  const row = Math.floor(index / cols);\n  const col = index % cols;\n  const result: number[] = [];\n  for (let dr = -1; dr <= 1; dr++) {\n    for (let dc = -1; dc <= 1; dc++) {\n      if (dr === 0 && dc === 0) continue;\n      const r = row + dr;\n      const c = col + dc;\n      if (r >= 0 && r < rows && c >= 0 && c < cols) result.push(r * cols + c);\n    }\n  }\n  return result;\n}"
  },
  "place-mines": {
    "file": "src/app/playground/games/minesweeper/minesweeper.logic.ts",
    "code": "/**\n * Distribui as minas depois do primeiro clique, nunca na casa clicada nem nas vizinhas\n * (quando há espaço), garantindo um primeiro clique seguro que abre uma área.\n */\nexport function placeMines(state: MinesState, safeIndex: number, rng: Rng): MinesState {\n  const { rows, cols, mines } = state;\n  const area = new Set([safeIndex, ...neighbours(safeIndex, rows, cols)]);\n  const total = rows * cols;\n  const excluded = total - area.size >= mines ? area : new Set([safeIndex]);\n  const candidates = Array.from({ length: total }, (_, i) => i).filter((i) => !excluded.has(i));\n  const mineSet = new Set(shuffle(candidates, rng).slice(0, mines));\n\n  const cells = state.cells.map((cell, i) => ({\n    ...cell,\n    mine: mineSet.has(i),\n    adjacent: neighbours(i, rows, cols).filter((n) => mineSet.has(n)).length,\n  }));\n  return { ...state, cells, status: 'playing' };\n}"
  },
  "flood-fill": {
    "file": "src/app/playground/games/minesweeper/minesweeper.logic.ts",
    "code": "/**\n * Revela a casa e, se ela não tiver minas vizinhas, expande pela vizinhança com\n * busca em largura (fila) — iterativa, sem risco de estouro da pilha de recursão.\n */\nexport function floodReveal(cells: Cell[], start: number, rows: number, cols: number): number {\n  let opened = 0;\n  const queue = [start];\n  for (let head = 0; head < queue.length; head++) {\n    const index = queue[head];\n    const cell = cells[index];\n    if (cell.revealed || cell.flagged || cell.mine) continue;\n    cells[index] = { ...cell, revealed: true };\n    opened++;\n    if (cell.adjacent === 0) {\n      for (const n of neighbours(index, rows, cols)) if (!cells[n].revealed) queue.push(n);\n    }\n  }\n  return opened;\n}"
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
