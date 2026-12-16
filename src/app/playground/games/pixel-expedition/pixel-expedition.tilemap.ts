import { CHUNK_COLS, TILE } from './pixel-expedition.config';
import { Tile, isSolidTile } from './pixel-expedition.tiles';

export const enum Solidity {
  None = 0,
  Solid = 1,
  /** Atravessável por baixo e pelos lados; sólida só para quem cai sobre ela */
  OneWay = 2,
}

/** Mapa de tiles: um byte por célula */
export interface TileMap {
  readonly cols: number;
  readonly rows: number;
  get(col: number, row: number): Tile;
  set(col: number, row: number, tile: Tile): void;
}

/** Fase escrita à mão: grade fixa */
export class GridMap implements TileMap {
  readonly data: Uint8Array;

  constructor(
    readonly cols: number,
    readonly rows: number,
    data?: Uint8Array,
  ) {
    this.data = data ?? new Uint8Array(cols * rows);
  }

  get(col: number, row: number): Tile {
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return Tile.Empty;
    return this.data[row * this.cols + col] as Tile;
  }

  set(col: number, row: number, tile: Tile): void {
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return;
    this.data[row * this.cols + col] = tile;
  }

  clone(): GridMap {
    return new GridMap(this.cols, this.rows, this.data.slice());
  }
}

// #region snippet:chunked-map
/**
 * Modo infinito: o mundo é uma sequência de chunks de CHUNK_COLS colunas.
 * Só os chunks perto do jogador ficam na memória; get() em um chunk
 * descarregado devolve vazio.
 */
export class ChunkedMap implements TileMap {
  readonly cols = Number.MAX_SAFE_INTEGER;
  private readonly chunks = new Map<number, Uint8Array>();

  constructor(readonly rows: number) {}

  get(col: number, row: number): Tile {
    if (col < 0 || row < 0 || row >= this.rows) return Tile.Empty;
    const chunk = this.chunks.get(Math.floor(col / CHUNK_COLS));
    return chunk ? (chunk[row * CHUNK_COLS + (col % CHUNK_COLS)] as Tile) : Tile.Empty;
  }

  set(col: number, row: number, tile: Tile): void {
    if (col < 0 || row < 0 || row >= this.rows) return;
    const chunk = this.chunks.get(Math.floor(col / CHUNK_COLS));
    if (chunk) chunk[row * CHUNK_COLS + (col % CHUNK_COLS)] = tile;
  }

  load(index: number, data: Uint8Array): void {
    if (data.length !== CHUNK_COLS * this.rows) throw new Error('Tamanho de chunk inválido');
    this.chunks.set(index, data);
  }

  unload(index: number): void {
    this.chunks.delete(index);
  }

  has(index: number): boolean {
    return this.chunks.has(index);
  }

  loaded(): number[] {
    return [...this.chunks.keys()].sort((a, b) => a - b);
  }

  /** Bytes ocupados pelos tiles carregados (memória limitada pelo número de chunks) */
  bytes(): number {
    return this.chunks.size * CHUNK_COLS * this.rows;
  }
}
// #endregion

/** Plataforma móvel: sólida apenas por cima (como as de passagem única) */
export interface Platform {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Deslocamento no último tick (o corpo apoiado é carregado junto) */
  dx: number;
  dy: number;
}

/**
 * Visão de colisão do mapa: resolve a solidez de cada célula considerando
 * mecanismos temporizados (blocos alternados) e os limites do mundo.
 */
export class CollisionWorld {
  /** Fase dos blocos alternados: 0 → X sólido, 1 → Y sólido */
  togglePhase = 0;
  /** Colisões testadas (métrica do Modo Desenvolvedor) */
  checks = 0;
  platforms: Platform[] = [];
  /** Parede invisível à esquerda (modo infinito: a câmera não volta) */
  minX = 0;
  /** Parede invisível à direita (fases fixas) */
  maxX: number;

  constructor(readonly map: TileMap) {
    this.maxX = map.cols * TILE;
  }

  solidity(col: number, row: number): Solidity {
    this.checks++;
    if (col * TILE < this.minX || (col + 1) * TILE > this.maxX) return Solidity.Solid;
    const tile = this.map.get(col, row);
    if (tile === Tile.OneWay) return Solidity.OneWay;
    if (tile === Tile.ToggleA) return this.togglePhase === 0 ? Solidity.Solid : Solidity.None;
    if (tile === Tile.ToggleB) return this.togglePhase === 1 ? Solidity.Solid : Solidity.None;
    return isSolidTile(tile) ? Solidity.Solid : Solidity.None;
  }
}
