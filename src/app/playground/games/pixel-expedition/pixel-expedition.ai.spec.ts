import { BOSS_TRANSITIONS, BOSSES, createBoss, hitBoss, setBossState } from './pixel-expedition.bosses';
import { MECHANISMS, TILE } from './pixel-expedition.config';
import { ENEMY_KINDS, ENEMY_TRANSITIONS, Enemy, EnemyContext, Projectile, createEnemy, isHarmful, transition, updateEnemy } from './pixel-expedition.enemies';
import { LevelDef } from './pixel-expedition.level-format';
import { LEVELS } from './pixel-expedition.levels';
import { NO_INPUT, PlayerInput, createPlayer } from './pixel-expedition.player';
import { CollisionWorld, GridMap } from './pixel-expedition.tilemap';
import { Tile } from './pixel-expedition.tiles';
import { GameWorld } from './pixel-expedition.world';

/** Linha de 40 colunas com caracteres em posições específicas */
function row(cells: Record<number, string>, fill = '.'): string {
  const chars = fill.repeat(40).split('');
  for (const [col, ch] of Object.entries(cells)) chars[Number(col)] = ch;
  return chars.join('');
}

function findExit(world: GameWorld): [number, number] {
  const map = world.map as GridMap;
  const index = map.data.indexOf(Tile.Exit);
  return [index % map.cols, Math.floor(index / map.cols)];
}

/** Fase de teste: chão na linha 12 e 13, 40 colunas, com linhas extras opcionais */
function testLevel(overrides: Record<number, string> = {}, extra: Partial<LevelDef> = {}): LevelDef {
  const rows: string[] = [];
  for (let r = 0; r < 14; r++) rows.push(overrides[r] ?? (r >= 12 ? '#'.repeat(40) : '.'.repeat(40)));
  if (!rows.some((row) => row.includes('S'))) rows[11] = '..S' + rows[11].slice(3);
  if (!rows.some((row) => row.includes('E'))) rows[11] = rows[11].slice(0, 38) + 'E.';
  return { id: 'test', theme: 'forest', name: { pt: 'Teste', en: 'Test' }, par: 60, mechanics: [], rows, ...extra };
}

function groundWorld(): CollisionWorld {
  const map = new GridMap(60, 14);
  for (let c = 0; c < 60; c++) {
    map.set(c, 12, Tile.Ground);
    map.set(c, 13, Tile.Ground);
  }
  return new CollisionWorld(map);
}

function ctxFor(world: CollisionWorld, playerX: number, playerY = 12 * TILE - 14): EnemyContext & { shots: Projectile[] } {
  const shots: Projectile[] = [];
  const player = createPlayer(playerX, playerY);
  return { player, world, tick: 0, shots, spawn: (p) => shots.push(p) };
}

function run(e: Enemy, ctx: EnemyContext, ticks: number, until?: (e: Enemy) => boolean): void {
  for (let i = 0; i < ticks; i++) {
    ctx.tick++;
    updateEnemy(e, ctx);
    if (until?.(e)) return;
  }
}

describe('Expedição Pixel — máquina de estados dos inimigos', () => {
  it('toda transição passa pela tabela; transições inválidas lançam erro', () => {
    const e = createEnemy('patroller', 5, 11);
    expect(() => transition(e, 'recover', 1)).toThrowError(/Transição inválida/);
    transition(e, 'stunned', 2);
    expect(e.history[0]).toEqual({ from: 'patrol', to: 'stunned', tick: 2 });
    transition(e, 'defeated', 3);
    expect(ENEMY_TRANSITIONS.defeated.length).toBe(0);
    expect(() => transition(e, 'patrol', 4)).toThrowError();
  });

  it('as seis estratégias existem e começam em estados coerentes', () => {
    expect(ENEMY_KINDS.length).toBe(6);
    for (const kind of ENEMY_KINDS) {
      const e = createEnemy(kind, 5, 11);
      expect(['idle', 'patrol']).toContain(e.state);
      expect(isHarmful(e)).toBeTrue();
    }
  });

  it('patrulheiro vira na borda em vez de cair', () => {
    const world = groundWorld();
    for (let c = 10; c < 60; c++) {
      world.map.set(c, 12, Tile.Empty);
      world.map.set(c, 13, Tile.Empty);
    }
    const e = createEnemy('patroller', 8, 11);
    e.facing = 1;
    const ctx = ctxFor(world, 2000);
    run(e, ctx, 400);
    expect(e.body.y + e.body.h).toBe(12 * TILE);
    expect(e.body.x + e.body.w).toBeLessThanOrEqual(10 * TILE + 1);
  });

  it('perseguidor: patrulha → alerta → perseguição → recuperação → patrulha', () => {
    const world = groundWorld();
    const e = createEnemy('chaser', 20, 11);
    const ctx = ctxFor(world, 20 * TILE + 60);
    run(e, ctx, 30, (x) => x.state === 'alert');
    expect(e.state).toBe('alert');
    run(e, ctx, 40, (x) => x.state === 'chase');
    expect(e.state).toBe('chase');
    expect(e.target).not.toBeNull();
    ctx.player.body.x = 20 * TILE + 600;
    run(e, ctx, 200, (x) => x.state === 'recover');
    expect(e.state).toBe('recover');
    run(e, ctx, 60, (x) => x.state === 'patrol');
    expect(e.state).toBe('patrol');
    expect(e.history.map((h) => h.to)).toEqual(['patrol', 'recover', 'chase', 'alert']);
  });

  it('saltador planeja o arco com a física e volta a esperar depois de pousar', () => {
    const world = groundWorld();
    const e = createEnemy('hopper', 20, 11);
    const ctx = ctxFor(world, 20 * TILE + 50);
    run(e, ctx, 60, (x) => x.state === 'attack');
    expect(e.state).toBe('attack');
    expect(e.plan.length).toBeGreaterThan(5);
    run(e, ctx, 120, (x) => x.state === 'recover');
    expect(e.body.onGround).toBeTrue();
    run(e, ctx, 60, (x) => x.state === 'idle');
    expect(e.state).toBe('idle');
  });

  it('voador mergulha no alvo e retorna à altura de patrulha', () => {
    const world = groundWorld();
    const e = createEnemy('flyer', 20, 6);
    const ctx = ctxFor(world, 20 * TILE + 20);
    run(e, ctx, 120, (x) => x.state === 'attack');
    expect(e.state).toBe('attack');
    const target = e.target!;
    expect(target.y).toBeGreaterThan(e.baseY);
    run(e, ctx, 120, (x) => x.state === 'recover');
    expect(e.state).toBe('recover');
    run(e, ctx, 200, (x) => x.state === 'patrol');
    expect(e.state).toBe('patrol');
    expect(Math.abs(e.body.y - e.baseY)).toBeLessThan(2);
  });

  it('atirador avisa (alerta) antes de disparar e espera a recarga', () => {
    const world = groundWorld();
    const e = createEnemy('shooter', 20, 11);
    const ctx = ctxFor(world, 20 * TILE - 100);
    run(e, ctx, 5);
    expect(e.state).toBe('alert');
    expect(ctx.shots.length).toBe(0);
    run(e, ctx, 60, (x) => x.state === 'recover');
    expect(ctx.shots.length).toBe(1);
    expect(ctx.shots[0].vx).toBeLessThan(0);
    run(e, ctx, 50);
    expect(ctx.shots.length).toBe(1);
  });

  it('guardião persegue só dentro da sua região e fica atordoado com o primeiro pisão', () => {
    const world = groundWorld();
    const e = createEnemy('guardian', 20, 11);
    const ctx = ctxFor(world, e.region.min + 10);
    run(e, ctx, 3);
    expect(e.state).toBe('chase');
    ctx.player.body.x = e.region.max + 300;
    run(e, ctx, 3);
    expect(e.state).toBe('patrol');
    transition(e, 'stunned', 10);
    expect(isHarmful(e)).toBeFalse();
    run(e, ctx, 160, (x) => x.state === 'patrol');
    expect(e.state).toBe('patrol');
  });
});

describe('Expedição Pixel — interação jogador × inimigos no mundo', () => {
  const hold = (world: GameWorld, input: PlayerInput, ticks: number) => {
    for (let i = 0; i < ticks; i++) world.step(input);
  };

  it('pisão derrota o patrulheiro, dá pontos e impulsiona o jogador', () => {
    const world = new GameWorld({ mode: 'campaign', level: testLevel({ 11: row({ 2: 'S', 8: 'p', 39: 'E' }) }) });
    const enemy = world.enemies[0];
    world.player.body.x = enemy.body.x;
    world.player.body.y = enemy.body.y - 30;
    world.player.body.vy = 100;
    hold(world, NO_INPUT, 15);
    expect(enemy.state).toBe('defeated');
    expect(world.stats.enemies).toBe(1);
    expect(world.score).toBeGreaterThanOrEqual(100);
  });

  it('toque lateral custa o escudo e, sem escudo, uma vida (com reaparecimento no checkpoint)', () => {
    const world = new GameWorld({ mode: 'campaign', level: testLevel({ 11: row({ 2: 'S', 5: 'C', 9: 'p', 39: 'E' }) }) });
    hold(world, { ...NO_INPUT, right: true }, 25);
    expect(world.stats.checkpoints).toBe(1);
    world.player.power.shield = true;
    const enemy = world.enemies[0];
    world.player.body.x = enemy.body.x - 4;
    world.player.body.y = enemy.body.y + enemy.body.h - world.player.body.h;
    world.step(NO_INPUT);
    expect(world.player.power.shield).toBeFalse();
    expect(world.lives).toBe(3);
    world.player.hurt = 0;
    world.player.body.x = world.enemies[0].body.x - 4;
    world.step(NO_INPUT);
    expect(world.phase).toBe('dying');
    expect(world.lives).toBe(2);
    hold(world, NO_INPUT, 80);
    expect(world.phase).toBe('playing');
    expect(Math.floor(world.player.body.x / TILE)).toBe(5);
  });

  it('sem vidas, o jogo termina com desfecho "lost"', () => {
    const world = new GameWorld({ mode: 'campaign', level: testLevel() });
    for (let i = 0; i < 3; i++) {
      world.die(true);
      hold(world, NO_INPUT, 75);
    }
    expect(world.phase).toBe('over');
    expect(world.outcome).toBe('lost');
  });

  it('moedas, blocos de poder (cabeçada) e bônus de tempo ao chegar à saída', () => {
    const world = new GameWorld({
      mode: 'campaign',
      level: testLevel({ 8: row({ 3: '1' }), 11: row({ 2: 'S', 3: 'o', 39: 'E' }) }),
    });
    hold(world, { ...NO_INPUT, right: true }, 8);
    expect(world.stats.coins).toBe(1);
    world.player.body.x = 3 * TILE + 2;
    world.player.body.vx = 0;
    hold(world, NO_INPUT, 5);
    hold(world, { ...NO_INPUT, jump: true, jumpPressed: true }, 1);
    hold(world, { ...NO_INPUT, jump: true }, 30);
    expect(world.player.power.shield).toBeTrue();
    expect(world.map.get(3, 8)).toBe(Tile.UsedBlock);
    world.player.body.x = 39 * TILE + 2;
    world.player.body.y = 12 * TILE - 14;
    world.step(NO_INPUT);
    expect(world.phase).toBe('complete');
    expect(world.timeBonus).toBeGreaterThan(0);
    hold(world, NO_INPUT, 100);
    expect(world.outcome).toBe('won');
  });

  it('alavanca abre todas as portas; plataforma frágil cai e reaparece; fogo liga e desliga', () => {
    const world = new GameWorld({
      mode: 'campaign',
      level: testLevel({ 10: row({ 10: 'D' }), 11: row({ 2: 'S', 3: 'K', 10: 'D', 39: 'E' }), 12: row({ 7: 'T', 8: 'T' }, '#') }),
    });
    expect(world.map.get(10, 10)).toBe(Tile.Door);
    hold(world, { ...NO_INPUT, right: true }, 10);
    expect(world.map.get(3, 11)).toBe(Tile.LeverOn);
    expect(world.map.get(10, 10)).toBe(Tile.Empty);
    world.player.body.x = 7 * TILE + 2;
    world.player.body.y = 12 * TILE - 14;
    world.player.body.vx = 0;
    hold(world, NO_INPUT, MECHANISMS.crumbleTicks + 2);
    expect(world.map.get(7, 12)).toBe(Tile.Crumbled);
    world.player.body.x = 20 * TILE;
    world.player.body.y = 12 * TILE - 14;
    world.player.hurt = 0;
    hold(world, NO_INPUT, MECHANISMS.crumbleRespawnTicks + 2);
    expect(world.map.get(7, 12)).toBe(Tile.Crumble);
    const states = new Set<boolean>();
    for (let i = 0; i < MECHANISMS.firePeriod; i++) {
      world.step(NO_INPUT);
      states.add(world.fireOn);
    }
    expect(states.size).toBe(2);
  });
});

describe('Expedição Pixel — chefes', () => {
  it('máquina de estados do chefe rejeita transições fora da tabela', () => {
    const boss = createBoss('moss-golem', 10, 11, { minX: 0, maxX: 400, top: 0, floor: 192 });
    expect(() => setBossState(boss, 'attack', 1)).toThrowError(/Transição inválida/);
    expect(BOSS_TRANSITIONS.defeated.length).toBe(0);
    expect(hitBoss(boss, 1)).toBeFalse();
  });

  it('o chefe final tem 3 estágios, e os outros chefes têm 1', () => {
    expect(BOSSES['shadow-architect'].stages.length).toBe(3);
    expect(BOSSES['shadow-architect'].stages.map((s) => s.scene)).toEqual([null, 'lava-floor', 'restore-floor']);
    for (const id of ['moss-golem', 'crystal-bat', 'frost-sentinel'] as const) expect(BOSSES[id].stages.length).toBe(1);
  });

  /**
   * Luta simulada no motor real: o jogador (invulnerável) é posicionado sobre o
   * chefe sempre que ele fica atordoado. Verifica que todos os ataques terminam,
   * que o chefe só sofre dano atordoado e que a saída só abre após a vitória.
   */
  for (const level of LEVELS.filter((l) => l.boss)) {
    it(`chefe da fase ${level.id} pode ser derrotado e libera a saída`, () => {
      const world = new GameWorld({ mode: 'campaign', level });
      const boss = world.boss!;
      world.player.body.x = boss.arena.minX + 3 * TILE;
      world.player.body.y = boss.arena.floor - 3 * TILE;
      const states = new Set<string>();
      const scenes: number[] = [];
      let lavaSeen = false;
      for (let tick = 0; tick < 12000 && boss.state !== 'defeated'; tick++) {
        world.player.hurt = 999;
        world.player.power.invincibility = 0;
        if (world.phase !== 'playing') world.phase = 'playing';
        if (boss.state === 'recover' && boss.stateTicks > 2) {
          world.player.body.x = boss.body.x + boss.body.w / 2 - 6;
          world.player.body.y = boss.body.y - 16;
          world.player.body.vy = 200;
        } else if (boss.state !== 'hurt') {
          // Fica num ponto seguro acima da arena entre os golpes
          world.player.body.x = boss.arena.minX + 3 * TILE;
          world.player.body.y = 2 * TILE;
          world.player.body.vy = 0;
        }
        world.step(NO_INPUT);
        states.add(boss.state);
        if (world.sceneStage !== (scenes[scenes.length - 1] ?? 0)) scenes.push(world.sceneStage);
        if (world.map.get(Math.floor((boss.arena.minX + boss.arena.maxX) / 2 / TILE), Math.floor(boss.arena.floor / TILE)) === Tile.Lava) lavaSeen = true;
      }
      expect(boss.state).toBe('defeated');
      for (const s of ['intro', 'idle', 'telegraph', 'attack', 'recover', 'hurt']) expect(states).toContain(s);
      if (level.boss === 'shadow-architect') {
        expect(states).toContain('transition');
        expect(scenes).toEqual([1, 2]);
        expect(lavaSeen).toBeTrue();
        // Estágio 3 devolve o piso rúnico
        expect(world.map.get(Math.floor((boss.arena.minX + boss.arena.maxX) / 2 / TILE), Math.floor(boss.arena.floor / TILE))).toBe(Tile.Rune);
      }
      // Saída: só conta depois da vitória
      const [ec, er] = findExit(world);
      world.player.body.x = ec * TILE + 2;
      world.player.body.y = (er + 1) * TILE - 14;
      world.player.body.vy = 0;
      world.step(NO_INPUT);
      expect(world.phase).toBe('complete');
    });
  }

  it('saída trancada enquanto o chefe vive', () => {
    const level = LEVELS.find((l) => l.id === '1-3')!;
    const world = new GameWorld({ mode: 'campaign', level });
    const exit = findExit(world);
    world.player.body.x = exit[0] * TILE + 2;
    world.player.body.y = (exit[1] + 1) * TILE - 14;
    world.player.hurt = 999;
    world.step(NO_INPUT);
    expect(world.phase).toBe('playing');
  });
});
