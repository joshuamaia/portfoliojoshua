import { DT, PHYSICS, TILE } from './pixel-expedition.config';
import { Projectile } from './pixel-expedition.enemies';
import { Body, createBody, integrate, moveBody } from './pixel-expedition.physics';
import { Player } from './pixel-expedition.player';
import { CollisionWorld } from './pixel-expedition.tilemap';

export type BossId = 'moss-golem' | 'crystal-bat' | 'frost-sentinel' | 'shadow-architect';
export type BossState = 'dormant' | 'intro' | 'idle' | 'telegraph' | 'attack' | 'recover' | 'hurt' | 'transition' | 'defeated';
export type BossAttack = 'charge' | 'leap' | 'volley' | 'swoop';
/** Mudança de cenário ao entrar no estágio (chefe final) */
export type SceneChange = 'lava-floor' | 'restore-floor' | null;

export interface BossStage {
  hp: number;
  /** Ataques em ordem cíclica (padrão aprendível, não aleatório) */
  attacks: readonly BossAttack[];
  speed: number;
  telegraph: number;
  recover: number;
  flying: boolean;
  scene: SceneChange;
}

export interface BossDef {
  id: BossId;
  w: number;
  h: number;
  stages: readonly BossStage[];
}

// #region snippet:boss-defs
/** Chefes descritos por dados: o mesmo motor de estados executa todos */
export const BOSSES: Readonly<Record<BossId, BossDef>> = {
  'moss-golem': {
    id: 'moss-golem',
    w: 28,
    h: 28,
    stages: [{ hp: 3, attacks: ['charge', 'charge', 'leap'], speed: 150, telegraph: 45, recover: 90, flying: false, scene: null }],
  },
  'crystal-bat': {
    id: 'crystal-bat',
    w: 26,
    h: 18,
    stages: [{ hp: 3, attacks: ['volley', 'swoop'], speed: 120, telegraph: 40, recover: 100, flying: true, scene: null }],
  },
  'frost-sentinel': {
    id: 'frost-sentinel',
    w: 26,
    h: 30,
    stages: [{ hp: 4, attacks: ['leap', 'volley', 'charge'], speed: 165, telegraph: 38, recover: 85, flying: false, scene: null }],
  },
  'shadow-architect': {
    id: 'shadow-architect',
    w: 28,
    h: 30,
    stages: [
      { hp: 3, attacks: ['charge', 'volley'], speed: 160, telegraph: 40, recover: 85, flying: false, scene: null },
      { hp: 3, attacks: ['swoop', 'volley'], speed: 130, telegraph: 36, recover: 95, flying: true, scene: 'lava-floor' },
      { hp: 3, attacks: ['leap', 'charge', 'volley'], speed: 190, telegraph: 28, recover: 75, flying: false, scene: 'restore-floor' },
    ],
  },
};
// #endregion

export const BOSS_TRANSITIONS: Readonly<Record<BossState, readonly BossState[]>> = {
  dormant: ['intro'],
  intro: ['idle'],
  idle: ['telegraph'],
  telegraph: ['attack'],
  attack: ['recover'],
  recover: ['idle', 'hurt'],
  hurt: ['idle', 'transition', 'defeated'],
  transition: ['idle'],
  defeated: [],
};

export interface Boss {
  def: BossDef;
  body: Body;
  state: BossState;
  stateTicks: number;
  stage: number;
  hp: number;
  attackIndex: number;
  facing: 1 | -1;
  /** Arena (px): limites horizontais, teto e piso */
  arena: { minX: number; maxX: number; top: number; floor: number };
  target: { x: number; y: number } | null;
  shots: number;
  /** Cenário pendente para o mundo aplicar (o chefe não altera o mapa diretamente) */
  scene: SceneChange;
  history: { from: BossState; to: BossState; tick: number }[];
}

export interface BossContext {
  player: Player;
  world: CollisionWorld;
  tick: number;
  spawn(p: Projectile): void;
}

export function createBoss(id: BossId, col: number, row: number, arena: Boss['arena']): Boss {
  const def = BOSSES[id];
  return {
    def,
    body: createBody(col * TILE, (row + 1) * TILE - def.h, def.w, def.h),
    state: 'dormant',
    stateTicks: 0,
    stage: 0,
    hp: def.stages[0].hp,
    attackIndex: 0,
    facing: -1,
    arena,
    target: null,
    shots: 0,
    scene: null,
    history: [],
  };
}

export function bossStage(boss: Boss): BossStage {
  return boss.def.stages[boss.stage];
}

export function setBossState(boss: Boss, to: BossState, tick: number): void {
  if (boss.state === to) return;
  if (!BOSS_TRANSITIONS[boss.state].includes(to)) throw new Error(`Transição inválida do chefe: ${boss.state} → ${to}`);
  boss.history.unshift({ from: boss.state, to, tick });
  if (boss.history.length > 6) boss.history.pop();
  boss.state = to;
  boss.stateTicks = 0;
}

const centerOf = (b: Body) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

/** Chefe vulnerável a pisões (atordoado depois de atacar) */
export function bossVulnerable(boss: Boss): boolean {
  return boss.state === 'recover';
}

/** Toque lateral causa dano ao jogador */
export function bossHarmful(boss: Boss): boolean {
  return boss.state === 'idle' || boss.state === 'telegraph' || boss.state === 'attack';
}

// #region snippet:boss-fsm
export function updateBoss(boss: Boss, ctx: BossContext): void {
  const stage = bossStage(boss);
  const b = boss.body;
  const p = centerOf(ctx.player.body);
  const c = centerOf(b);
  boss.stateTicks++;
  switch (boss.state) {
    case 'dormant':
      if (p.x > boss.arena.minX + 2 * TILE) setBossState(boss, 'intro', ctx.tick);
      break;
    case 'intro':
      settle(boss, ctx);
      if (boss.stateTicks > 60) setBossState(boss, 'idle', ctx.tick);
      break;
    case 'idle':
      boss.facing = p.x >= c.x ? 1 : -1;
      if (stage.flying) hover(boss, p.x, ctx);
      else settle(boss, ctx);
      if (boss.stateTicks > 40) setBossState(boss, 'telegraph', ctx.tick);
      break;
    case 'telegraph':
      boss.target = p;
      boss.facing = p.x >= c.x ? 1 : -1;
      if (!stage.flying) settle(boss, ctx);
      if (boss.stateTicks >= stage.telegraph) {
        startAttack(boss, ctx);
        setBossState(boss, 'attack', ctx.tick);
      }
      break;
    case 'attack':
      if (runAttack(boss, ctx)) {
        boss.attackIndex = (boss.attackIndex + 1) % stage.attacks.length;
        setBossState(boss, 'recover', ctx.tick);
      }
      break;
    case 'recover':
      // Atordoado: o voador desce até uma altura alcançável com um pulo
      if (stage.flying) {
        const low = boss.arena.floor - 1.5 * TILE - b.h;
        moveBody(b, ctx.world, 0, Math.max(-2, Math.min(2, (low - b.y) * 0.15)));
      } else settle(boss, ctx);
      if (boss.stateTicks >= stage.recover) setBossState(boss, 'idle', ctx.tick);
      break;
    case 'hurt':
      if (!stage.flying) settle(boss, ctx);
      if (boss.stateTicks >= 40) {
        if (boss.hp > 0) setBossState(boss, 'idle', ctx.tick);
        else if (boss.stage + 1 < boss.def.stages.length) {
          boss.stage++;
          boss.hp = bossStage(boss).hp;
          boss.attackIndex = 0;
          boss.scene = bossStage(boss).scene;
          setBossState(boss, 'transition', ctx.tick);
        } else setBossState(boss, 'defeated', ctx.tick);
      }
      break;
    case 'transition':
      if (bossStage(boss).flying) hover(boss, (boss.arena.minX + boss.arena.maxX) / 2, ctx);
      else settle(boss, ctx);
      if (boss.stateTicks > 90) setBossState(boss, 'idle', ctx.tick);
      break;
    case 'defeated':
      settle(boss, ctx);
      break;
  }
}

/** Pisão no chefe atordoado: perde 1 de vida e fica invulnerável (hurt) */
export function hitBoss(boss: Boss, tick: number): boolean {
  if (!bossVulnerable(boss)) return false;
  boss.hp--;
  setBossState(boss, 'hurt', tick);
  return true;
}
// #endregion

function startAttack(boss: Boss, ctx: BossContext): void {
  const stage = bossStage(boss);
  const b = boss.body;
  const kind = stage.attacks[boss.attackIndex];
  boss.shots = 0;
  if (kind === 'leap') {
    // Salto balístico: vx calculado para pousar onde o jogador estava
    const vy = 560;
    const air = (2 * vy) / PHYSICS.gravity;
    const dx = (boss.target?.x ?? b.x) - (b.x + b.w / 2);
    b.vy = -vy;
    b.vx = Math.max(-stage.speed * 1.4, Math.min(stage.speed * 1.4, dx / air));
    b.onGround = false;
  } else if (kind === 'charge') {
    b.vx = boss.facing * stage.speed;
  }
  void ctx;
}

/** Executa o ataque atual; devolve true quando ele termina */
function runAttack(boss: Boss, ctx: BossContext): boolean {
  const stage = bossStage(boss);
  const kind = stage.attacks[boss.attackIndex];
  const b = boss.body;
  switch (kind) {
    case 'charge': {
      b.vx = boss.facing * stage.speed;
      const { dx, dy } = integrate(b, 0, PHYSICS.gravity, DT);
      moveBody(b, ctx.world, dx, dy);
      clampArena(boss);
      const atEdge = b.x <= boss.arena.minX || b.x + b.w >= boss.arena.maxX;
      return b.wall !== 0 || atEdge || boss.stateTicks > 240;
    }
    case 'leap': {
      const { dx, dy } = integrate(b, 0, PHYSICS.gravity, DT);
      moveBody(b, ctx.world, dx, dy);
      clampArena(boss);
      if (b.onGround && boss.stateTicks > 4) {
        // Onda de choque para os dois lados, rente ao chão
        for (const dir of [-1, 1]) {
          ctx.spawn({ x: b.x + b.w / 2 - 5, y: b.y + b.h - 8, w: 10, h: 8, vx: dir * 140, vy: 0, gravity: false, ttl: 120, ground: true });
        }
        b.vx = 0;
        return true;
      }
      return boss.stateTicks > 200;
    }
    case 'volley': {
      if (!stage.flying) settle(boss, ctx);
      if (boss.stateTicks % 14 === 1 && boss.shots < 3) {
        const c = centerOf(b);
        const p = centerOf(ctx.player.body);
        const angle = Math.atan2(p.y - c.y, p.x - c.x) + (boss.shots - 1) * 0.22;
        ctx.spawn({ x: c.x - 4, y: c.y - 4, w: 8, h: 8, vx: Math.cos(angle) * 150, vy: Math.sin(angle) * 150, gravity: false, ttl: 200, ground: false });
        boss.shots++;
      }
      return boss.shots >= 3 && boss.stateTicks > 40;
    }
    case 'swoop': {
      const t = boss.target ?? centerOf(ctx.player.body);
      const c = centerOf(b);
      const tx = t.x - c.x;
      const ty = Math.min(t.y, boss.arena.floor - b.h / 2 - 2) - c.y;
      const len = Math.hypot(tx, ty);
      const step = stage.speed * 1.8 * DT;
      if (len <= step || boss.stateTicks > 150) return true;
      moveBody(b, ctx.world, (tx / len) * step, (ty / len) * step);
      clampArena(boss);
      return b.onGround || b.wall !== 0;
    }
  }
}

/** Chefe terrestre parado sob gravidade */
function settle(boss: Boss, ctx: BossContext): void {
  const b = boss.body;
  b.vx = 0;
  const { dx, dy } = integrate(b, 0, PHYSICS.gravity, DT);
  moveBody(b, ctx.world, dx, dy);
}

/** Chefe voador: paira na parte alta da arena, seguindo x */
function hover(boss: Boss, x: number, ctx: BossContext): void {
  const b = boss.body;
  const ty = boss.arena.top + 2 * TILE + Math.sin(ctx.tick / 18) * 6;
  const tx = Math.max(boss.arena.minX, Math.min(boss.arena.maxX - b.w, x - b.w / 2));
  moveBody(b, ctx.world, Math.max(-1.5, Math.min(1.5, (tx - b.x) * 0.05)), Math.max(-2, Math.min(2, (ty - b.y) * 0.1)));
  b.vy = 0;
}

function clampArena(boss: Boss): void {
  const b = boss.body;
  if (b.x < boss.arena.minX) b.x = boss.arena.minX;
  if (b.x + b.w > boss.arena.maxX) b.x = boss.arena.maxX - b.w;
}
