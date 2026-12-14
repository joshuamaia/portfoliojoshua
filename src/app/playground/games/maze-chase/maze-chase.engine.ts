import { Direction, delta, opposite } from '../../core/direction';
import { Rng } from '../../core/random';
import { Level } from '../../playground-strings';
import { DIFFICULTY, DifficultyConfig, SCORE, START_LIVES, TICKS_PER_SECOND, TIMING, ticks } from './maze-chase.config';
import { Ghost, Player, directionBetween, overlaps, reverseActor, stepTile } from './maze-chase.entities';
import { LAYOUTS, Maze, MazeLayout, Pellet, Tile } from './maze-chase.maze';
import { Algorithm, Pathfinder, createPathfinder } from './maze-chase.pathfinding';
import { GhostEvent, ModeScheduler, isDangerous, transition } from './maze-chase.state-machine';
import { GHOST_IDS, GhostId, createStrategy, randomWalkable } from './maze-chase.strategies';

export type EnginePhase = 'ready' | 'playing' | 'dying' | 'level-clear' | 'over';

/** Acontecimentos de um tick (efeitos sonoros, anúncios e testes) */
export type EngineEvent = 'pellet' | 'power' | 'ghost-eaten' | 'bonus' | 'death' | 'level-clear' | 'game-over';

export interface EngineOptions {
  difficulty: Level;
  rng: Rng;
  algorithm?: Algorithm;
  layouts?: readonly MazeLayout[];
  /** Relógio usado para medir o tempo das buscas */
  createPathfinder?: (algorithm: Algorithm) => Pathfinder;
}

/** Métricas acumuladas da IA (o componente calcula taxas por segundo a partir delas) */
export interface AiMetrics {
  searches: number;
  searchTimeMs: number;
  visitedNodes: number;
}

/**
 * Motor do jogo: estado mutável, avançado em ticks de passo fixo.
 * Não conhece Canvas, DOM nem Angular; a renderização só lê o estado.
 */
export class MazeChaseEngine {
  readonly config: DifficultyConfig;
  readonly events: EngineEvent[] = [];
  readonly metrics: AiMetrics = { searches: 0, searchTimeMs: 0, visitedNodes: 0 };

  maze!: Maze;
  pellets!: Pellet[];
  pelletsLeft = 0;
  pelletsEaten = 0;
  player!: Player;
  ghosts: Ghost[] = [];
  phase: EnginePhase = 'ready';
  phaseTimer = 0;
  level = 1;
  lives = START_LIVES;
  score = 0;
  /** Ticks jogados (exclui contagens regressivas e animações) */
  playTicks = 0;
  powerTicks = 0;
  bonusTicks = 0;
  algorithm: Algorithm;

  private readonly layouts: readonly MazeLayout[];
  private readonly rng: Rng;
  private readonly makePathfinder: (algorithm: Algorithm) => Pathfinder;
  private pathfinder: Pathfinder;
  private pendingAlgorithm: Algorithm | null = null;
  private scheduler!: ModeScheduler;
  private ghostCombo = 0;
  private readonly buffer: number[] = [];

  constructor(options: EngineOptions) {
    this.config = DIFFICULTY[options.difficulty];
    this.rng = options.rng;
    this.layouts = options.layouts ?? LAYOUTS;
    this.algorithm = options.algorithm ?? 'astar';
    this.makePathfinder = options.createPathfinder ?? createPathfinder;
    this.pathfinder = this.makePathfinder(this.algorithm);
    this.loadLevel(1);
  }

  get scheduleMode(): 'scatter' | 'chase' {
    return this.scheduler.mode;
  }

  get bonusActive(): boolean {
    return this.bonusTicks > 0;
  }

  get bonusValue(): number {
    return SCORE.bonus[Math.min(this.level, SCORE.bonus.length) - 1];
  }

  /** Troca de algoritmo aplicada no início do próximo tick (ponto seguro), com replanejamento */
  setAlgorithm(algorithm: Algorithm): void {
    if (algorithm !== this.algorithm) this.pendingAlgorithm = algorithm;
  }

  /** Direção pedida pelo jogador: fica guardada por alguns ticks até poder ser aplicada */
  request(direction: Direction): void {
    this.player.buffered = direction;
    this.player.bufferTicks = TIMING.inputBufferTicks;
  }

  // #region snippet:engine-step
  /** Um tick de simulação: entrada → jogador → IA e movimento das sentinelas → colisões → regras */
  step(): void {
    this.events.length = 0;
    if (this.pendingAlgorithm) {
      this.algorithm = this.pendingAlgorithm;
      this.pathfinder = this.makePathfinder(this.algorithm);
      this.pendingAlgorithm = null;
      this.ghosts.forEach((g) => (g.replan = true));
    }
    if (this.phase === 'over') return;
    if (this.phase !== 'playing') {
      this.advancePhaseTimer();
      return;
    }
    this.playTicks++;
    this.updateTimers();
    this.movePlayer();
    for (const ghost of this.ghosts) this.moveGhost(ghost);
    this.detectCollisions();
    if (this.pelletsLeft === 0 && this.phase === 'playing') {
      this.phase = 'level-clear';
      this.phaseTimer = TIMING.levelClearTicks;
      this.events.push('level-clear');
    }
  }
  // #endregion

  // ---------------------------------------------------------------- fases

  private advancePhaseTimer(): void {
    if (--this.phaseTimer > 0) return;
    if (this.phase === 'ready') {
      this.phase = 'playing';
    } else if (this.phase === 'dying') {
      this.lives--;
      if (this.lives <= 0) {
        this.phase = 'over';
        this.events.push('game-over');
      } else {
        this.resetActors();
      }
    } else if (this.phase === 'level-clear') {
      this.loadLevel(this.level + 1);
    }
  }

  private loadLevel(level: number): void {
    this.level = level;
    this.maze = new Maze(this.layouts[(level - 1) % this.layouts.length]);
    this.pellets = [...this.maze.pellets];
    this.pelletsLeft = this.pellets.filter((p) => p !== 0).length;
    this.pelletsEaten = 0;
    this.bonusTicks = 0;
    this.resetActors();
  }

  /** Recoloca jogador e sentinelas nas posições iniciais (início de fase ou após perder uma vida) */
  private resetActors(): void {
    const maze = this.maze;
    this.player = { tile: { ...maze.playerStart }, direction: 'left', progress: 0, moving: false, buffered: null, bufferTicks: 0 };
    const house = maze.houseTiles;
    const middle = house[Math.floor(house.length / 2)];
    const homes: Record<GhostId, Tile> = {
      chaser: maze.doorExit,
      ambusher: middle,
      strategist: house[0],
      wanderer: house[house.length - 1],
    };
    this.ghosts = GHOST_IDS.map((id, i) => ({
      id,
      strategy: createStrategy(id),
      mode: 'respawning',
      tile: { ...homes[id] },
      home: id === 'chaser' ? middle : homes[id],
      direction: id === 'chaser' ? 'left' : 'up',
      progress: 0,
      releaseTimer: ticks(this.config.releaseSeconds[i]),
      path: [],
      target: null,
      decision: null,
      lastSearch: null,
      reverse: false,
      replan: true,
      waiting: true,
    }));
    this.scheduler = new ModeScheduler(this.config.schedule.map((p) => ({ mode: p.mode, ticks: ticks(p.seconds) })));
    this.powerTicks = 0;
    this.ghostCombo = 0;
    this.phase = 'ready';
    this.phaseTimer = TIMING.readyTicks;
  }

  // ---------------------------------------------------------------- temporizadores

  private updateTimers(): void {
    if (this.player.bufferTicks > 0 && --this.player.bufferTicks === 0) this.player.buffered = null;
    if (this.bonusTicks > 0) this.bonusTicks--;
    if (this.powerTicks > 0) {
      if (--this.powerTicks === 0) this.broadcast({ type: 'power-end', mode: this.scheduler.mode });
    } else {
      const changed = this.scheduler.tick();
      if (changed) this.broadcast({ type: 'schedule', mode: changed });
    }
    for (const ghost of this.ghosts) if (ghost.mode === 'respawning' && ghost.releaseTimer > 0) ghost.releaseTimer--;
  }

  private broadcast(event: GhostEvent): void {
    for (const ghost of this.ghosts) this.applyEvent(ghost, event);
  }

  private applyEvent(ghost: Ghost, event: GhostEvent): void {
    const before = ghost.mode;
    ghost.mode = transition(before, event);
    if (ghost.mode === before) return;
    ghost.replan = true;
    // Ao mudar entre dispersão, perseguição e vulnerável, a sentinela dá meia-volta (sinal visível da troca)
    if ((before === 'scatter' || before === 'chase') && (ghost.mode === 'scatter' || ghost.mode === 'chase' || ghost.mode === 'frightened')) {
      ghost.reverse = true;
    }
  }

  // ---------------------------------------------------------------- jogador

  // #region snippet:input-buffer
  private movePlayer(): void {
    const player = this.player;
    // Meia-volta é imediata, mesmo entre duas casas
    if (player.buffered && player.buffered === opposite(player.direction) && player.moving) {
      reverseActor(this.maze, player);
      player.buffered = null;
    }
    if (player.progress === 0) this.turnPlayer();
    if (!player.moving) return;
    player.progress += this.config.playerSpeed / TICKS_PER_SECOND;
    while (player.progress >= 1) {
      player.progress -= 1;
      player.tile = stepTile(this.maze, player.tile, player.direction);
      this.eatAt(player.tile);
      this.turnPlayer();
      if (!player.moving) player.progress = 0;
    }
  }

  /** No centro de uma casa: aplica a direção guardada se houver passagem; senão segue ou para */
  private turnPlayer(): void {
    const player = this.player;
    if (player.buffered && this.canWalk(player.tile, player.buffered)) {
      player.direction = player.buffered;
      player.buffered = null;
      player.bufferTicks = 0;
    }
    player.moving = this.canWalk(player.tile, player.direction);
  }
  // #endregion

  private canWalk(tile: Tile, direction: Direction): boolean {
    const { dx, dy } = delta(direction);
    return this.maze.walkable(tile.x + dx, tile.y + dy, false);
  }

  private eatAt(tile: Tile): void {
    const index = this.maze.index(tile.x, tile.y);
    const pellet = this.pellets[index];
    if (pellet !== 0) {
      this.pellets[index] = 0;
      this.pelletsLeft--;
      this.pelletsEaten++;
      if (pellet === 1) {
        this.score += SCORE.pellet;
        this.events.push('pellet');
      } else {
        this.score += SCORE.power;
        this.events.push('power');
        this.activatePower();
      }
      if (TIMING.bonusAt.includes(this.pelletsEaten)) this.bonusTicks = TIMING.bonusTicks;
    }
    if (this.bonusTicks > 0 && tile.x === this.maze.bonusTile.x && tile.y === this.maze.bonusTile.y) {
      this.score += this.bonusValue;
      this.bonusTicks = 0;
      this.events.push('bonus');
    }
  }

  private activatePower(): void {
    const config = this.config;
    const seconds = Math.max(config.powerMinSeconds, config.powerSeconds - config.powerReductionPerLevel * (this.level - 1));
    this.powerTicks = ticks(seconds);
    this.ghostCombo = 0;
    this.broadcast({ type: 'power' });
  }

  // ---------------------------------------------------------------- sentinelas

  ghostSpeed(ghost: Ghost): number {
    const config = this.config;
    const base = Math.min(config.ghostSpeedMax, config.ghostSpeed + config.ghostSpeedPerLevel * (this.level - 1));
    switch (ghost.mode) {
      case 'frightened':
        return base * config.frightenedFactor;
      case 'eaten':
        return config.eatenSpeed;
      case 'respawning':
        return base * 0.6;
      default:
        return base;
    }
  }

  private moveGhost(ghost: Ghost): void {
    if (ghost.reverse) {
      ghost.reverse = false;
      reverseActor(this.maze, ghost);
      ghost.path = [];
    }
    if (ghost.mode === 'respawning' && ghost.releaseTimer > 0) return;
    // Parada no centro de uma casa: decide antes de andar (cada chegada é decidida uma única vez)
    if (ghost.waiting) {
      if (!this.arrive(ghost)) return;
      ghost.waiting = false;
    }
    ghost.progress += this.ghostSpeed(ghost) / TICKS_PER_SECOND;
    while (ghost.progress >= 1) {
      ghost.progress -= 1;
      ghost.tile = stepTile(this.maze, ghost.tile, ghost.direction);
      if (!this.arrive(ghost)) {
        ghost.progress = 0;
        ghost.waiting = true;
        return;
      }
    }
  }

  /** Chegada ao centro de uma casa: eventos de chegada e escolha da próxima direção. Devolve false se parar. */
  private arrive(ghost: Ghost): boolean {
    const { maze } = this;
    if (ghost.mode === 'eaten' && ghost.tile.x === ghost.home.x && ghost.tile.y === ghost.home.y) {
      this.applyEvent(ghost, { type: 'home' });
      ghost.releaseTimer = ticks(this.config.respawnSeconds);
      return false;
    }
    if (ghost.mode === 'respawning') {
      if (ghost.releaseTimer > 0) return false;
      const exit = maze.doorExit;
      if (ghost.tile.x === exit.x && ghost.tile.y === exit.y) this.applyEvent(ghost, { type: 'release', mode: this.scheduler.mode });
    }
    this.chooseDirection(ghost);
    return true;
  }

  // #region snippet:ghost-decision
  /**
   * Decisão nas casas: o caminho só é recalculado em cruzamentos, quando acaba ou após
   * uma troca de modo/algoritmo. Nos corredores a sentinela segue o caminho já calculado.
   */
  private chooseDirection(ghost: Ghost): void {
    const { maze } = this;
    const canUseHouse = ghost.mode === 'eaten' || ghost.mode === 'respawning';
    const start = maze.index(ghost.tile.x, ghost.tile.y);
    const exits = maze.neighbors(start, canUseHouse, this.buffer).length;
    if (ghost.replan || ghost.path.length === 0 || exits >= 3) {
      ghost.replan = false;
      const target = this.targetOf(ghost);
      ghost.target = target;
      const back = stepTile(maze, ghost.tile, opposite(ghost.direction));
      const result = this.pathfinder.search(maze, {
        start,
        goal: maze.index(target.x, target.y),
        canUseHouse,
        forbidden: maze.walkable(back.x, back.y, canUseHouse) ? maze.index(back.x, back.y) : null,
      });
      ghost.lastSearch = result;
      // Cópia: o caminho é consumido passo a passo, a busca original fica para o painel de IA
      ghost.path = result.path.slice();
      this.metrics.searches++;
      this.metrics.searchTimeMs += result.timeMs;
      this.metrics.visitedNodes += result.visited.length;
    }
    let next = ghost.path.shift();
    if (next === undefined) {
      // Já no destino (ex.: canto de dispersão): continua andando sem dar meia-volta
      const options = maze.neighbors(start, canUseHouse, this.buffer);
      const behind = stepTile(maze, ghost.tile, opposite(ghost.direction));
      const back = maze.index(behind.x, behind.y);
      next = options.find((n) => n !== back) ?? options[0];
    }
    if (next !== undefined) ghost.direction = directionBetween(maze, start, next);
  }
  // #endregion

  private targetOf(ghost: Ghost): Tile {
    const maze = this.maze;
    switch (ghost.mode) {
      case 'eaten':
        ghost.decision = null;
        return ghost.home;
      case 'respawning':
        ghost.decision = null;
        return maze.doorExit;
      case 'frightened':
        ghost.decision = null;
        return randomWalkable(maze, this.rng);
      case 'scatter':
        ghost.decision = null;
        return ghost.strategy.scatterCorner(maze);
      case 'chase': {
        const decision = ghost.strategy.chaseTarget({
          maze,
          player: this.player.tile,
          playerDirection: this.player.direction,
          chaser: this.ghosts[0].tile,
          self: ghost.tile,
          config: this.config,
          rng: this.rng,
        });
        ghost.decision = decision;
        return decision.target;
      }
    }
  }

  // ---------------------------------------------------------------- colisões

  private detectCollisions(): void {
    for (const ghost of this.ghosts) {
      if (!overlaps(this.maze, this.player, ghost)) continue;
      if (ghost.mode === 'frightened') {
        this.score += SCORE.ghosts[Math.min(this.ghostCombo, SCORE.ghosts.length - 1)];
        this.ghostCombo++;
        this.applyEvent(ghost, { type: 'caught' });
        this.events.push('ghost-eaten');
      } else if (isDangerous(ghost.mode)) {
        this.phase = 'dying';
        this.phaseTimer = TIMING.dyingTicks;
        this.events.push('death');
        return;
      }
    }
  }
}
