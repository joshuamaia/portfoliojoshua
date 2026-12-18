export const CLASSES = { lower: 'abcdefghijklmnopqrstuvwxyz', upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', digits: '0123456789', symbols: '!@#$%&*-_=+?' } as const;
export type ClassId = keyof typeof CLASSES;
export const CLASS_IDS = Object.keys(CLASSES) as ClassId[];

/** Senhas de exemplo, criadas para o laboratório. Nenhuma senha do visitante é pedida */
export const SAMPLES = ['123456', 'Exemplo@2026', 'girassol', 'trovao-lilas-ponte-76'] as const;

// #region snippet:entropy
/** Sorteio sem viés: descarta os valores que não dividem igualmente o alfabeto */
export function randomPassword(length: number, classes: readonly ClassId[], random: (n: number) => Uint8Array): string {
  const pool = (classes.length ? classes : (['lower'] as const)).map((c) => CLASSES[c]).join('');
  const limit = 256 - (256 % pool.length);
  let out = '';
  while (out.length < length) for (const b of random(length)) if (b < limit && out.length < length) out += pool[b % pool.length];
  return out;
}

/** Entropia máxima, em bits: só vale se cada caractere foi sorteado */
export function maxEntropy(password: string): number {
  const pool = CLASS_IDS.filter((c) => [...password].some((ch) => CLASSES[c].includes(ch))).reduce((s, c) => s + CLASSES[c].length, 0);
  return pool ? password.length * Math.log2(pool) : 0;
}

/** Tempo médio para achar a senha testando metade do espaço */
export const crackSeconds = (bits: number, guessesPerSecond: number): number => 2 ** (bits - 1) / guessesPerSecond;
// #endregion
