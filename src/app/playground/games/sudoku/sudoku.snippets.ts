// Arquivo gerado por scripts/generate-snippets.mjs a partir dos marcadores
// "#region snippet:<id>" do código-fonte. Não editar manualmente.

export const SNIPPETS: Record<string, { file: string; code: string }> = {
  "backtracking": {
    "file": "src/app/playground/games/sudoku/sudoku.logic.ts",
    "code": "/**\n * Backtracking com heurística MRV (casa com menos candidatos primeiro).\n * Conta soluções até `limit`: com limit = 2 basta para provar unicidade.\n */\nexport function countSolutions(grid: Grid, limit = 2): number {\n  const work = [...grid];\n  let count = 0;\n  const search = (): boolean => {\n    let best = -1;\n    let bestMask = 0;\n    let bestCount = 10;\n    for (let i = 0; i < 81; i++) {\n      if (work[i]) continue;\n      const mask = candidates(work, i);\n      const n = popcount(mask);\n      if (n === 0) return false; // beco sem saída: volta\n      if (n < bestCount) {\n        best = i;\n        bestMask = mask;\n        bestCount = n;\n        if (n === 1) break;\n      }\n    }\n    if (best === -1) return ++count >= limit; // grade completa = uma solução\n    for (const digit of digitsOf(bestMask)) {\n      work[best] = digit;\n      if (search()) return true;\n    }\n    work[best] = 0;\n    return false;\n  };\n  search();\n  return count;\n}\n\n/** Preenche uma grade completa válida, com dígitos em ordem aleatória */\nexport function solvedGrid(rng: Rng): Grid {\n  const grid: Grid = Array(81).fill(0);\n  const fill = (index: number): boolean => {\n    if (index === 81) return true;\n    const mask = candidates(grid, index);\n    for (const digit of shuffle(digitsOf(mask), rng)) {\n      grid[index] = digit;\n      if (fill(index + 1)) return true;\n    }\n    grid[index] = 0;\n    return false;\n  };\n  fill(0);\n  return grid;\n}"
  },
  "grade": {
    "file": "src/app/playground/games/sudoku/sudoku.logic.ts",
    "code": "/**\n * Resolvedor lógico usado para classificar a dificuldade pelas técnicas exigidas:\n * 1 = singles (nus e ocultos); 2 = candidatos bloqueados e pares nus;\n * 3 = pares ocultos e X-Wing; 4 = exige técnicas além dessas (tentativa e erro).\n */\nexport function grade(puzzle: Grid): number {\n  const grid = [...puzzle];\n  const cand = grid.map((v, i) => (v ? 0 : candidates(grid, i)));\n  let hardest = 1;\n\n  const place = (i: number, digit: number) => {\n    grid[i] = digit;\n    cand[i] = 0;\n    for (const p of PEERS[i]) cand[p] &= ~bit(digit);\n  };\n\n  while (grid.includes(0)) {\n    if (singles(grid, cand, place)) continue;\n    if (lockedCandidates(cand) || nakedPairs(cand)) {\n      hardest = Math.max(hardest, 2);\n      continue;\n    }\n    if (hiddenPairs(cand) || xWing(cand)) {\n      hardest = Math.max(hardest, 3);\n      continue;\n    }\n    return 4;\n  }\n  return hardest;\n}"
  },
  "generate": {
    "file": "src/app/playground/games/sudoku/sudoku.logic.ts",
    "code": "/**\n * Gera um desafio com solução única: cria uma grade completa, remove casas em ordem\n * aleatória desde que a unicidade se mantenha e classifica pelo resolvedor lógico.\n * Repete até obter a dificuldade pedida (por isso roda num Web Worker).\n */\nexport function generate(level: Level, rng: Rng, maxAttempts = 400): Puzzle {\n  const target = TARGET[level];\n  let fallback: Puzzle | null = null;\n  for (let attempt = 0; attempt < maxAttempts; attempt++) {\n    const solution = solvedGrid(rng);\n    const puzzle = [...solution];\n    let clues = 81;\n    for (const i of shuffle(Array.from({ length: 81 }, (_, k) => k), rng)) {\n      if (clues <= target.minClues) break;\n      const value = puzzle[i];\n      puzzle[i] = 0;\n      if (countSolutions(puzzle, 2) !== 1) puzzle[i] = value; // perderia a unicidade\n      else clues--;\n    }\n    const g = grade(puzzle);\n    const candidate = { puzzle, solution, level, grade: g, clues };\n    if (target.grades.includes(g)) return candidate;\n    // Guarda o mais próximo do alvo caso as tentativas acabem\n    if (!fallback || Math.abs(g - target.grades[0]) < Math.abs(fallback.grade - target.grades[0])) fallback = candidate;\n  }\n  return fallback!;\n}"
  },
  "conflicts": {
    "file": "src/app/playground/games/sudoku/sudoku.logic.ts",
    "code": "/** Casas cujo valor se repete na mesma linha, coluna ou região */\nexport function conflicts(grid: Grid): Set<number> {\n  const result = new Set<number>();\n  for (const unit of UNITS) {\n    const seen = new Map<number, number>();\n    for (const i of unit) {\n      const v = grid[i];\n      if (!v) continue;\n      if (seen.has(v)) {\n        result.add(i);\n        result.add(seen.get(v)!);\n      } else seen.set(v, i);\n    }\n  }\n  return result;\n}"
  },
  "enter-digit": {
    "file": "src/app/playground/games/sudoku/sudoku.play.ts",
    "code": "/**\n * Coloca um dígito. Valores diferentes da solução contam como erro; ao acertar,\n * o dígito sai das anotações das casas relacionadas (linha, coluna e região).\n */\nexport function enterDigit(state: PlayState, index: number, digit: number): PlayState {\n  if (locked(state, index) || state.values[index] === digit) return state;\n  const values = [...state.values];\n  values[index] = digit;\n  const notes = [...state.notes];\n  notes[index] = 0;\n  const correct = state.puzzle.solution[index] === digit;\n  if (correct) for (const p of PEERS[index]) notes[p] &= ~(1 << (digit - 1));\n  const won = isComplete(values, state.puzzle.solution);\n  return { ...state, values, notes, errors: state.errors + (correct ? 0 : 1), won };\n}"
  },
  "worker": {
    "file": "src/app/playground/games/sudoku/sudoku.worker.ts",
    "code": "/** Gera desafios fora da thread principal: a interface continua responsiva */\naddEventListener('message', ({ data }: MessageEvent<GenerateRequest>) => {\n  const puzzle = generate(data.level, seededRng(data.seed));\n  postMessage({ id: data.id, puzzle } satisfies GenerateResponse);\n});"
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
