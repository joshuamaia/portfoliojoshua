// Arquivo gerado por scripts/generate-snippets.mjs a partir dos marcadores
// "#region snippet:<id>" do código-fonte. Não editar manualmente.

export const SNIPPETS: Record<string, { file: string; code: string }> = {
  "spawn-food": {
    "file": "src/app/playground/games/snake/snake.logic.ts",
    "code": "/** Sorteia o alimento entre as casas livres: nunca cai sobre a cobra e não depende de tentativas */\nexport function spawnFood(cols: number, rows: number, snake: readonly Point[], rng: Rng): Point | null {\n  const occupied = new Set(snake.map(key));\n  const free: Point[] = [];\n  for (let y = 0; y < rows; y++) {\n    for (let x = 0; x < cols; x++) if (!occupied.has(key({ x, y }))) free.push({ x, y });\n  }\n  return free.length ? free[randomInt(rng, free.length)] : null;\n}"
  },
  "queue-direction": {
    "file": "src/app/playground/games/snake/snake.logic.ts",
    "code": "/** Enfileira uma direção, recusando inversões de 180° e repetições */\nexport function queueDirection(state: SnakeState, direction: Direction): SnakeState {\n  const last = state.queue.length ? state.queue[state.queue.length - 1] : state.direction;\n  if (direction === last || direction === opposite(last) || state.queue.length >= 2) return state;\n  return { ...state, queue: [...state.queue, direction] };\n}"
  },
  "step": {
    "file": "src/app/playground/games/snake/snake.logic.ts",
    "code": "/** Um tick do game loop: move, detecta colisões e trata o alimento */\nexport function step(state: SnakeState, rng: Rng, points = 10): SnakeState {\n  if (!state.alive || state.won) return state;\n  const [direction = state.direction, ...queue] = state.queue;\n  const { dx, dy } = delta(direction);\n  const head = { x: state.snake[0].x + dx, y: state.snake[0].y + dy };\n  const eats = state.food !== null && head.x === state.food.x && head.y === state.food.y;\n\n  // A cauda sai do lugar no mesmo tick, a não ser que a cobra cresça\n  const body = eats ? state.snake : state.snake.slice(0, -1);\n  const hitsWall = head.x < 0 || head.y < 0 || head.x >= state.cols || head.y >= state.rows;\n  const hitsSelf = body.some((p) => p.x === head.x && p.y === head.y);\n  if (hitsWall || hitsSelf) return { ...state, direction, queue, alive: false };\n\n  const snake = [head, ...body];\n  if (!eats) return { ...state, snake, direction, queue };\n  const food = spawnFood(state.cols, state.rows, snake, rng);\n  return {\n    ...state,\n    snake,\n    direction,\n    queue,\n    food,\n    score: state.score + points,\n    eaten: state.eaten + 1,\n    won: food === null,\n  };\n}"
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
