import { DT, PHYSICS, POWER_UP_TICKS, TILE } from './pixel-expedition.config';
import { createBody, hazardAt, integrate, moveBody } from './pixel-expedition.physics';
import { NO_INPUT, Player, PlayerInput, applyPowerUp, createPlayer, damage, stepPlayer } from './pixel-expedition.player';
import { CollisionWorld, GridMap, Platform } from './pixel-expedition.tilemap';
import { Tile } from './pixel-expedition.tiles';
import { Vector2D, approach, clamp, overlaps } from './pixel-expedition.vector';

/** Mapa de teste: chão nas linhas 12–13, 40 colunas */
function flatWorld(cols = 40, floor: Tile = Tile.Ground): CollisionWorld {
  const map = new GridMap(cols, 14);
  for (let c = 0; c < cols; c++) {
    map.set(c, 12, floor);
    map.set(c, 13, Tile.Ground);
  }
  return new CollisionWorld(map);
}

/** Jogador parado no chão da coluna `col` (já assentado por alguns ticks) */
function standing(world: CollisionWorld, col = 2): Player {
  const p = createPlayer(col * TILE + 2, 12 * TILE - 14);
  for (let i = 0; i < 3; i++) stepPlayer(p, NO_INPUT, world);
  return p;
}

const input = (partial: Partial<PlayerInput>): PlayerInput => ({ ...NO_INPUT, ...partial });

function jumpApex(world: CollisionWorld, p: Player, holdTicks: number): number {
  const startY = p.body.y;
  let minY = startY;
  for (let t = 0; t < 120; t++) {
    stepPlayer(p, input({ jump: t < holdTicks, jumpPressed: t === 0 }), world);
    minY = Math.min(minY, p.body.y);
    if (t > 2 && p.body.onGround) break;
  }
  return startY - minY;
}

describe('Expedição Pixel — vetores e utilitários', () => {
  it('Vector2D soma, escala, comprimento, produto escalar e normalização', () => {
    const v = new Vector2D(3, 4);
    expect(v.length()).toBe(5);
    expect(Vector2D.add(v, new Vector2D(1, 1))).toEqual(new Vector2D(4, 5));
    expect(Vector2D.sub(v, new Vector2D(1, 1))).toEqual(new Vector2D(2, 3));
    expect(Vector2D.dot(v, new Vector2D(2, 0))).toBe(6);
    expect(Vector2D.normalize(v).length()).toBeCloseTo(1, 10);
    expect(Vector2D.normalize(new Vector2D())).toEqual(new Vector2D());
    const acc = new Vector2D(1, 1).addScaled(new Vector2D(2, -2), 0.5).scale(2);
    expect(acc).toEqual(new Vector2D(4, 0));
    expect(v.clone()).not.toBe(v);
  });

  it('approach não ultrapassa o alvo; clamp e overlaps', () => {
    expect(approach(10, 0, 3)).toBe(7);
    expect(approach(1, 0, 3)).toBe(0);
    expect(approach(-1, 0, 3)).toBe(0);
    expect(clamp(5, 0, 3)).toBe(3);
    expect(overlaps({ x: 0, y: 0, w: 10, h: 10 }, { x: 9, y: 9, w: 5, h: 5 })).toBeTrue();
    expect(overlaps({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 5, h: 5 })).toBeFalse();
  });
});

describe('Expedição Pixel — física', () => {
  it('Semi-Implicit Euler atualiza a velocidade antes da posição', () => {
    const body = createBody(0, 0, 10, 10);
    body.vy = 100;
    const { dy } = integrate(body, 0, 600, 0.1, 10_000);
    expect(body.vy).toBeCloseTo(160, 10);
    // Euler explícito daria 100 × 0,1 = 10; o semi-implícito usa a velocidade nova
    expect(dy).toBeCloseTo(16, 10);
  });

  it('gravidade acelera a queda até a velocidade terminal e o corpo pousa alinhado ao chão', () => {
    const world = flatWorld();
    const p = createPlayer(32, 0);
    let maxVy = 0;
    for (let i = 0; i < 120 && !p.body.onGround; i++) {
      stepPlayer(p, NO_INPUT, world);
      maxVy = Math.max(maxVy, p.body.vy);
    }
    expect(p.body.onGround).toBeTrue();
    expect(p.body.y + p.body.h).toBe(12 * TILE);
    expect(maxVy).toBeLessThanOrEqual(PHYSICS.maxFall);
  });

  it('pulo completo alcança ~3,6 tiles; pulo curto (botão solto cedo) fica bem mais baixo', () => {
    const world = flatWorld();
    const full = jumpApex(world, standing(world), 60);
    const short = jumpApex(world, standing(world), 3);
    expect(full / TILE).toBeGreaterThan(3.4);
    expect(full / TILE).toBeLessThan(3.8);
    expect(short).toBeLessThan(full * 0.5);
  });

  it('pulo em corrida cobre ~4,5 tiles na horizontal', () => {
    const world = flatWorld(60);
    const p = standing(world);
    for (let i = 0; i < 30; i++) stepPlayer(p, input({ right: true }), world);
    expect(p.body.vx).toBe(PHYSICS.runSpeed);
    const x0 = p.body.x;
    for (let t = 0; t < 120; t++) {
      stepPlayer(p, input({ right: true, jump: true, jumpPressed: t === 0 }), world);
      if (t > 2 && p.body.onGround) break;
    }
    const tiles = (p.body.x - x0) / TILE;
    expect(tiles).toBeGreaterThan(4.2);
    expect(tiles).toBeLessThan(4.8);
  });

  it('coyote time: pular até 6 ticks depois de sair da borda ainda funciona', () => {
    const map = new GridMap(30, 14);
    for (let c = 0; c < 6; c++) map.set(c, 12, Tile.Ground);
    const world = new CollisionWorld(map);
    const tryJump = (delay: number) => {
      const p = createPlayer(5 * TILE + 2, 12 * TILE - 14);
      p.body.onGround = true;
      p.body.vx = PHYSICS.runSpeed;
      let airborne = 0;
      for (let t = 0; t < 40; t++) {
        if (!p.body.onGround) airborne++;
        const press = airborne === delay;
        stepPlayer(p, input({ right: true, jump: press, jumpPressed: press }), world);
        if (press) return p.body.vy < 0;
      }
      return false;
    };
    expect(tryJump(3)).toBeTrue();
    expect(tryJump(5)).toBeTrue();
    expect(tryJump(9)).toBeFalse();
  });

  it('buffer de pulo: apertar pouco antes de tocar o chão pula ao pousar', () => {
    const world = flatWorld();
    const run = (early: number) => {
      const p = createPlayer(40, 12 * TILE - 14 - 60);
      // Mede quantos ticks faltam para pousar
      const probe = createPlayer(40, 12 * TILE - 14 - 60);
      let landTick = 0;
      while (!probe.body.onGround && landTick < 120) {
        stepPlayer(probe, NO_INPUT, world);
        landTick++;
      }
      let jumped = false;
      for (let t = 0; t < landTick + 3; t++) {
        const press = t === landTick - early;
        stepPlayer(p, input({ jump: true, jumpPressed: press }), world);
        if (t >= landTick - 1 && p.body.vy < 0) jumped = true;
      }
      return jumped;
    };
    expect(run(4)).toBeTrue();
    expect(run(12)).toBeFalse();
  });

  it('atrito para o corpo no chão normal; no gelo ele desliza muito mais', () => {
    const slide = (floor: Tile) => {
      const world = flatWorld(60, floor);
      const p = standing(world);
      p.body.vx = PHYSICS.runSpeed;
      const x0 = p.body.x;
      for (let i = 0; i < 120; i++) stepPlayer(p, NO_INPUT, world);
      expect(p.body.vx).toBe(0);
      return p.body.x - x0;
    };
    const normal = slide(Tile.Ground);
    const ice = slide(Tile.Ice);
    expect(ice).toBeGreaterThan(normal * 5);
  });

  it('vento empurra o corpo no ar', () => {
    const world = flatWorld();
    for (let r = 0; r < 12; r++) for (let c = 0; c < 40; c++) world.map.set(c, r, Tile.WindRight);
    const p = createPlayer(100, 40);
    stepPlayer(p, NO_INPUT, world);
    stepPlayer(p, NO_INPUT, world);
    expect(p.body.vx).toBeGreaterThan(0);
    expect(p.forces.wind).toBe(PHYSICS.windAccel);
  });

  it('paredes param o movimento horizontal e registram o contato', () => {
    const world = flatWorld();
    for (let r = 0; r < 12; r++) world.map.set(10, r, Tile.Ground);
    const body = createBody(8 * TILE, 11 * TILE, 12, 14);
    body.vx = 100;
    moveBody(body, world, 30, 0);
    expect(body.x + body.w).toBe(10 * TILE);
    expect(body.wall).toBe(1);
    expect(body.vx).toBe(0);
    expect(body.contacts.length).toBe(1);
  });

  it('corpo muito rápido não atravessa uma parede de 1 tile (subpassos)', () => {
    const world = flatWorld();
    for (let r = 0; r < 12; r++) world.map.set(10, r, Tile.Ground);
    const body = createBody(2 * TILE, 10 * TILE, 12, 14);
    moveBody(body, world, 2000 * DT * 20, 0);
    expect(body.x + body.w).toBeLessThanOrEqual(10 * TILE);
  });

  it('teto para a subida e informa a célula atingida (blocos)', () => {
    const world = flatWorld();
    world.map.set(5, 8, Tile.CoinBlock);
    const body = createBody(5 * TILE + 2, 10 * TILE, 12, 14);
    body.vy = -400;
    moveBody(body, world, 0, -40);
    expect(body.vy).toBe(0);
    expect(body.ceiling).toEqual({ col: 5, row: 8 });
    expect(body.y).toBe(9 * TILE);
  });

  it('plataforma de passagem única: atravessa por baixo e sustenta quem cai por cima', () => {
    const world = flatWorld();
    for (let c = 4; c < 8; c++) world.map.set(c, 9, Tile.OneWay);
    const up = createBody(5 * TILE, 10 * TILE, 12, 14);
    moveBody(up, world, 0, -30);
    expect(up.ceiling).toBeNull();
    expect(up.y).toBe(10 * TILE - 30);
    const down = createBody(5 * TILE, 9 * TILE - 20, 12, 14);
    down.vy = 200;
    moveBody(down, world, 0, 10);
    expect(down.onGround).toBeTrue();
    expect(down.y + down.h).toBe(9 * TILE);
  });

  it('plataforma móvel carrega o corpo apoiado', () => {
    const world = new CollisionWorld(new GridMap(40, 14));
    const platform: Platform = { id: 1, x: 64, y: 120, w: 48, h: 6, dx: 0, dy: 0 };
    world.platforms = [platform];
    const p = createPlayer(70, 120 - 14 - 4);
    for (let i = 0; i < 10; i++) stepPlayer(p, NO_INPUT, world);
    expect(p.body.platform).toBe(platform);
    const x0 = p.body.x;
    platform.x += 2;
    platform.dx = 2;
    stepPlayer(p, NO_INPUT, world);
    expect(p.body.x).toBeCloseTo(x0 + 2, 5);
  });

  it('espinhos só ferem na metade de baixo da célula; lava a partir de 4 px', () => {
    const map = new GridMap(10, 10);
    map.set(3, 5, Tile.Spikes);
    map.set(6, 5, Tile.Lava);
    const at = (x: number, y: number) => hazardAt({ x, y, w: 12, h: 14 }, (c, r) => map.get(c, r));
    expect(at(3 * TILE, 5 * TILE - 14 + 6)).toBeNull();
    expect(at(3 * TILE, 5 * TILE - 14 + 10)).toBe('spikes');
    expect(at(6 * TILE, 5 * TILE - 14 + 3)).toBeNull();
    expect(at(6 * TILE, 5 * TILE - 14 + 6)).toBe('lava');
  });

  it('blocos alternados mudam de solidez com a fase', () => {
    const world = flatWorld();
    world.map.set(3, 3, Tile.ToggleA);
    world.map.set(4, 3, Tile.ToggleB);
    world.togglePhase = 0;
    expect(world.solidity(3, 3)).toBe(1);
    expect(world.solidity(4, 3)).toBe(0);
    world.togglePhase = 1;
    expect(world.solidity(3, 3)).toBe(0);
    expect(world.solidity(4, 3)).toBe(1);
  });
});

describe('Expedição Pixel — poderes e dano', () => {
  it('super pulo alcança mais alto e velocidade aumenta a corrida máxima', () => {
    const world = flatWorld(80);
    const normal = jumpApex(world, standing(world), 60);
    const boosted = standing(world);
    applyPowerUp(boosted, 'superJump');
    expect(jumpApex(world, boosted, 60)).toBeGreaterThan(normal * 1.4);
    const fast = standing(world);
    applyPowerUp(fast, 'speed');
    for (let i = 0; i < 40; i++) stepPlayer(fast, input({ right: true }), world);
    expect(fast.body.vx).toBe(PHYSICS.speedBoostRun);
  });

  it('poderes temporários expiram', () => {
    const world = flatWorld();
    const p = standing(world);
    applyPowerUp(p, 'invincibility');
    expect(p.power.invincibility).toBe(POWER_UP_TICKS.invincibility);
    for (let i = 0; i < POWER_UP_TICKS.invincibility; i++) stepPlayer(p, NO_INPUT, world);
    expect(p.power.invincibility).toBe(0);
  });

  it('dano: invencibilidade ignora, escudo absorve um golpe, depois perde vida', () => {
    const p = createPlayer(0, 0);
    applyPowerUp(p, 'invincibility');
    expect(damage(p)).toBe('ignored');
    p.power.invincibility = 0;
    applyPowerUp(p, 'shield');
    expect(damage(p)).toBe('shield');
    expect(p.power.shield).toBeFalse();
    // Invulnerável logo após perder o escudo
    expect(damage(p)).toBe('ignored');
    p.hurt = 0;
    expect(damage(p)).toBe('life');
  });
});
