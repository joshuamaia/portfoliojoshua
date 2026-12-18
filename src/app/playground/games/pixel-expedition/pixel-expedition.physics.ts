import { MAX_SUBSTEP, PHYSICS, TILE } from './pixel-expedition.config';
import { CollisionWorld, Platform, Solidity } from './pixel-expedition.tilemap';
import { Tile } from './pixel-expedition.tiles';
import { Rect } from './pixel-expedition.vector';

const EPS = 0.001;

/** Ponto de contato (Modo Desenvolvedor): posição e normal da superfície */
export interface Contact {
  x: number;
  y: number;
  nx: number;
  ny: number;
}

export interface Body extends Rect {
  vx: number;
  vy: number;
  onGround: boolean;
  /** Tile sob os pés no último pouso (gelo muda o atrito) */
  ground: Tile;
  /** Plataforma móvel em que o corpo está apoiado */
  platform: Platform | null;
  /** -1/1 quando bateu em parede à esquerda/direita neste tick */
  wall: number;
  /** Célula atingida pela cabeça neste tick (caixotes e tijolos) */
  ceiling: { col: number; row: number } | null;
  contacts: Contact[];
}

export function createBody(x: number, y: number, w: number, h: number): Body {
  return { x, y, w, h, vx: 0, vy: 0, onGround: false, ground: Tile.Empty, platform: null, wall: 0, ceiling: null, contacts: [] };
}

// #region snippet:semi-implicit-euler
/**
 * Semi-Implicit Euler: atualiza a velocidade com a aceleração e só então a posição
 * com a velocidade nova. Com passo fixo, é estável para gravidade constante e
 * conserva melhor a energia que o Euler explícito (que usa a velocidade antiga).
 */
export function integrate(body: Body, ax: number, ay: number, dt: number, maxFall: number = PHYSICS.maxFall): { dx: number; dy: number } {
  body.vx += ax * dt;
  body.vy = Math.min(body.vy + ay * dt, maxFall);
  return { dx: body.vx * dt, dy: body.vy * dt };
}
// #endregion

// #region snippet:aabb-substeps
/**
 * Move o corpo eixo por eixo em subpassos de no máximo MAX_SUBSTEP px.
 * Cada subpasso testa só as células que o AABB passou a ocupar, então um corpo
 * rápido não atravessa um tile (o subpasso é menor que meio tile).
 */
export function moveBody(body: Body, world: CollisionWorld, dx: number, dy: number): void {
  body.wall = 0;
  body.ceiling = null;
  body.contacts.length = 0;
  moveX(body, world, dx);
  body.onGround = false;
  body.platform = null;
  moveY(body, world, dy);
}

function moveX(body: Body, world: CollisionWorld, dx: number): void {
  if (dx === 0) return;
  const steps = Math.ceil(Math.abs(dx) / MAX_SUBSTEP);
  const step = dx / steps;
  const top = Math.floor(body.y / TILE);
  const bottom = Math.floor((body.y + body.h - EPS) / TILE);
  for (let i = 0; i < steps; i++) {
    body.x += step;
    const col = step > 0 ? Math.floor((body.x + body.w - EPS) / TILE) : Math.floor(body.x / TILE);
    for (let row = top; row <= bottom; row++) {
      if (world.solidity(col, row) !== Solidity.Solid) continue;
      body.x = step > 0 ? col * TILE - body.w : (col + 1) * TILE;
      body.vx = 0;
      body.wall = step > 0 ? 1 : -1;
      body.contacts.push({ x: step > 0 ? col * TILE : (col + 1) * TILE, y: body.y + body.h / 2, nx: -body.wall, ny: 0 });
      return;
    }
  }
}

function moveY(body: Body, world: CollisionWorld, dy: number): void {
  if (dy === 0) return;
  const steps = Math.ceil(Math.abs(dy) / MAX_SUBSTEP);
  const step = dy / steps;
  const left = Math.floor(body.x / TILE);
  const right = Math.floor((body.x + body.w - EPS) / TILE);
  for (let i = 0; i < steps; i++) {
    const prevBottom = body.y + body.h;
    body.y += step;
    if (step > 0) {
      const row = Math.floor((body.y + body.h - EPS) / TILE);
      const top = row * TILE;
      for (let col = left; col <= right; col++) {
        const s = world.solidity(col, row);
        if (s === Solidity.Solid || (s === Solidity.OneWay && prevBottom <= top + EPS)) {
          land(body, top, world.map.get(col, row), (col + 0.5) * TILE);
          return;
        }
      }
      for (const p of world.platforms) {
        world.checks++;
        if (body.x + body.w > p.x && body.x < p.x + p.w && prevBottom <= p.y + EPS && body.y + body.h >= p.y) {
          land(body, p.y, Tile.Empty, body.x + body.w / 2);
          body.platform = p;
          return;
        }
      }
    } else {
      const row = Math.floor(body.y / TILE);
      let hit = -1;
      for (let col = left; col <= right; col++) {
        if (world.solidity(col, row) !== Solidity.Solid) continue;
        // Bloco atingido: o mais próximo do centro da cabeça
        if (hit < 0 || Math.abs((col + 0.5) * TILE - (body.x + body.w / 2)) < Math.abs((hit + 0.5) * TILE - (body.x + body.w / 2))) hit = col;
      }
      if (hit >= 0) {
        body.y = (row + 1) * TILE;
        body.vy = 0;
        body.ceiling = { col: hit, row };
        body.contacts.push({ x: body.x + body.w / 2, y: body.y, nx: 0, ny: 1 });
        return;
      }
    }
  }
}

function land(body: Body, top: number, tile: Tile, contactX: number): void {
  body.y = top - body.h;
  body.vy = 0;
  body.onGround = true;
  body.ground = tile;
  body.contacts.push({ x: contactX, y: top, nx: 0, ny: -1 });
}
// #endregion

/** Células ocupadas pelo AABB (gatilhos, perigos, coleta) */
export function forEachCell(rect: Rect, visit: (col: number, row: number) => boolean | void): void {
  const left = Math.floor(rect.x / TILE);
  const right = Math.floor((rect.x + rect.w - EPS) / TILE);
  const top = Math.floor(rect.y / TILE);
  const bottom = Math.floor((rect.y + rect.h - EPS) / TILE);
  for (let row = top; row <= bottom; row++) for (let col = left; col <= right; col++) if (visit(col, row) === true) return;
}

// #region snippet:hazard-hitboxes
/**
 * Perigos com hitbox menor que o tile: espinhos ocupam a metade de baixo da
 * célula (com 2 px de folga nas laterais) e a lava começa 4 px abaixo do topo.
 * O jogo e o validador usam a mesma função, então o que o validador considera
 * seguro também é seguro em jogo.
 */
export function hazardAt(rect: Rect, tileAt: (col: number, row: number) => Tile): 'spikes' | 'lava' | null {
  let found: 'spikes' | 'lava' | null = null;
  forEachCell(rect, (col, row) => {
    const tile = tileAt(col, row);
    const x = col * TILE;
    const y = row * TILE;
    if (tile === Tile.Lava && rectsTouch(rect, x, y + 4, TILE, TILE - 4)) found = 'lava';
    else if (tile === Tile.Spikes && rectsTouch(rect, x + 2, y + 8, TILE - 4, TILE - 8)) found ??= 'spikes';
    return found === 'lava';
  });
  return found;
}

function rectsTouch(r: Rect, x: number, y: number, w: number, h: number): boolean {
  return r.x < x + w && r.x + r.w > x && r.y < y + h && r.y + r.h > y;
}
// #endregion
