import { Direction, delta } from '../../core/direction';
import { Rng, randomInt } from '../../core/random';
import { DifficultyConfig } from './maze-chase.config';
import { Maze, Tile, nearestWalkable } from './maze-chase.maze';

export type GhostId = 'chaser' | 'ambusher' | 'strategist' | 'wanderer';

export const GHOST_IDS: readonly GhostId[] = ['chaser', 'ambusher', 'strategist', 'wanderer'];

export interface StrategyContext {
  maze: Maze;
  player: Tile;
  playerDirection: Direction;
  /** Posição atual da sentinela perseguidora (usada pelo estrategista) */
  chaser: Tile;
  self: Tile;
  config: DifficultyConfig;
  rng: Rng;
}

export interface TargetDecision {
  /** Casa caminhável usada como destino da busca */
  target: Tile;
  /** Ponto calculado pela estratégia antes do ajuste para uma casa caminhável (interceptação) */
  aim: Tile;
  /** Intenção atual, exibida no Modo Desenvolvedor */
  intent: 'chase' | 'intercept' | 'flank' | 'retreat';
}

// #region snippet:strategy-interface
/** Strategy Pattern: cada sentinela troca só a regra que escolhe o destino; busca e movimento são compartilhados */
export interface GhostStrategy {
  readonly id: GhostId;
  /** Canto do labirinto para onde vai na fase de dispersão */
  scatterCorner(maze: Maze): Tile;
  chaseTarget(context: StrategyContext): TargetDecision;
}
// #endregion

const ahead = (tile: Tile, direction: Direction, steps: number): Tile => {
  const { dx, dy } = delta(direction);
  return { x: tile.x + dx * steps, y: tile.y + dy * steps };
};

const decide = (maze: Maze, aim: Tile, intent: TargetDecision['intent']): TargetDecision => ({
  target: nearestWalkable(maze, aim),
  aim,
  intent,
});

// #region snippet:strategies
/** Perseguidor: vai direto à casa atual do jogador */
export class ChaserStrategy implements GhostStrategy {
  readonly id = 'chaser' as const;
  scatterCorner(maze: Maze): Tile {
    return nearestWalkable(maze, { x: maze.cols - 2, y: 1 });
  }
  chaseTarget({ maze, player }: StrategyContext): TargetDecision {
    return decide(maze, player, 'chase');
  }
}

/** Emboscador: mira algumas casas à frente do jogador, na direção em que ele se move */
export class AmbusherStrategy implements GhostStrategy {
  readonly id = 'ambusher' as const;
  scatterCorner(maze: Maze): Tile {
    return nearestWalkable(maze, { x: 1, y: 1 });
  }
  chaseTarget({ maze, player, playerDirection, config }: StrategyContext): TargetDecision {
    return decide(maze, ahead(player, playerDirection, config.lookahead), 'intercept');
  }
}

/**
 * Estrategista: toma um ponto à frente do jogador e o reflete em relação ao perseguidor
 * (alvo = 2·pivô − perseguidor). Assim chega pelo lado oposto ao do perseguidor, cercando o jogador.
 */
export class StrategistStrategy implements GhostStrategy {
  readonly id = 'strategist' as const;
  scatterCorner(maze: Maze): Tile {
    return nearestWalkable(maze, { x: maze.cols - 2, y: maze.rows - 2 });
  }
  chaseTarget({ maze, player, playerDirection, chaser, config }: StrategyContext): TargetDecision {
    const pivot = ahead(player, playerDirection, Math.max(1, Math.floor(config.lookahead / 2)));
    return decide(maze, { x: 2 * pivot.x - chaser.x, y: 2 * pivot.y - chaser.y }, 'flank');
  }
}

/**
 * Imprevisível: longe do jogador, persegue; perto, costuma recuar para o seu canto.
 * A escolha usa um gerador aleatório injetado (com semente nos testes), com chance configurável de insistir.
 */
export class WandererStrategy implements GhostStrategy {
  readonly id = 'wanderer' as const;
  scatterCorner(maze: Maze): Tile {
    return nearestWalkable(maze, { x: 1, y: maze.rows - 2 });
  }
  chaseTarget({ maze, player, self, config, rng }: StrategyContext): TargetDecision {
    const distance = Math.abs(player.x - self.x) + Math.abs(player.y - self.y);
    if (distance > config.wandererRadius || rng() < config.wandererChaseChance) return decide(maze, player, 'chase');
    return decide(maze, this.scatterCorner(maze), 'retreat');
  }
}
// #endregion

export function createStrategy(id: GhostId): GhostStrategy {
  switch (id) {
    case 'chaser':
      return new ChaserStrategy();
    case 'ambusher':
      return new AmbusherStrategy();
    case 'strategist':
      return new StrategistStrategy();
    case 'wanderer':
      return new WandererStrategy();
  }
}

/** Destino aleatório (sentinelas vulneráveis fogem sem rumo definido) */
export function randomWalkable(maze: Maze, rng: Rng): Tile {
  for (let attempt = 0; attempt < 200; attempt++) {
    const index = randomInt(rng, maze.cells.length);
    if (maze.cells[index] === 'path') return maze.tileOf(index);
  }
  return maze.playerStart;
}
