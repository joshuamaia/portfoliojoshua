// Arquivo gerado por scripts/generate-snippets.mjs a partir dos marcadores
// "#region snippet:<id>" do código-fonte. Não editar manualmente.

export const SNIPPETS: Record<string, { file: string; code: string }> = {
  "deal": {
    "file": "src/app/playground/games/memory/memory.logic.ts",
    "code": "/** Cria os pares e embaralha com Fisher-Yates (core/random.ts) */\nexport function deal(pairs: number, rng: Rng, symbolCount = pairs): MemoryState {\n  const symbols = shuffle(Array.from({ length: symbolCount }, (_, i) => i), rng).slice(0, pairs);\n  const deck = shuffle([...symbols, ...symbols], rng);\n  return {\n    cards: deck.map((symbol, id) => ({ id, symbol, faceUp: false, matched: false })),\n    open: [],\n    attempts: 0,\n    pairs: 0,\n  };\n}"
  },
  "flip": {
    "file": "src/app/playground/games/memory/memory.logic.ts",
    "code": "/**\n * Vira uma carta. Com duas cartas abertas o tabuleiro fica \"travado\" até\n * hideMismatch() — o componente chama essa função depois da animação.\n */\nexport function flip(state: MemoryState, index: number): { state: MemoryState; result: FlipResult } {\n  const card = state.cards[index];\n  if (!card || card.faceUp || card.matched || state.open.length >= 2) return { state, result: 'ignored' };\n\n  const cards = state.cards.map((c, i) => (i === index ? { ...c, faceUp: true } : c));\n  if (state.open.length === 0) return { state: { ...state, cards, open: [index] }, result: 'first' };\n\n  const first = state.open[0];\n  const attempts = state.attempts + 1;\n  if (cards[first].symbol === card.symbol) {\n    const matched = cards.map((c, i) => (i === first || i === index ? { ...c, matched: true } : c));\n    return { state: { cards: matched, open: [], attempts, pairs: state.pairs + 1 }, result: 'match' };\n  }\n  return { state: { ...state, cards, open: [first, index], attempts }, result: 'mismatch' };\n}\n\n/** Desvira o par incorreto e libera o tabuleiro */\nexport function hideMismatch(state: MemoryState): MemoryState {\n  if (state.open.length < 2) return state;\n  const open = new Set(state.open);\n  return { ...state, cards: state.cards.map((c, i) => (open.has(i) ? { ...c, faceUp: false } : c)), open: [] };\n}"
  },
  "score": {
    "file": "src/app/playground/games/memory/memory.logic.ts",
    "code": "/**\n * Pontuação: 100 por par, menos 15 por tentativa errada e 1 por segundo,\n * multiplicada pelo tamanho do tabuleiro (tabuleiros maiores valem mais). Mínimo de 10 por par.\n */\nexport function score(pairs: number, attempts: number, elapsedMs: number): number {\n  const misses = Math.max(0, attempts - pairs);\n  const seconds = Math.floor(elapsedMs / 1000);\n  const raw = pairs * 100 - misses * 15 - seconds;\n  return Math.max(pairs * 10, Math.round(raw * (pairs / 6)));\n}"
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
