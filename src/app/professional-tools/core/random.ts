/**
 * Geradores aleatórios. Com semente: sfc32 alimentado por cyrb128 (reprodutível, NÃO criptográfico,
 * adequado para dados de teste). Sem semente: crypto.getRandomValues (para segredos e senhas).
 */

export interface Rng {
  /** [0, 1) */
  next(): number;
  int(min: number, max: number): number;
  pick<T>(list: readonly T[]): T;
  bool(p?: number): boolean;
}

/** Hash de string em 4 palavras de 32 bits (cyrb128, domínio público) */
export function cyrb128(str: string): [number, number, number, number] {
  let h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762;
  for (let i = 0; i < str.length; i++) {
    const k = str.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  h1 ^= h2 ^ h3 ^ h4;
  h2 ^= h1;
  h3 ^= h1;
  h4 ^= h1;
  return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0];
}

function wrap(next: () => number): Rng {
  return {
    next,
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    pick: <T>(list: readonly T[]) => list[Math.floor(next() * list.length)],
    bool: (p = 0.5) => next() < p,
  };
}

export function seededRng(seed: string): Rng {
  let [a, b, c, d] = cyrb128(seed);
  const next = () => {
    a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
    let t = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    t = (t + d) | 0;
    c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
  // descarta as primeiras saídas (mistura do estado inicial)
  for (let i = 0; i < 15; i++) next();
  return wrap(next);
}

/** RNG criptográfico (sem viés via rejeição em int) */
export function cryptoRng(): Rng {
  const buf = new Uint32Array(64);
  let pos = buf.length;
  const u32 = () => {
    if (pos >= buf.length) {
      crypto.getRandomValues(buf);
      pos = 0;
    }
    return buf[pos++];
  };
  const next = () => u32() / 4294967296;
  return {
    next,
    int: (min, max) => min + uniform(max - min + 1, u32),
    pick: <T>(list: readonly T[]) => list[uniform(list.length, u32)],
    bool: (p = 0.5) => next() < p,
  };
}

/** Inteiro uniforme em [0, n) sem viés de módulo */
function uniform(n: number, u32: () => number): number {
  if (n <= 1) return 0;
  const limit = 4294967296 - (4294967296 % n);
  let x: number;
  do x = u32();
  while (x >= limit);
  return x % n;
}

export function randomSeed(): string {
  const b = new Uint8Array(6);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}

/** UUID v4 a partir de um Rng (com semente → reprodutível; não usar como identificador secreto) */
export function uuidV4(rng: Rng): string {
  const h = Array.from({ length: 16 }, () => rng.int(0, 255));
  h[6] = (h[6] & 0x0f) | 0x40;
  h[8] = (h[8] & 0x3f) | 0x80;
  const s = h.map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`;
}
