import { DT, HURT_TICKS, PHYSICS, PLAYER_SIZE, POWER_UP_TICKS } from './pixel-expedition.config';
import { Body, createBody, forEachCell, integrate, moveBody } from './pixel-expedition.physics';
import { CollisionWorld } from './pixel-expedition.tilemap';
import { PowerUpKind, Tile, isWindTile } from './pixel-expedition.tiles';
import { approach } from './pixel-expedition.vector';

export interface PlayerInput {
  left: boolean;
  right: boolean;
  /** Botão de pulo mantido pressionado (altura variável) */
  jump: boolean;
  /** O botão de pulo foi pressionado neste tick (entra no buffer) */
  jumpPressed: boolean;
}

export const NO_INPUT: PlayerInput = { left: false, right: false, jump: false, jumpPressed: false };

/** Forças (acelerações, massa unitária) aplicadas no último tick: vetores do Modo Desenvolvedor */
export interface Forces {
  gravity: number;
  input: number;
  friction: number;
  wind: number;
}

export interface PowerState {
  shield: boolean;
  superJump: number;
  speed: number;
  invincibility: number;
}

export interface Player {
  body: Body;
  facing: 1 | -1;
  /** Ticks restantes de "coyote time" */
  coyote: number;
  /** Ticks restantes do pulo em buffer */
  buffer: number;
  /** Subindo com o botão mantido (o corte de pulo ainda pode ocorrer) */
  jumping: boolean;
  power: PowerState;
  /** Invulnerável após dano/reaparecimento */
  hurt: number;
  forces: Forces;
  /** Aceleração resultante do último tick (Δv/Δt) */
  ax: number;
  ay: number;
}

export interface PlayerStep {
  jumped: boolean;
  landed: boolean;
}

export function createPlayer(x: number, y: number): Player {
  return {
    body: createBody(x, y, PLAYER_SIZE.w, PLAYER_SIZE.h),
    facing: 1,
    coyote: 0,
    buffer: 0,
    jumping: false,
    power: { shield: false, superJump: 0, speed: 0, invincibility: 0 },
    hurt: 0,
    forces: { gravity: 0, input: 0, friction: 0, wind: 0 },
    ax: 0,
    ay: 0,
  };
}

export function clonePlayer(p: Player): Player {
  return {
    ...p,
    body: { ...p.body, contacts: [], ceiling: null },
    power: { ...p.power },
    forces: { ...p.forces },
  };
}

/** Vento sob o centro do corpo: -1, 0 ou 1 */
export function windAt(world: CollisionWorld, body: Body): number {
  let wind = 0;
  forEachCell(body, (col, row) => {
    const w = isWindTile(world.map.get(col, row));
    if (w) {
      wind = w;
      return true;
    }
    return false;
  });
  return wind;
}

// #region snippet:player-controller
/**
 * Um tick do jogador: entrada → forças → Semi-Implicit Euler → colisões.
 * Coyote time e buffer de pulo são contadores em ticks; o pulo de altura variável
 * corta a velocidade vertical quando o botão é solto durante a subida.
 */
export function stepPlayer(p: Player, input: PlayerInput, world: CollisionWorld, dt = DT): PlayerStep {
  const b = p.body;
  const wasGround = b.onGround;
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (dir) p.facing = dir as 1 | -1;

  const onIce = wasGround && b.ground === Tile.Ice;
  const accel = wasGround ? (onIce ? PHYSICS.iceAccel : PHYSICS.groundAccel) : PHYSICS.airAccel;
  const friction = wasGround ? (onIce ? PHYSICS.iceFriction : PHYSICS.groundFriction) : PHYSICS.airFriction;
  const maxRun = p.power.speed > 0 ? PHYSICS.speedBoostRun : PHYSICS.runSpeed;
  const vxBefore = b.vx;
  const vyBefore = b.vy;

  // Aceleração horizontal: entrada até a velocidade máxima; ao virar, entrada + atrito
  let inputAccel = 0;
  let frictionAccel = 0;
  if (dir !== 0) {
    const turning = b.vx !== 0 && Math.sign(b.vx) === -dir;
    if (turning || Math.abs(b.vx) < maxRun) inputAccel = dir * accel;
    if (turning) frictionAccel = dir * friction;
  } else if (b.vx !== 0) {
    frictionAccel = -Math.sign(b.vx) * friction;
  }
  const wind = windAt(world, b) * PHYSICS.windAccel;

  // Pulo: buffer (apertou antes de tocar o chão) + coyote (saiu da borda há pouco)
  p.coyote = wasGround ? PHYSICS.coyoteTicks : Math.max(0, p.coyote - 1);
  p.buffer = input.jumpPressed ? PHYSICS.jumpBufferTicks : Math.max(0, p.buffer - 1);
  let jumped = false;
  if (p.buffer > 0 && p.coyote > 0) {
    b.vy = -(p.power.superJump > 0 ? PHYSICS.superJumpVelocity : PHYSICS.jumpVelocity);
    p.buffer = 0;
    p.coyote = 0;
    p.jumping = true;
    jumped = true;
  } else if (p.jumping && !input.jump && b.vy < 0) {
    b.vy *= PHYSICS.jumpCut;
    p.jumping = false;
  }
  if (b.vy >= 0) p.jumping = false;

  // Velocidade: atrito sem inverter o sentido; vento soma até +60 px/s acima do máximo
  if (dir === 0) b.vx = approach(b.vx, 0, friction * dt);
  else b.vx += (inputAccel + frictionAccel) * dt;
  b.vx += wind * dt;
  const cap = maxRun + (wind !== 0 && Math.sign(wind) === Math.sign(b.vx) ? 60 : 0);
  if (Math.abs(b.vx) > cap) b.vx = Math.abs(vxBefore) <= cap ? Math.sign(b.vx) * cap : approach(b.vx, Math.sign(b.vx) * cap, friction * dt);
  const { dy } = integrate(b, 0, PHYSICS.gravity, dt);
  const dx = b.vx * dt;

  // Plataforma móvel: o corpo apoiado acompanha o deslocamento dela
  if (b.platform) {
    b.x += b.platform.dx;
    b.y += b.platform.dy;
  }
  moveBody(b, world, dx, dy);

  p.forces = { gravity: PHYSICS.gravity, input: inputAccel, friction: frictionAccel, wind };
  p.ax = (b.vx - vxBefore) / dt;
  p.ay = (b.vy - vyBefore) / dt;
  tickPowers(p);
  return { jumped, landed: !wasGround && b.onGround };
}
// #endregion

function tickPowers(p: Player): void {
  const pw = p.power;
  if (pw.superJump > 0) pw.superJump--;
  if (pw.speed > 0) pw.speed--;
  if (pw.invincibility > 0) pw.invincibility--;
  if (p.hurt > 0) p.hurt--;
}

// #region snippet:power-ups
export function applyPowerUp(p: Player, kind: PowerUpKind): void {
  switch (kind) {
    case 'shield':
      p.power.shield = true;
      break;
    case 'superJump':
      p.power.superJump = POWER_UP_TICKS.superJump;
      break;
    case 'speed':
      p.power.speed = POWER_UP_TICKS.speed;
      break;
    case 'invincibility':
      p.power.invincibility = POWER_UP_TICKS.invincibility;
      break;
  }
}

/**
 * Dano: a invencibilidade e a invulnerabilidade pós-dano ignoram o golpe;
 * o escudo absorve um golpe; sem proteção, o jogador perde uma vida.
 */
export function damage(p: Player): 'ignored' | 'shield' | 'life' {
  if (p.power.invincibility > 0 || p.hurt > 0) return 'ignored';
  if (p.power.shield) {
    p.power.shield = false;
    p.hurt = HURT_TICKS;
    return 'shield';
  }
  return 'life';
}
// #endregion

/**
 * Prevê a trajetória do jogador simulando a física real em uma cópia
 * (linha pontilhada do Modo Desenvolvedor e base do validador de alcançabilidade).
 */
export function predictTrajectory(
  player: Player,
  world: CollisionWorld,
  input: (tick: number) => PlayerInput,
  ticks: number,
): { x: number; y: number }[] {
  const ghost = clonePlayer(player);
  const checks = world.checks;
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i < ticks; i++) {
    stepPlayer(ghost, input(i), world);
    points.push({ x: ghost.body.x + ghost.body.w / 2, y: ghost.body.y + ghost.body.h });
    if (ghost.body.onGround && i > 2) break;
  }
  world.checks = checks;
  return points;
}
