import { Direction, delta, opposite } from '../../core/direction';
import { Maze, Tile } from './maze-chase.maze';
import { SearchResult } from './maze-chase.pathfinding';
import { GhostMode } from './maze-chase.state-machine';
import { GhostId, GhostStrategy, TargetDecision } from './maze-chase.strategies';

/**
 * Movimento em grade com progresso contínuo: a entidade está entre `tile` e a casa
 * vizinha na direção `direction`, a uma fração `progress` (0 = no centro de `tile`).
 */
export interface Actor {
  tile: Tile;
  direction: Direction;
  progress: number;
}

export interface Player extends Actor {
  moving: boolean;
  /** Direção pedida e ainda não aplicada (input buffering) */
  buffered: Direction | null;
  bufferTicks: number;
}

export interface Ghost extends Actor {
  id: GhostId;
  strategy: GhostStrategy;
  mode: GhostMode;
  /** Casa da base para onde volta quando capturada */
  home: Tile;
  /** Ticks até sair da base (modo respawning) */
  releaseTimer: number;
  /** Caminho restante (índices de casas) */
  path: number[];
  target: Tile | null;
  decision: TargetDecision | null;
  lastSearch: SearchResult | null;
  /** Inverter a direção no próximo tick (troca de modo) */
  reverse: boolean;
  /** Recalcular o caminho na próxima casa (troca de modo ou de algoritmo) */
  replan: boolean;
  /** Parada no centro de uma casa, aguardando decidir a direção */
  waiting: boolean;
}

/** Posição contínua (em casas) para desenho e colisão */
export function positionOf(actor: Actor): { x: number; y: number } {
  const { dx, dy } = delta(actor.direction);
  return { x: actor.tile.x + dx * actor.progress, y: actor.tile.y + dy * actor.progress };
}

/** Casa vizinha na direção indicada, atravessando túneis */
export function stepTile(maze: Maze, tile: Tile, direction: Direction): Tile {
  const { dx, dy } = delta(direction);
  return { x: maze.wrapX(tile.x + dx), y: tile.y + dy };
}

/** Meia-volta no meio do caminho: passa a contar a partir da casa de destino */
export function reverseActor(maze: Maze, actor: Actor): void {
  if (actor.progress > 0) {
    actor.tile = stepTile(maze, actor.tile, actor.direction);
    actor.progress = 1 - actor.progress;
  }
  actor.direction = opposite(actor.direction);
}

/** Direção entre duas casas vizinhas (considerando a volta do túnel) */
export function directionBetween(maze: Maze, from: number, to: number): Direction {
  const fx = from % maze.cols;
  const tx = to % maze.cols;
  let dx = tx - fx;
  if (dx > 1) dx = -1;
  if (dx < -1) dx = 1;
  if (dx === 1) return 'right';
  if (dx === -1) return 'left';
  return to > from ? 'down' : 'up';
}

// #region snippet:collision
/** Raio das hitboxes circulares, em casas */
export const HITBOX_RADIUS = 0.35;

/** Colisão entre círculos (distância < soma dos raios), com a distância horizontal medida também pelo túnel */
export function overlaps(maze: Maze, a: Actor, b: Actor): boolean {
  const pa = positionOf(a);
  const pb = positionOf(b);
  const rawDx = Math.abs(pa.x - pb.x);
  const dx = maze.tunnelRows.size ? Math.min(rawDx, maze.cols - rawDx) : rawDx;
  const dy = pa.y - pb.y;
  return dx * dx + dy * dy < (HITBOX_RADIUS * 2) ** 2;
}
// #endregion
