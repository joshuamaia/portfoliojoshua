import { L } from '../../../i18n/i18n';
import { BossId } from './pixel-expedition.bosses';
import { TILE } from './pixel-expedition.config';
import { EnemyKind } from './pixel-expedition.enemies';
import { GridMap } from './pixel-expedition.tilemap';
import { TILE_CHARS, Tile } from './pixel-expedition.tiles';

export type WorldTheme = 'forest' | 'caves' | 'ice' | 'castle';
export const WORLD_THEMES: readonly WorldTheme[] = ['forest', 'caves', 'ice', 'castle'];

export interface LevelDef {
  /** "1-1" … "4-3" */
  id: string;
  theme: WorldTheme;
  name: L;
  /** Tempo de referência (s) para o bônus de tempo */
  par: number;
  boss?: BossId;
  /** Colunas [início, fim] da arena do chefe */
  arena?: [number, number];
  /** Mecânicas apresentadas na fase (exibidas na seleção) */
  mechanics: L[];
  rows: readonly string[];
}

export interface PlatformSpawn {
  col: number;
  row: number;
  axis: 'x' | 'y';
  /** Amplitude em px */
  range: number;
}

export interface ParsedLevel {
  map: GridMap;
  start: { col: number; row: number };
  enemies: { kind: EnemyKind; col: number; row: number }[];
  platforms: PlatformSpawn[];
  boss: { col: number; row: number } | null;
}

const ENEMY_CHARS: Readonly<Record<string, EnemyKind>> = {
  p: 'patroller',
  c: 'chaser',
  h: 'hopper',
  f: 'flyer',
  s: 'shooter',
  g: 'guardian',
};

/** Plataformas móveis: 3 tiles de largura, amplitude de 3 tiles */
export const PLATFORM_TILES = 3;
export const PLATFORM_RANGE = 3 * TILE;

// #region snippet:level-parser
/**
 * Converte as linhas de texto de uma fase em mapa + entidades.
 * Rejeita linhas de larguras diferentes, caracteres desconhecidos e fases
 * sem início ou saída: um erro de digitação falha nos testes, não em jogo.
 */
export function parseLevel(def: LevelDef): ParsedLevel {
  const rows = def.rows.length;
  const cols = def.rows[0]?.length ?? 0;
  if (!rows || !cols) throw new Error(`${def.id}: fase vazia`);
  const map = new GridMap(cols, rows);
  const parsed: ParsedLevel = { map, start: { col: -1, row: -1 }, enemies: [], platforms: [], boss: null };
  let exits = 0;
  def.rows.forEach((line, row) => {
    if (line.length !== cols) throw new Error(`${def.id}: linha ${row} tem ${line.length} colunas (esperado ${cols})`);
    for (let col = 0; col < cols; col++) {
      const ch = line[col];
      if (ch === 'S') parsed.start = { col, row };
      else if (ENEMY_CHARS[ch]) parsed.enemies.push({ kind: ENEMY_CHARS[ch], col, row });
      else if (ch === 'M' || ch === 'V') parsed.platforms.push({ col, row, axis: ch === 'M' ? 'x' : 'y', range: PLATFORM_RANGE });
      else if (ch === 'Z') parsed.boss = { col, row };
      else {
        const tile = TILE_CHARS[ch];
        if (tile === undefined) throw new Error(`${def.id}: caractere desconhecido "${ch}" em (${col}, ${row})`);
        if (tile === Tile.Exit) exits++;
        map.set(col, row, tile);
      }
    }
  });
  if (parsed.start.col < 0) throw new Error(`${def.id}: fase sem início (S)`);
  if (!exits) throw new Error(`${def.id}: fase sem saída (E)`);
  if (def.boss && !parsed.boss) throw new Error(`${def.id}: chefe declarado sem posição (Z)`);
  return parsed;
}
// #endregion
