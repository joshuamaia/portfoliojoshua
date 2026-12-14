import { Mulberry32 } from '../../core/random';
import { DT, OBSTACLES, PHYSICS, WORLD } from './neural-flight.config';

export interface Obstacle {
  /** Borda esquerda */
  x: number;
  gapTop: number;
  gapBottom: number;
  /** Ordem de criação (0, 1, 2…) */
  index: number;
  passed: boolean;
}

/** Semente dos obstáculos de uma geração: derivada da semente do treino e do número da geração */
export function obstacleSeed(seed: number, generation: number): number {
  let h = (seed ^ Math.imul(generation + 1, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  return (h ^ (h >>> 13)) >>> 0;
}

// #region snippet:world
/**
 * Mundo compartilhado: os portais não dependem dos agentes, então todos os agentes
 * de uma geração enfrentam exatamente a mesma sequência (fluxo aleatório próprio).
 */
export class FlightWorld {
  readonly obstacles: Obstacle[] = [];
  /** Distância percorrida (px) */
  distance = 0;
  /** Portais ultrapassados */
  passed = 0;
  ticks = 0;
  private created = 0;
  private lastCenter = WORLD.height / 2;

  constructor(private readonly rng: Mulberry32) {
    this.spawn(WORLD.width + 40);
  }

  get speed(): number {
    return Math.min(OBSTACLES.speedMax, OBSTACLES.speedStart + OBSTACLES.speedStep * this.passed);
  }

  /** Próximo portal à frente do planador (ainda não totalmente ultrapassado) */
  get next(): Obstacle {
    const limit = PHYSICS.gliderX - PHYSICS.radius;
    return this.obstacles.find((o) => o.x + OBSTACLES.width >= limit) ?? this.obstacles[this.obstacles.length - 1];
  }

  step(): void {
    const dx = this.speed * DT;
    this.ticks++;
    this.distance += dx;
    for (const obstacle of this.obstacles) {
      obstacle.x -= dx;
      if (!obstacle.passed && obstacle.x + OBSTACLES.width < PHYSICS.gliderX - PHYSICS.radius) {
        obstacle.passed = true;
        this.passed++;
      }
    }
    while (this.obstacles.length && this.obstacles[0].x + OBSTACLES.width < -10) this.obstacles.shift();
    const last = this.obstacles[this.obstacles.length - 1];
    if (last.x <= WORLD.width - OBSTACLES.spacing) this.spawn(last.x + OBSTACLES.spacing);
  }

  private spawn(x: number): void {
    const gap = Math.max(OBSTACLES.gapMin, OBSTACLES.gapStart - OBSTACLES.gapShrink * this.created);
    const min = OBSTACLES.margin + gap / 2;
    const max = WORLD.height - OBSTACLES.margin - gap / 2;
    const low = Math.max(min, this.lastCenter - OBSTACLES.maxShift);
    const high = Math.min(max, this.lastCenter + OBSTACLES.maxShift);
    const center = low + this.rng.next() * (high - low);
    this.lastCenter = center;
    this.obstacles.push({ x, gapTop: center - gap / 2, gapBottom: center + gap / 2, index: this.created++, passed: false });
  }
}
// #endregion

// #region snippet:collision
/** Círculo × retângulos do portal (acima e abaixo da abertura) e bordas do mundo */
export function collides(world: FlightWorld, y: number): boolean {
  const r = PHYSICS.radius;
  if (y - r < 0 || y + r > WORLD.height) return true;
  const cx = PHYSICS.gliderX;
  for (const o of world.obstacles) {
    if (o.x > cx + r || o.x + OBSTACLES.width < cx - r) continue;
    // Ponto do portal mais próximo do centro do círculo
    const nearestX = Math.max(o.x, Math.min(cx, o.x + OBSTACLES.width));
    const dx = cx - nearestX;
    if (y < o.gapTop + r) {
      const dy = y - Math.min(y, o.gapTop);
      if (dx * dx + dy * dy < r * r) return true;
    }
    if (y > o.gapBottom - r) {
      const dy = Math.max(y, o.gapBottom) - y;
      if (dx * dx + dy * dy < r * r) return true;
    }
  }
  return false;
}
// #endregion

// #region snippet:sensors
/**
 * As cinco entradas da rede, normalizadas para aproximadamente [-1, 1]:
 * altura, velocidade vertical, distância até o próximo portal e distâncias
 * verticais até o topo e a base da abertura.
 */
export function sense(world: FlightWorld, y: number, vy: number, out: Float64Array): Float64Array {
  const next = world.next;
  out[0] = (y / WORLD.height) * 2 - 1;
  out[1] = Math.max(-1, Math.min(1, vy / PHYSICS.maxFall));
  out[2] = Math.max(0, Math.min(1, (next.x + OBSTACLES.width - PHYSICS.gliderX) / WORLD.width));
  out[3] = (next.gapTop - y) / WORLD.height;
  out[4] = (next.gapBottom - y) / WORLD.height;
  return out;
}
// #endregion

// #region snippet:glider-physics
/** Integração de Euler semi-implícita com passo fixo: impulso (se permitido), gravidade, limite de queda */
export function integrate(state: { y: number; vy: number; cooldown: number }, flap: boolean): boolean {
  let flapped = false;
  if (flap && state.cooldown <= 0) {
    state.vy = PHYSICS.flapVelocity;
    state.cooldown = PHYSICS.minFlapTicks;
    flapped = true;
  }
  state.vy = Math.min(PHYSICS.maxFall, state.vy + PHYSICS.gravity * DT);
  state.y += state.vy * DT;
  if (state.cooldown > 0) state.cooldown--;
  return flapped;
}
// #endregion
