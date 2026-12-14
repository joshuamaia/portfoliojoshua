/**
 * Aleatoriedade injetável: os jogos recebem um Rng em vez de chamar Math.random
 * diretamente, o que permite testes determinísticos com uma semente fixa.
 */
export type Rng = () => number;

export const mathRng: Rng = () => Math.random();

// #region snippet:seeded-random
/**
 * Gerador pseudoaleatório Mulberry32 (rápido, 32 bits, reproduzível pela semente).
 * O estado é um único inteiro: pode ser salvo e restaurado (ex.: ao mover o treino para um Web Worker).
 */
export class Mulberry32 {
  state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
}
// #endregion

export function seededRng(seed: number): Rng {
  const generator = new Mulberry32(seed);
  return () => generator.next();
}

/** Inteiro uniforme em [0, max) */
export function randomInt(rng: Rng, max: number): number {
  return Math.floor(rng() * max);
}

export function pick<T>(items: readonly T[], rng: Rng): T {
  return items[randomInt(rng, items.length)];
}

// #region snippet:fisher-yates
/** Embaralhamento Fisher-Yates: O(n), cada permutação com a mesma probabilidade */
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(rng, i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
// #endregion
