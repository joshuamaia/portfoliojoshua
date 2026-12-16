import { DT, PHYSICS, TILE } from './pixel-expedition.config';
import { Body, createBody, integrate, moveBody } from './pixel-expedition.physics';
import { Player } from './pixel-expedition.player';
import { CollisionWorld, Solidity } from './pixel-expedition.tilemap';
import { isHazardTile } from './pixel-expedition.tiles';

export type EnemyKind = 'patroller' | 'chaser' | 'hopper' | 'flyer' | 'shooter' | 'guardian';
export const ENEMY_KINDS: readonly EnemyKind[] = ['patroller', 'chaser', 'hopper', 'flyer', 'shooter', 'guardian'];

export type EnemyState = 'idle' | 'patrol' | 'alert' | 'chase' | 'attack' | 'recover' | 'stunned' | 'defeated';

// #region snippet:enemy-fsm
/**
 * Transições permitidas da máquina de estados dos inimigos. Toda mudança passa
 * por transition(), que rejeita transições fora da tabela: um bug de IA vira
 * um erro explícito em vez de um comportamento estranho silencioso.
 */
export const ENEMY_TRANSITIONS: Readonly<Record<EnemyState, readonly EnemyState[]>> = {
  idle: ['patrol', 'alert', 'attack', 'stunned', 'defeated'],
  patrol: ['idle', 'alert', 'attack', 'chase', 'stunned', 'defeated'],
  alert: ['chase', 'attack', 'patrol', 'idle', 'stunned', 'defeated'],
  chase: ['attack', 'recover', 'patrol', 'stunned', 'defeated'],
  attack: ['recover', 'stunned', 'defeated'],
  recover: ['idle', 'patrol', 'alert', 'stunned', 'defeated'],
  stunned: ['patrol', 'idle', 'defeated'],
  defeated: [],
};

export function transition(enemy: Enemy, to: EnemyState, tick: number): void {
  if (enemy.state === to) return;
  if (!ENEMY_TRANSITIONS[enemy.state].includes(to)) throw new Error(`Transição inválida: ${enemy.state} → ${to}`);
  enemy.history.unshift({ from: enemy.state, to, tick });
  if (enemy.history.length > 6) enemy.history.pop();
  enemy.state = to;
  enemy.stateTicks = 0;
}
// #endregion

export interface Projectile {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  /** Afetado pela gravidade (estalactites) */
  gravity: boolean;
  ttl: number;
  /** Onda de choque: anda rente ao chão e some ao sair dele */
  ground: boolean;
}

export interface Enemy {
  id: number;
  kind: EnemyKind;
  body: Body;
  state: EnemyState;
  stateTicks: number;
  facing: 1 | -1;
  /** Região de patrulha [min, max] em px */
  region: { min: number; max: number };
  /** Raio de detecção em px */
  detect: number;
  /** Alvo atual (posição do jogador ao detectar) */
  target: { x: number; y: number } | null;
  /** Trajetória planejada (pulo do saltador, mergulho do voador) */
  plan: { x: number; y: number }[];
  baseY: number;
  cooldown: number;
  history: { from: EnemyState; to: EnemyState; tick: number }[];
  /** Chunk de origem no modo infinito (descarregado junto) */
  chunk: number;
}

export interface EnemyContext {
  player: Player;
  world: CollisionWorld;
  tick: number;
  spawn(p: Projectile): void;
}

/** Strategy Pattern: cada tipo de inimigo decide seu próximo estado e movimento */
export interface EnemyStrategy {
  readonly kind: EnemyKind;
  readonly flying: boolean;
  update(e: Enemy, ctx: EnemyContext): void;
  /** Pisão do jogador: derrota direta ou atordoamento */
  stomped(e: Enemy, tick: number): 'defeated' | 'stunned';
}

const SIZES: Record<EnemyKind, { w: number; h: number }> = {
  patroller: { w: 14, h: 12 },
  chaser: { w: 14, h: 14 },
  hopper: { w: 12, h: 12 },
  flyer: { w: 14, h: 10 },
  shooter: { w: 14, h: 16 },
  guardian: { w: 16, h: 16 },
};

let nextId = 1;

export function createEnemy(kind: EnemyKind, col: number, row: number, chunk = -1): Enemy {
  const size = SIZES[kind];
  const x = col * TILE + (TILE - size.w) / 2;
  const y = (row + 1) * TILE - size.h;
  const range = kind === 'guardian' ? 4 * TILE : kind === 'flyer' ? 3 * TILE : 6 * TILE;
  const strategy = STRATEGIES[kind];
  return {
    id: nextId++,
    kind,
    body: createBody(x, y, size.w, size.h),
    state: kind === 'hopper' || kind === 'shooter' ? 'idle' : 'patrol',
    stateTicks: 0,
    facing: -1,
    region: { min: x - range, max: x + range },
    detect: kind === 'shooter' ? 10 * TILE : kind === 'flyer' ? 7 * TILE : 6 * TILE,
    target: null,
    plan: [],
    baseY: strategy.flying ? y - 2 * TILE : y,
    cooldown: 0,
    history: [],
    chunk,
  };
}

const center = (b: Body) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

function playerDistance(e: Enemy, p: Player): { dx: number; dy: number; dist: number } {
  const a = center(e.body);
  const b = center(p.body);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return { dx, dy, dist: Math.hypot(dx, dy) };
}

/** Há chão à frente? (o andarilho não cai das bordas nem entra em perigos) */
function groundAhead(e: Enemy, world: CollisionWorld): boolean {
  const b = e.body;
  const col = Math.floor((e.facing > 0 ? b.x + b.w + 1 : b.x - 1) / TILE);
  const row = Math.floor((b.y + b.h + 1) / TILE);
  const floor = world.solidity(col, row);
  return floor !== Solidity.None && !isHazardTile(world.map.get(col, row - 1));
}

/** Caminha no sentido atual com gravidade, virando em paredes, bordas e limites da região */
function walk(e: Enemy, ctx: EnemyContext, speed: number, turn = true): void {
  const b = e.body;
  if (turn && b.onGround && (!groundAhead(e, ctx.world) || (e.facing < 0 && b.x <= e.region.min) || (e.facing > 0 && b.x >= e.region.max))) {
    e.facing = e.facing > 0 ? -1 : 1;
  }
  b.vx = e.facing * speed;
  const { dx, dy } = integrate(b, 0, PHYSICS.gravity, DT);
  moveBody(b, ctx.world, dx, dy);
  if (b.wall && turn) e.facing = b.wall > 0 ? -1 : 1;
}

function fall(e: Enemy, ctx: EnemyContext): void {
  const b = e.body;
  b.vx = 0;
  const { dx, dy } = integrate(b, 0, PHYSICS.gravity, DT);
  moveBody(b, ctx.world, dx, dy);
}

// #region snippet:enemy-strategies
const patroller: EnemyStrategy = {
  kind: 'patroller',
  flying: false,
  update(e, ctx) {
    walk(e, ctx, 38);
  },
  stomped: () => 'defeated',
};

/** Detecta o jogador (alerta), persegue e desiste quando ele se afasta */
const chaser: EnemyStrategy = {
  kind: 'chaser',
  flying: false,
  update(e, ctx) {
    const { dx, dy, dist } = playerDistance(e, ctx.player);
    const sees = dist < e.detect && Math.abs(dy) < 2.5 * TILE;
    switch (e.state) {
      case 'patrol':
        walk(e, ctx, 32);
        if (sees) transition(e, 'alert', ctx.tick);
        break;
      case 'alert':
        e.facing = dx >= 0 ? 1 : -1;
        e.target = center(ctx.player.body);
        fall(e, ctx);
        if (e.stateTicks > 24) transition(e, 'chase', ctx.tick);
        break;
      case 'chase':
        e.target = center(ctx.player.body);
        e.facing = dx >= 0 ? 1 : -1;
        if (groundAhead(e, ctx.world)) walk(e, ctx, 82, false);
        else fall(e, ctx);
        if (dist > e.detect * 1.6) transition(e, 'recover', ctx.tick);
        break;
      case 'recover':
        e.target = null;
        fall(e, ctx);
        if (e.stateTicks > 40) transition(e, 'patrol', ctx.tick);
        break;
      default:
        fall(e, ctx);
    }
  },
  stomped: () => 'defeated',
};

/** Espera parado e salta em direção ao jogador; a trajetória do salto é planejada com a física real */
const hopper: EnemyStrategy = {
  kind: 'hopper',
  flying: false,
  update(e, ctx) {
    const b = e.body;
    const { dx, dist } = playerDistance(e, ctx.player);
    switch (e.state) {
      case 'idle':
        fall(e, ctx);
        if (b.onGround && dist < e.detect && e.stateTicks > 30) {
          e.facing = dx >= 0 ? 1 : -1;
          e.target = center(ctx.player.body);
          b.vx = Math.max(-90, Math.min(90, dx * 1.1));
          b.vy = -380;
          e.plan = planArc(b, ctx.world);
          transition(e, 'attack', ctx.tick);
        }
        break;
      case 'attack': {
        const { dx: mx, dy: my } = integrate(b, 0, PHYSICS.gravity, DT);
        moveBody(b, ctx.world, mx, my);
        if (b.onGround && e.stateTicks > 2) transition(e, 'recover', ctx.tick);
        break;
      }
      case 'recover':
        fall(e, ctx);
        if (e.stateTicks > 40) {
          e.plan = [];
          transition(e, 'idle', ctx.tick);
        }
        break;
      default:
        fall(e, ctx);
    }
  },
  stomped: () => 'defeated',
};

/** Voa em onda, mergulha no ponto onde viu o jogador e volta à altura de patrulha */
const flyer: EnemyStrategy = {
  kind: 'flyer',
  flying: true,
  update(e, ctx) {
    const b = e.body;
    const { dx, dy, dist } = playerDistance(e, ctx.player);
    switch (e.state) {
      case 'patrol': {
        if ((e.facing < 0 && b.x <= e.region.min) || (e.facing > 0 && b.x >= e.region.max)) e.facing = e.facing > 0 ? -1 : 1;
        const targetY = e.baseY + Math.sin(ctx.tick / 20 + e.id) * 6;
        moveBody(b, ctx.world, e.facing * 42 * DT, (targetY - b.y) * 0.2);
        if (b.wall) e.facing = b.wall > 0 ? -1 : 1;
        if (dist < e.detect && dy > 0 && e.cooldown <= 0) transition(e, 'alert', ctx.tick);
        break;
      }
      case 'alert':
        e.target = center(ctx.player.body);
        e.facing = dx >= 0 ? 1 : -1;
        e.plan = [center(b), e.target];
        if (e.stateTicks > 20) transition(e, 'attack', ctx.tick);
        break;
      case 'attack': {
        const t = e.target!;
        const c = center(b);
        const len = Math.hypot(t.x - c.x, t.y - c.y);
        if (len < 4 || e.stateTicks > 90) {
          transition(e, 'recover', ctx.tick);
          break;
        }
        const speed = 150 * DT;
        moveBody(b, ctx.world, ((t.x - c.x) / len) * Math.min(speed, len), ((t.y - c.y) / len) * Math.min(speed, len));
        if (b.wall || b.ceiling || b.onGround) transition(e, 'recover', ctx.tick);
        break;
      }
      case 'recover': {
        e.plan = [];
        e.target = null;
        const up = Math.max(-60 * DT, e.baseY - b.y);
        moveBody(b, ctx.world, 0, up);
        if (Math.abs(b.y - e.baseY) < 1 || e.stateTicks > 120) {
          e.cooldown = 60;
          transition(e, 'patrol', ctx.tick);
        }
        break;
      }
      default:
        break;
    }
    if (e.cooldown > 0) e.cooldown--;
  },
  stomped: () => 'defeated',
};

/** Fica parado; ao ver o jogador, sinaliza (alerta) e dispara um projétil horizontal */
const shooter: EnemyStrategy = {
  kind: 'shooter',
  flying: false,
  update(e, ctx) {
    const { dx, dy, dist } = playerDistance(e, ctx.player);
    const sees = dist < e.detect && Math.abs(dy) < 3 * TILE;
    fall(e, ctx);
    switch (e.state) {
      case 'idle':
        if (sees) {
          e.facing = dx >= 0 ? 1 : -1;
          transition(e, 'alert', ctx.tick);
        }
        break;
      case 'alert':
        e.target = center(ctx.player.body);
        e.facing = dx >= 0 ? 1 : -1;
        if (e.stateTicks > 36) transition(e, 'attack', ctx.tick);
        break;
      case 'attack': {
        const b = e.body;
        ctx.spawn({
          x: e.facing > 0 ? b.x + b.w : b.x - 8,
          y: b.y + 4,
          w: 8,
          h: 6,
          vx: e.facing * 150,
          vy: 0,
          gravity: false,
          ttl: 180,
          ground: false,
        });
        transition(e, 'recover', ctx.tick);
        break;
      }
      case 'recover':
        if (e.stateTicks > 80) transition(e, sees ? 'alert' : 'idle', ctx.tick);
        break;
      default:
        break;
    }
  },
  stomped: () => 'defeated',
};

/** Guarda uma região: persegue o intruso dentro dela; um pisão o atordoa, o segundo o derrota */
const guardian: EnemyStrategy = {
  kind: 'guardian',
  flying: false,
  update(e, ctx) {
    const b = e.body;
    const p = center(ctx.player.body);
    const inside = p.x >= e.region.min && p.x <= e.region.max + b.w && Math.abs(p.y - center(b).y) < 4 * TILE;
    switch (e.state) {
      case 'patrol':
        walk(e, ctx, 30);
        if (inside) transition(e, 'chase', ctx.tick);
        break;
      case 'chase': {
        e.target = p;
        const dir = p.x >= center(b).x ? 1 : -1;
        e.facing = dir;
        const atEdge = (dir < 0 && b.x <= e.region.min) || (dir > 0 && b.x >= e.region.max);
        if (atEdge || !groundAhead(e, ctx.world)) fall(e, ctx);
        else walk(e, ctx, 64, false);
        if (!inside) transition(e, 'patrol', ctx.tick);
        break;
      }
      case 'stunned':
        fall(e, ctx);
        if (e.stateTicks > 150) transition(e, 'patrol', ctx.tick);
        break;
      default:
        fall(e, ctx);
    }
  },
  stomped: (e) => (e.state === 'stunned' ? 'defeated' : 'stunned'),
};
// #endregion

export const STRATEGIES: Readonly<Record<EnemyKind, EnemyStrategy>> = { patroller, chaser, hopper, flyer, shooter, guardian };

export function updateEnemy(e: Enemy, ctx: EnemyContext): void {
  if (e.state === 'defeated') {
    e.stateTicks++;
    return;
  }
  STRATEGIES[e.kind].update(e, ctx);
  e.stateTicks++;
}

/** Inimigo perigoso ao toque neste estado */
export function isHarmful(e: Enemy): boolean {
  return e.state !== 'defeated' && e.state !== 'stunned';
}

/** Simula o arco de um salto já iniciado (sem alterar o corpo real) */
function planArc(body: Body, world: CollisionWorld): { x: number; y: number }[] {
  const ghost: Body = { ...body, contacts: [], ceiling: null };
  const checks = world.checks;
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i < 90; i++) {
    const { dx, dy } = integrate(ghost, 0, PHYSICS.gravity, DT);
    moveBody(ghost, world, dx, dy);
    points.push({ x: ghost.x + ghost.w / 2, y: ghost.y + ghost.h / 2 });
    if (ghost.onGround) break;
  }
  world.checks = checks;
  return points;
}

export function stepProjectile(p: Projectile, world: CollisionWorld): boolean {
  if (p.gravity) p.vy = Math.min(p.vy + PHYSICS.gravity * 0.5 * DT, PHYSICS.maxFall);
  p.x += p.vx * DT;
  p.y += p.vy * DT;
  p.ttl--;
  if (p.ttl <= 0) return false;
  const col = Math.floor((p.x + p.w / 2) / TILE);
  const row = Math.floor((p.y + p.h / 2) / TILE);
  if (world.solidity(col, row) === Solidity.Solid) return false;
  if (p.ground && world.solidity(col, Math.floor((p.y + p.h + 2) / TILE)) === Solidity.None) return false;
  return true;
}
