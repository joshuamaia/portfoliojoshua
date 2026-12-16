import { Boss, bossHarmful, bossStage, createBoss, hitBoss, updateBoss } from './pixel-expedition.bosses';
import { Camera } from './pixel-expedition.camera';
import { CHUNK_COLS, CHUNK_ROWS, DT, HURT_TICKS, LIVES, MECHANISMS, PHYSICS, SCORE, TICKS_PER_SECOND, TILE, VIEW_W } from './pixel-expedition.config';
import { Enemy, Projectile, STRATEGIES, createEnemy, isHarmful, stepProjectile, transition, updateEnemy } from './pixel-expedition.enemies';
import { ChunkResult, ChunkStreamer } from './pixel-expedition.generator';
import { LevelDef, PLATFORM_TILES, parseLevel } from './pixel-expedition.level-format';
import { forEachCell, hazardAt } from './pixel-expedition.physics';
import { Player, PlayerInput, applyPowerUp, createPlayer, damage, stepPlayer } from './pixel-expedition.player';
import { CollisionWorld, Platform, TileMap } from './pixel-expedition.tilemap';
import { POWER_BLOCKS, PowerUpKind, Tile } from './pixel-expedition.tiles';
import { Rect, overlaps } from './pixel-expedition.vector';

export type WorldPhase = 'playing' | 'dying' | 'complete' | 'over';
export type WorldMode = { mode: 'campaign'; level: LevelDef } | { mode: 'infinite'; seed: number };

export type WorldEvent =
  | { type: 'coin' | 'brick' | 'stomp' | 'shield-lost' | 'death' | 'checkpoint' | 'lever' | 'boss-hit' | 'boss-defeated' | 'complete'; x: number; y: number }
  | { type: 'power-up'; kind: PowerUpKind; x: number; y: number }
  | { type: 'scene'; stage: number; x: number; y: number }
  | { type: 'chunk-loaded'; index: number; x: number; y: number };

export interface MovingPlatform extends Platform {
  axis: 'x' | 'y';
  originX: number;
  originY: number;
  range: number;
}

export interface WorldMetrics {
  physicsMs: number;
  aiMs: number;
  collisionChecks: number;
  activeEnemies: number;
  inactiveEnemies: number;
}

export interface WorldStats {
  coins: number;
  enemies: number;
  bricks: number;
  powerUps: number;
  deaths: number;
  checkpoints: number;
}

export interface Popup {
  x: number;
  y: number;
  text: string;
  ttl: number;
}

const DYING_TICKS = 70;
const COMPLETE_TICKS = 90;
/** Raio de ativação da IA: inimigos longe da tela não são atualizados */
const ACTIVE_RANGE = VIEW_W;
const PLATFORM_PERIOD = 240;
/** Ticks de aviso antes da mudança de cenário */
export const SCENE_WARNING = 50;

export class GameWorld {
  readonly level: LevelDef | null;
  readonly seed: number;
  readonly streamer: ChunkStreamer | null;
  map: TileMap;
  readonly collision: CollisionWorld;
  player: Player;
  enemies: Enemy[] = [];
  projectiles: Projectile[] = [];
  platforms: MovingPlatform[] = [];
  boss: Boss | null = null;
  readonly camera = new Camera();

  phase: WorldPhase = 'playing';
  /** Desfecho quando phase === 'over' */
  outcome: 'won' | 'lost' | null = null;
  phaseTicks = 0;
  tick = 0;
  /** Ticks jogados (tempo da fase) */
  playTicks = 0;
  score = 0;
  lives = LIVES;
  timeBonus = 0;
  /** Modo infinito: maior coluna alcançada */
  distance = 0;
  checkpoint: { x: number; y: number };
  readonly stats: WorldStats = { coins: 0, enemies: 0, bricks: 0, powerUps: 0, deaths: 0, checkpoints: 0 };
  readonly metrics: WorldMetrics = { physicsMs: 0, aiMs: 0, collisionChecks: 0, activeEnemies: 0, inactiveEnemies: 0 };
  events: WorldEvent[] = [];
  popups: Popup[] = [];
  fireOn = false;
  /** Estágio visual do cenário (muda com as fases do chefe final) */
  sceneStage = 0;

  private readonly crumbling = new Map<number, number>();
  private readonly crumbled = new Map<number, number>();
  /** Células de piso rúnico convertidas em lava (restauradas no estágio 3) */
  private runeCells: number[] = [];
  private bossSpawn: { col: number; row: number } | null = null;
  private wasJumpHeld = false;

  constructor(config: WorldMode) {
    if (config.mode === 'campaign') {
      this.level = config.level;
      this.seed = 0;
      this.streamer = null;
      const parsed = parseLevel(config.level);
      this.map = parsed.map;
      this.collision = new CollisionWorld(this.map);
      this.checkpoint = this.spawnPoint(parsed.start.col, parsed.start.row);
      this.enemies = parsed.enemies.map((e) => createEnemy(e.kind, e.col, e.row));
      this.platforms = parsed.platforms.map((p, i) => ({
        id: i,
        x: p.col * TILE,
        y: p.row * TILE,
        w: PLATFORM_TILES * TILE,
        h: 6,
        dx: 0,
        dy: 0,
        axis: p.axis,
        originX: p.col * TILE,
        originY: p.row * TILE,
        range: p.range,
      }));
      if (parsed.boss && config.level.boss) {
        this.bossSpawn = parsed.boss;
        this.boss = this.spawnBoss();
      }
      this.camera.bounds = { minX: 0, maxX: this.map.cols * TILE, minY: 0, maxY: this.map.rows * TILE };
    } else {
      this.level = null;
      this.seed = config.seed >>> 0;
      this.streamer = new ChunkStreamer(this.seed);
      this.map = this.streamer.map;
      this.collision = new CollisionWorld(this.map);
      this.collision.maxX = Number.POSITIVE_INFINITY;
      this.streamChunks(2);
      this.checkpoint = this.spawnPoint(2, this.streamer.chunks.get(0)!.entry.row);
      this.camera.bounds = { minX: 0, maxX: Number.POSITIVE_INFINITY, minY: 0, maxY: CHUNK_ROWS * TILE };
      this.camera.ratchet = true;
    }
    this.collision.platforms = this.platforms;
    this.player = createPlayer(this.checkpoint.x, this.checkpoint.y);
    this.camera.snap(this.player.body);
  }

  get infinite(): boolean {
    return this.streamer !== null;
  }

  get seconds(): number {
    return Math.floor(this.playTicks / TICKS_PER_SECOND);
  }

  // #region snippet:world-step
  /** Um tick fixo do mundo: mecanismos → plataformas → jogador → interações → IA → câmera */
  step(input: PlayerInput): void {
    this.events = [];
    this.tick++;
    this.phaseTicks++;
    this.collision.checks = 0;
    this.updateMechanisms();
    this.movePlatforms();
    const physicsStart = performance.now();
    if (this.phase === 'playing') {
      this.playTicks++;
      const jumpPressed = input.jumpPressed || (input.jump && !this.wasJumpHeld);
      this.wasJumpHeld = input.jump;
      stepPlayer(this.player, { ...input, jumpPressed }, this.collision);
      this.tileInteractions();
    } else if (this.phase === 'dying') {
      // Animação de queda: o corpo sobe e cai sem colisão
      const b = this.player.body;
      b.vy = Math.min(b.vy + PHYSICS.gravity * DT, PHYSICS.maxFall);
      b.y += b.vy * DT;
      if (this.phaseTicks >= DYING_TICKS) this.afterDeath();
    } else if (this.phase === 'complete' && this.phaseTicks >= COMPLETE_TICKS) {
      this.phase = 'over';
      this.outcome = 'won';
    }
    this.projectiles = this.projectiles.filter((p) => stepProjectile(p, this.collision));
    this.metrics.physicsMs = performance.now() - physicsStart;

    const aiStart = performance.now();
    this.updateEnemies();
    this.updateBossFight();
    this.metrics.aiMs = performance.now() - aiStart;

    if (this.phase === 'playing') {
      this.enemyCollisions();
      if (this.player.body.y > this.map.rows * TILE + TILE) this.die(true);
    }
    this.popups = this.popups.filter((p) => --p.ttl > 0);
    this.camera.follow(this.player.body, this.player.facing, DT);
    if (this.streamer) {
      this.collision.minX = this.camera.bounds.minX;
      this.streamChunks(Math.floor(this.player.body.x / TILE));
      const col = Math.floor(this.player.body.x / TILE);
      if (col > this.distance) {
        this.score += (col - this.distance) * SCORE.distance;
        this.distance = col;
      }
    }
    this.metrics.collisionChecks = this.collision.checks;
  }
  // #endregion

  private spawnPoint(col: number, row: number): { x: number; y: number } {
    return { x: col * TILE + (TILE - this.playerWidth()) / 2, y: (row + 1) * TILE - 14 };
  }

  private playerWidth(): number {
    return 12;
  }

  private spawnBoss(): Boss | null {
    const level = this.level!;
    const spawn = this.bossSpawn!;
    const [a, b] = level.arena ?? [spawn.col - 10, spawn.col + 4];
    const floorRow = spawn.row + 1;
    return createBoss(level.boss!, spawn.col, spawn.row, { minX: a * TILE, maxX: (b + 1) * TILE, top: 0, floor: floorRow * TILE });
  }

  private updateMechanisms(): void {
    this.collision.togglePhase = Math.floor(this.tick / MECHANISMS.toggleTicks) % 2;
    this.fireOn = this.tick % MECHANISMS.firePeriod < MECHANISMS.fireActive;
    for (const [cell, ticks] of this.crumbling) {
      if (ticks + 1 >= MECHANISMS.crumbleTicks) {
        this.crumbling.delete(cell);
        this.setCell(cell, Tile.Crumbled);
        this.crumbled.set(cell, 0);
      } else this.crumbling.set(cell, ticks + 1);
    }
    for (const [cell, ticks] of this.crumbled) {
      if (ticks + 1 < MECHANISMS.crumbleRespawnTicks) {
        this.crumbled.set(cell, ticks + 1);
        continue;
      }
      const [col, row] = this.cellOf(cell);
      if (overlaps(this.player.body, { x: col * TILE, y: row * TILE, w: TILE, h: TILE })) continue;
      this.crumbled.delete(cell);
      this.setCell(cell, Tile.Crumble);
    }
  }

  /** Progresso (0–1) de uma plataforma que está desmoronando (tremor no desenho) */
  crumbleProgress(col: number, row: number): number {
    const ticks = this.crumbling.get(this.cellKey(col, row));
    return ticks === undefined ? 0 : ticks / MECHANISMS.crumbleTicks;
  }

  private movePlatforms(): void {
    const angle = (this.tick / PLATFORM_PERIOD) * Math.PI * 2;
    for (const p of this.platforms) {
      const offset = Math.sin(angle) * p.range;
      const nx = p.axis === 'x' ? p.originX + offset : p.originX;
      const ny = p.axis === 'y' ? p.originY + offset : p.originY;
      p.dx = nx - p.x;
      p.dy = ny - p.y;
      p.x = nx;
      p.y = ny;
    }
  }

  private tileInteractions(): void {
    const p = this.player;
    const b = p.body;
    if (b.ceiling) this.headBump(b.ceiling.col, b.ceiling.row);
    let hazard = hazardAt(b, (c, r) => this.map.get(c, r));
    forEachCell(b, (col, row) => {
      const tile = this.map.get(col, row);
      switch (tile) {
        case Tile.Coin:
          this.map.set(col, row, Tile.Empty);
          this.stats.coins++;
          this.addScore(SCORE.coin, col * TILE, row * TILE);
          this.events.push({ type: 'coin', x: col * TILE, y: row * TILE });
          break;
        case Tile.Checkpoint:
          this.map.set(col, row, Tile.CheckpointOn);
          this.checkpoint = this.spawnPoint(col, row);
          this.stats.checkpoints++;
          this.events.push({ type: 'checkpoint', x: col * TILE, y: row * TILE });
          break;
        case Tile.Lever:
          this.map.set(col, row, Tile.LeverOn);
          this.openDoors();
          this.events.push({ type: 'lever', x: col * TILE, y: row * TILE });
          break;
        case Tile.Exit:
          if (!this.boss || this.boss.state === 'defeated') this.complete();
          break;
        default:
          if (this.fireOn && this.map.get(col, row + 1) === Tile.Fire) hazard ??= 'spikes';
      }
    });
    if (hazard === 'lava') this.die(true);
    else if (hazard === 'spikes') this.hurt();
    if (b.onGround) {
      forEachCell({ x: b.x, y: b.y + b.h, w: b.w, h: 1 }, (col, row) => {
        if (this.map.get(col, row) === Tile.Crumble) {
          const cell = this.cellKey(col, row);
          if (!this.crumbling.has(cell)) this.crumbling.set(cell, 0);
        }
      });
      if (this.streamer && this.tick % 20 === 0 && b.ground !== Tile.Crumble && !b.platform) this.checkpoint = { x: b.x, y: b.y };
    }
  }

  private headBump(col: number, row: number): void {
    const tile = this.map.get(col, row);
    const x = col * TILE;
    const y = row * TILE;
    if (tile === Tile.Brick) {
      this.map.set(col, row, Tile.Empty);
      this.stats.bricks++;
      this.addScore(SCORE.brick, x, y);
      this.events.push({ type: 'brick', x, y });
    } else if (tile === Tile.CoinBlock) {
      this.map.set(col, row, Tile.UsedBlock);
      this.stats.coins++;
      this.addScore(SCORE.coin, x, y - TILE);
      this.events.push({ type: 'coin', x, y: y - TILE });
    } else if (POWER_BLOCKS[tile]) {
      const kind = POWER_BLOCKS[tile]!;
      this.map.set(col, row, Tile.UsedBlock);
      applyPowerUp(this.player, kind);
      this.stats.powerUps++;
      this.addScore(SCORE.powerUp, x, y - TILE);
      this.events.push({ type: 'power-up', kind, x, y: y - TILE });
    }
  }

  private openDoors(): void {
    if (this.streamer) return;
    for (let row = 0; row < this.map.rows; row++)
      for (let col = 0; col < this.map.cols; col++) if (this.map.get(col, row) === Tile.Door) this.map.set(col, row, Tile.Empty);
  }

  private updateEnemies(): void {
    const px = this.player.body.x;
    const ctx = { player: this.player, world: this.collision, tick: this.tick, spawn: (p: Projectile) => this.projectiles.push(p) };
    let active = 0;
    for (const e of this.enemies) {
      if (Math.abs(e.body.x - px) > ACTIVE_RANGE) continue;
      active++;
      updateEnemy(e, ctx);
      if (e.body.y > this.map.rows * TILE + TILE && e.state !== 'defeated') transition(e, 'defeated', this.tick);
    }
    this.metrics.activeEnemies = active;
    this.metrics.inactiveEnemies = this.enemies.length - active;
    this.enemies = this.enemies.filter((e) => e.state !== 'defeated' || e.stateTicks < 30);
  }

  // #region snippet:stomp
  /** Pisão: o jogador cai sobre o inimigo vindo de cima; qualquer outro toque fere */
  private enemyCollisions(): void {
    const p = this.player;
    const b = p.body;
    for (const e of this.enemies) {
      if (e.state === 'defeated' || !overlaps(b, e.body)) continue;
      const prevBottom = b.y + b.h - b.vy * DT;
      if (p.power.invincibility > 0) {
        this.defeat(e);
      } else if (b.vy > 0 && prevBottom <= e.body.y + 5) {
        const result = STRATEGIES[e.kind].stomped(e, this.tick);
        transition(e, result, this.tick);
        if (result === 'defeated') this.defeat(e, true);
        b.vy = -PHYSICS.stompBounce;
        b.y = e.body.y - b.h;
        this.events.push({ type: 'stomp', x: e.body.x, y: e.body.y });
      } else if (isHarmful(e)) {
        this.hurt();
      }
    }
    for (const shot of this.projectiles) {
      if (overlaps(b, shot)) {
        shot.ttl = 0;
        this.hurt();
      }
    }
    this.projectiles = this.projectiles.filter((s) => s.ttl > 0);
  }
  // #endregion

  private defeat(e: Enemy, already = false): void {
    if (!already) transition(e, 'defeated', this.tick);
    this.stats.enemies++;
    this.addScore(SCORE.enemy, e.body.x, e.body.y);
  }

  private updateBossFight(): void {
    const boss = this.boss;
    if (!boss) return;
    if (this.phase === 'playing' || boss.state !== 'dormant') {
      updateBoss(boss, { player: this.player, world: this.collision, tick: this.tick, spawn: (p) => this.projectiles.push(p) });
    }
    // O cenário muda depois de um aviso (runas piscando durante a transição)
    if (boss.scene && boss.state === 'transition' && boss.stateTicks >= SCENE_WARNING) {
      this.applyScene(boss.scene);
      boss.scene = null;
    }
    if (this.phase !== 'playing' || boss.state === 'defeated' || boss.state === 'dormant') return;
    const b = this.player.body;
    if (!overlaps(b, boss.body)) return;
    const prevBottom = b.y + b.h - b.vy * DT;
    if (b.vy > 0 && prevBottom <= boss.body.y + 8) {
      b.vy = -PHYSICS.stompBounce * 1.1;
      b.y = boss.body.y - b.h;
      if (hitBoss(boss, this.tick)) {
        this.events.push({ type: 'boss-hit', x: boss.body.x, y: boss.body.y });
        if (boss.hp === 0 && boss.stage === boss.def.stages.length - 1) {
          this.addScore(SCORE.boss, boss.body.x, boss.body.y);
          this.events.push({ type: 'boss-defeated', x: boss.body.x, y: boss.body.y });
        }
      }
    } else if (bossHarmful(boss)) {
      this.hurt();
      // Empurrão para longe do chefe
      b.vx = (b.x < boss.body.x ? -1 : 1) * 160;
    }
  }

  // #region snippet:scene-change
  /** Mudança de cenário do chefe final: o piso rúnico vira lava no estágio 2 e volta no 3 */
  private applyScene(scene: 'lava-floor' | 'restore-floor'): void {
    if (this.streamer) return;
    if (scene === 'lava-floor') {
      this.runeCells = [];
      for (let row = 0; row < this.map.rows; row++)
        for (let col = 0; col < this.map.cols; col++)
          if (this.map.get(col, row) === Tile.Rune) {
            this.map.set(col, row, Tile.Lava);
            this.runeCells.push(this.cellKey(col, row));
          }
    } else {
      for (const cell of this.runeCells) this.setCell(cell, Tile.Rune);
      this.runeCells = [];
    }
    this.sceneStage++;
    this.events.push({ type: 'scene', stage: this.sceneStage, x: this.player.body.x, y: this.player.body.y });
  }
  // #endregion

  private hurt(): void {
    const result = damage(this.player);
    if (result === 'shield') this.events.push({ type: 'shield-lost', x: this.player.body.x, y: this.player.body.y });
    else if (result === 'life') this.die(false);
  }

  /** Perde uma vida; queda no fosso e lava ignoram escudo e invencibilidade */
  die(force: boolean): void {
    if (this.phase !== 'playing') return;
    if (!force && (this.player.power.invincibility > 0 || this.player.hurt > 0)) return;
    this.phase = 'dying';
    this.phaseTicks = 0;
    this.lives--;
    this.stats.deaths++;
    this.player.body.vy = -320;
    this.events.push({ type: 'death', x: this.player.body.x, y: this.player.body.y });
  }

  private afterDeath(): void {
    if (this.lives <= 0) {
      this.phase = 'over';
      this.outcome = 'lost';
      this.phaseTicks = 0;
      return;
    }
    this.respawn();
  }

  private respawn(): void {
    this.player = createPlayer(this.checkpoint.x, this.checkpoint.y);
    this.player.hurt = HURT_TICKS;
    this.projectiles = [];
    if (this.boss && this.boss.state !== 'defeated') {
      // O chefe volta ao início do estágio atual
      const stage = this.boss.stage;
      const fresh = this.spawnBoss()!;
      fresh.stage = stage;
      fresh.hp = bossStage(fresh).hp;
      this.boss = fresh;
    }
    if (this.streamer) this.camera.bounds.minX = Math.min(this.camera.bounds.minX, Math.max(0, this.checkpoint.x - 4 * TILE));
    this.camera.snap(this.player.body);
    this.phase = 'playing';
    this.phaseTicks = 0;
  }

  private complete(): void {
    if (this.phase !== 'playing') return;
    this.phase = 'complete';
    this.phaseTicks = 0;
    const par = this.level?.par ?? 0;
    this.timeBonus = Math.max(0, par - this.seconds) * SCORE.timeBonusPerSecond;
    this.score += this.timeBonus;
    this.events.push({ type: 'complete', x: this.player.body.x, y: this.player.body.y });
  }

  private addScore(points: number, x: number, y: number): void {
    this.score += points;
    if (this.popups.length < 12) this.popups.push({ x, y, text: `+${points}`, ttl: 40 });
  }

  private streamChunks(playerCol: number): void {
    const { loaded, unloaded } = this.streamer!.update(playerCol);
    if (unloaded.length) this.enemies = this.enemies.filter((e) => !unloaded.includes(e.chunk));
    for (const chunk of loaded) this.spawnChunk(chunk);
  }

  private spawnChunk(chunk: ChunkResult): void {
    const offset = chunk.index * CHUNK_COLS;
    for (const s of chunk.spawns) this.enemies.push(createEnemy(s.kind, offset + s.col, s.row, chunk.index));
    this.events.push({ type: 'chunk-loaded', index: chunk.index, x: offset * TILE, y: 0 });
  }

  /** Entidade sob um ponto do mundo (inspeção no Modo Desenvolvedor) */
  entityAt(x: number, y: number): { type: 'player' } | { type: 'enemy'; enemy: Enemy } | { type: 'boss' } | { type: 'platform'; platform: MovingPlatform } | null {
    const point: Rect = { x: x - 4, y: y - 4, w: 8, h: 8 };
    if (overlaps(point, this.player.body)) return { type: 'player' };
    if (this.boss && overlaps(point, this.boss.body)) return { type: 'boss' };
    const enemy = this.enemies.find((e) => overlaps(point, e.body));
    if (enemy) return { type: 'enemy', enemy };
    const platform = this.platforms.find((p) => overlaps(point, p));
    return platform ? { type: 'platform', platform } : null;
  }

  private cellKey(col: number, row: number): number {
    return row * 1_000_000 + col;
  }

  private cellOf(cell: number): [number, number] {
    return [cell % 1_000_000, Math.floor(cell / 1_000_000)];
  }

  private setCell(cell: number, tile: Tile): void {
    const [col, row] = this.cellOf(cell);
    this.map.set(col, row, tile);
  }
}
