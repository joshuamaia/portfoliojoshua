/**
 * Tipos de tile e suas propriedades. O mapa guarda um byte por célula (Uint8Array);
 * as propriedades ficam em tabelas indexadas pelo código, consultadas em O(1).
 */
export const enum Tile {
  Empty = 0,
  Ground = 1,
  Brick = 2,
  CoinBlock = 3,
  UsedBlock = 4,
  OneWay = 5,
  Spikes = 6,
  Lava = 7,
  Ice = 8,
  Door = 9,
  Lever = 10,
  ToggleA = 11,
  ToggleB = 12,
  Crumble = 13,
  Coin = 14,
  Checkpoint = 15,
  Exit = 16,
  WindRight = 17,
  WindLeft = 18,
  Fire = 19,
  ShieldBlock = 20,
  JumpBlock = 21,
  SpeedBlock = 22,
  StarBlock = 23,
  /** Piso rúnico: sólido até a fase 2 do chefe final, quando vira lava */
  Rune = 24,
  LeverOn = 25,
  CheckpointOn = 26,
  /** Desmoronado (temporariamente vazio) */
  Crumbled = 27,
  Stone = 28,
}

export const TILE_COUNT = 29;

export type PowerUpKind = 'shield' | 'superJump' | 'speed' | 'invincibility';

/** Caractere usado nas fases escritas à mão → código do tile */
export const TILE_CHARS: Readonly<Record<string, Tile>> = {
  '.': Tile.Empty,
  '#': Tile.Ground,
  B: Tile.Brick,
  '?': Tile.CoinBlock,
  '=': Tile.OneWay,
  '^': Tile.Spikes,
  L: Tile.Lava,
  I: Tile.Ice,
  D: Tile.Door,
  K: Tile.Lever,
  X: Tile.ToggleA,
  Y: Tile.ToggleB,
  T: Tile.Crumble,
  o: Tile.Coin,
  C: Tile.Checkpoint,
  E: Tile.Exit,
  '>': Tile.WindRight,
  '<': Tile.WindLeft,
  F: Tile.Fire,
  '1': Tile.ShieldBlock,
  '2': Tile.JumpBlock,
  '3': Tile.SpeedBlock,
  '4': Tile.StarBlock,
  R: Tile.Rune,
  '%': Tile.Stone,
};

const SOLID = new Uint8Array(TILE_COUNT);
for (const t of [
  Tile.Ground,
  Tile.Brick,
  Tile.CoinBlock,
  Tile.UsedBlock,
  Tile.Ice,
  Tile.Door,
  Tile.Crumble,
  Tile.ShieldBlock,
  Tile.JumpBlock,
  Tile.SpeedBlock,
  Tile.StarBlock,
  Tile.Rune,
  Tile.Stone,
  Tile.Fire,
])
  SOLID[t] = 1;

export function isSolidTile(t: Tile): boolean {
  return SOLID[t] === 1;
}

export const POWER_BLOCKS: Readonly<Partial<Record<Tile, PowerUpKind>>> = {
  [Tile.ShieldBlock]: 'shield',
  [Tile.JumpBlock]: 'superJump',
  [Tile.SpeedBlock]: 'speed',
  [Tile.StarBlock]: 'invincibility',
};

/** Tiles que causam dano imediato ao tocar (o jato de fogo só quando ativo, tratado no mundo) */
export function isHazardTile(t: Tile): boolean {
  return t === Tile.Spikes || t === Tile.Lava;
}

export function isWindTile(t: Tile): number {
  return t === Tile.WindRight ? 1 : t === Tile.WindLeft ? -1 : 0;
}
