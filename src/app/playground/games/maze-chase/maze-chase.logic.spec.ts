import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Rng, seededRng } from '../../core/random';
import { STORAGE_PREFIX } from '../../core/game-storage.service';
import { RecordsService } from '../../core/records.service';
import { DIFFICULTY, SCORE, TIMING, ticks } from './maze-chase.config';
import { MAZE_CHASE_CONTENT } from './maze-chase.content';
import { MazeChaseComponent } from './maze-chase.component';
import { MazeChaseEngine } from './maze-chase.engine';
import { Ghost, overlaps, stepTile } from './maze-chase.entities';
import { LAYOUTS, Maze, MazeLayout, NEIGHBOR_OFFSETS, validateMaze } from './maze-chase.maze';
import { AStarPathfinder, BfsPathfinder, PriorityQueue, Queue, SearchRequest, heuristic, reconstructPath } from './maze-chase.pathfinding';
import { ModeScheduler, isDangerous, transition } from './maze-chase.state-machine';
import { AmbusherStrategy, ChaserStrategy, StrategistStrategy, StrategyContext, WandererStrategy } from './maze-chase.strategies';
import { SNIPPETS } from './maze-chase.snippets';

/** Labirinto mínimo: dois dados à esquerda do jogador, para testar a conclusão de fase */
const TINY: MazeLayout = {
  id: 'tiny',
  rows: [
    '###########',
    '#         #',
    '# ###-### #',
    '# #GGG# # #',
    '# ##### # #',
    '#  ..P   B#',
    '###########',
  ],
};

/** Corredor com um único dado à direita: o jogador anda para a esquerda sem concluir a fase */
const CORRIDOR: MazeLayout = { id: 'corridor', rows: TINY.rows.map((r, y) => (y === 5 ? '#    P  .B#' : r)) };

const fixedClock = () => 0;
const engineWith = (options: { seed?: number; layouts?: readonly MazeLayout[]; algorithm?: 'bfs' | 'astar' } = {}) =>
  new MazeChaseEngine({
    difficulty: 'medium',
    rng: seededRng(options.seed ?? 7),
    algorithm: options.algorithm ?? 'astar',
    layouts: options.layouts,
    createPathfinder: (alg) => (alg === 'bfs' ? new BfsPathfinder(fixedClock) : new AStarPathfinder(fixedClock)),
  });

/** Avança até a contagem inicial terminar */
function play(engine: MazeChaseEngine): void {
  while (engine.phase === 'ready') engine.step();
}

function runUntil(engine: MazeChaseEngine, done: () => boolean, max = 5000): number {
  for (let i = 0; i < max; i++) {
    if (done()) return i;
    engine.step();
  }
  throw new Error('condição não alcançada');
}

function walkableTiles(maze: Maze): number[] {
  const tiles: number[] = [];
  for (let y = 0; y < maze.rows; y++) for (let x = 0; x < maze.cols; x++) if (maze.cell(x, y) === 'path') tiles.push(maze.index(x, y));
  return tiles;
}

const request = (start: number, goal: number, forbidden: number | null = null): SearchRequest => ({ start, goal, canUseHouse: false, forbidden });

describe('Caça no Labirinto — labirintos', () => {
  it('tem pelo menos três layouts próprios, simétricos e do mesmo tamanho', () => {
    expect(LAYOUTS.length).toBeGreaterThanOrEqual(3);
    expect(new Set(LAYOUTS.map((l) => l.rows.join())).size).toBe(LAYOUTS.length);
    for (const layout of LAYOUTS) {
      const maze = new Maze(layout);
      expect([maze.cols, maze.rows]).toEqual([19, 21]);
      for (const row of layout.rows) expect([...row].reverse().join('')).toBe(row);
    }
  });

  it('valida a conectividade por BFS: todos os dados alcançáveis e a base acessível', () => {
    for (const layout of LAYOUTS) {
      const result = validateMaze(new Maze(layout));
      expect(result.unreachablePellets).withContext(layout.id).toBe(0);
      expect(result.houseReachable).withContext(layout.id).toBeTrue();
    }
  });

  it('detecta dados inalcançáveis e layouts incompletos', () => {
    const isolated: MazeLayout = {
      id: 'isolated',
      rows: ['###########', '#        B#', '# ###-### #', '# #GGG# # #', '# ##### ###', '#  ..P  #.#', '###########'],
    };
    expect(validateMaze(new Maze(isolated)).unreachablePellets).toBe(1);
    expect(validateMaze(new Maze(TINY)).unreachablePellets).toBe(0);
    expect(() => new Maze({ id: 'sem-bonus', rows: TINY.rows.map((r) => r.replace('B', ' ')) })).toThrowError(/incompleto/);
  });

  it('não tem becos sem saída e possui túneis laterais', () => {
    for (const layout of LAYOUTS) {
      const maze = new Maze(layout);
      expect(maze.tunnelRows.size).withContext(layout.id).toBeGreaterThan(0);
      for (const index of walkableTiles(maze)) {
        expect(maze.neighbors(index, false).length).withContext(`${layout.id} ${index}`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('atravessa o túnel para o lado oposto', () => {
    const maze = new Maze(LAYOUTS[0]);
    const row = [...maze.tunnelRows][0];
    expect(stepTile(maze, { x: 0, y: row }, 'left')).toEqual({ x: maze.cols - 1, y: row });
    expect(stepTile(maze, { x: maze.cols - 1, y: row }, 'right')).toEqual({ x: 0, y: row });
    expect(maze.neighbors(maze.index(0, row), false)).toContain(maze.index(maze.cols - 1, row));
  });

  it('só sentinelas capturadas ou saindo da base passam pela porta', () => {
    const maze = new Maze(LAYOUTS[0]);
    expect(maze.walkable(maze.door.x, maze.door.y, false)).toBeFalse();
    expect(maze.walkable(maze.door.x, maze.door.y, true)).toBeTrue();
    expect(NEIGHBOR_OFFSETS.length).toBe(4);
  });
});

describe('Caça no Labirinto — estruturas e busca', () => {
  it('fila FIFO', () => {
    const queue = new Queue<number>();
    [1, 2, 3].forEach((n) => queue.push(n));
    expect([queue.shift(), queue.shift()]).toEqual([1, 2]);
    queue.push(4);
    expect([queue.shift(), queue.shift(), queue.shift()]).toEqual([3, 4, undefined]);
  });

  it('fila de prioridade devolve o menor primeiro e desempata pela ordem de inserção', () => {
    const heap = new PriorityQueue<string>();
    const rng = seededRng(3);
    const values = Array.from({ length: 200 }, () => Math.floor(rng() * 50));
    values.forEach((v, i) => heap.push(`${v}:${i}`, v));
    heap.push('a', -1);
    heap.push('b', -1);
    const out: string[] = [];
    for (let item = heap.pop(); item !== undefined; item = heap.pop()) out.push(item);
    expect(out.slice(0, 2)).toEqual(['a', 'b']);
    const rest = out.slice(2).map((s) => s.split(':').map(Number));
    for (let i = 1; i < rest.length; i++) {
      const [pv, pi] = rest[i - 1];
      const [v, idx] = rest[i];
      expect(v > pv || (v === pv && idx > pi)).toBeTrue();
    }
  });

  it('reconstrói o caminho pelos predecessores', () => {
    const parents = new Int32Array([-1, 0, 1, 2, -1]);
    expect(reconstructPath(parents, 0, 3)).toEqual([1, 2, 3]);
    expect(reconstructPath(parents, 0, 0)).toEqual([]);
  });

  it('BFS e A* encontram caminhos de mesmo custo, e o A* visita no máximo os mesmos nós', () => {
    const bfs = new BfsPathfinder(fixedClock);
    const astar = new AStarPathfinder(fixedClock);
    const rng: Rng = seededRng(42);
    let visitedBfs = 0;
    let visitedAstar = 0;
    for (const layout of LAYOUTS) {
      const maze = new Maze(layout);
      const tiles = walkableTiles(maze);
      for (let i = 0; i < 150; i++) {
        const start = tiles[Math.floor(rng() * tiles.length)];
        const goal = tiles[Math.floor(rng() * tiles.length)];
        const a = bfs.search(maze, request(start, goal));
        const b = astar.search(maze, request(start, goal));
        expect(a.found && b.found).toBeTrue();
        expect(b.cost).withContext(`${layout.id} ${start}→${goal}`).toBe(a.cost);
        expect(a.path.length).toBe(a.cost);
        expect(b.path[b.path.length - 1] ?? start).toBe(goal);
        visitedBfs += a.visited.length;
        visitedAstar += b.visited.length;
      }
    }
    expect(visitedAstar).toBeLessThan(visitedBfs);
  });

  it('o caminho só usa casas vizinhas e caminháveis', () => {
    const maze = new Maze(LAYOUTS[1]);
    const tiles = walkableTiles(maze);
    const result = new AStarPathfinder(fixedClock).search(maze, request(tiles[0], tiles[tiles.length - 1]));
    let previous = tiles[0];
    for (const index of result.path) {
      expect(maze.neighbors(previous, false)).toContain(index);
      previous = index;
    }
  });

  it('a heurística é admissível (nunca supera a distância real, inclusive pelo túnel)', () => {
    const bfs = new BfsPathfinder(fixedClock);
    for (const layout of LAYOUTS) {
      const maze = new Maze(layout);
      const tiles = walkableTiles(maze);
      const start = tiles[5];
      for (const goal of tiles) {
        expect(heuristic(maze, start, goal)).toBeLessThanOrEqual(bfs.search(maze, request(start, goal)).cost);
      }
    }
    const maze = new Maze(LAYOUTS[0]);
    const row = [...maze.tunnelRows][0];
    expect(heuristic(maze, maze.index(0, row), maze.index(maze.cols - 1, row))).toBe(1);
  });

  it('não dá meia-volta no primeiro passo, salvo se for a única saída', () => {
    const maze = new Maze(LAYOUTS[0]);
    const tiles = walkableTiles(maze);
    const start = tiles.find((t) => maze.neighbors(t, false).length === 2)!;
    const [back, forward] = maze.neighbors(start, false);
    for (const finder of [new BfsPathfinder(fixedClock), new AStarPathfinder(fixedClock)]) {
      const result = finder.search(maze, request(start, back, back));
      expect(result.found).toBeTrue();
      expect(result.path[0]).toBe(forward);
    }
  });

  it('informa quando não há caminho (destino dentro da base sem permissão)', () => {
    const maze = new Maze(LAYOUTS[0]);
    const house = maze.houseTiles[0];
    for (const finder of [new BfsPathfinder(fixedClock), new AStarPathfinder(fixedClock)]) {
      const result = finder.search(maze, request(maze.index(maze.playerStart.x, maze.playerStart.y), maze.index(house.x, house.y)));
      expect(result.found).toBeFalse();
      expect(result.path).toEqual([]);
      expect(result.visited.length).toBeGreaterThan(0);
    }
  });
});

describe('Caça no Labirinto — máquina de estados', () => {
  it('segue as transições definidas', () => {
    expect(transition('scatter', { type: 'schedule', mode: 'chase' })).toBe('chase');
    expect(transition('chase', { type: 'power' })).toBe('frightened');
    expect(transition('frightened', { type: 'caught' })).toBe('eaten');
    expect(transition('frightened', { type: 'power-end', mode: 'scatter' })).toBe('scatter');
    expect(transition('eaten', { type: 'home' })).toBe('respawning');
    expect(transition('respawning', { type: 'release', mode: 'chase' })).toBe('chase');
  });

  it('ignora eventos que não se aplicam ao estado', () => {
    expect(transition('eaten', { type: 'power' })).toBe('eaten');
    expect(transition('respawning', { type: 'power' })).toBe('respawning');
    expect(transition('frightened', { type: 'schedule', mode: 'chase' })).toBe('frightened');
    expect(transition('chase', { type: 'caught' })).toBe('chase');
  });

  it('só dispersão e perseguição ferem o jogador', () => {
    expect(['scatter', 'chase', 'frightened', 'eaten', 'respawning'].filter((m) => isDangerous(m as never))).toEqual(['scatter', 'chase']);
  });

  it('o cronograma troca de fase nos ticks configurados e a última fase é infinita', () => {
    const scheduler = new ModeScheduler([
      { mode: 'scatter', ticks: 2 },
      { mode: 'chase', ticks: 3 },
    ]);
    expect([scheduler.tick(), scheduler.tick()]).toEqual([null, 'chase']);
    for (let i = 0; i < 100; i++) expect(scheduler.tick()).toBeNull();
    scheduler.reset();
    expect(scheduler.mode).toBe('scatter');
  });

  it('as durações dependem da dificuldade', () => {
    expect(DIFFICULTY.easy.powerSeconds).toBeGreaterThan(DIFFICULTY.hard.powerSeconds);
    expect(DIFFICULTY.easy.ghostSpeed).toBeLessThan(DIFFICULTY.hard.ghostSpeed);
  });
});

describe('Caça no Labirinto — estratégias', () => {
  const maze = new Maze(LAYOUTS[0]);
  const context = (extra: Partial<StrategyContext> = {}): StrategyContext => ({
    maze,
    player: { x: 9, y: 15 },
    playerDirection: 'left',
    chaser: { x: 9, y: 7 },
    self: { x: 1, y: 1 },
    config: DIFFICULTY.medium,
    rng: () => 0.99,
    ...extra,
  });

  it('cada estratégia escolhe um alvo diferente para a mesma situação', () => {
    const aims = [new ChaserStrategy(), new AmbusherStrategy(), new StrategistStrategy()].map((s) => s.chaseTarget(context()).aim);
    expect(new Set(aims.map((a) => `${a.x},${a.y}`)).size).toBe(3);
    const corners = [new ChaserStrategy(), new AmbusherStrategy(), new StrategistStrategy(), new WandererStrategy()].map((s) => s.scatterCorner(maze));
    expect(new Set(corners.map((c) => `${c.x},${c.y}`)).size).toBe(4);
  });

  it('a Perseguidora mira o jogador e a Emboscadora mira à frente dele', () => {
    expect(new ChaserStrategy().chaseTarget(context()).aim).toEqual({ x: 9, y: 15 });
    const ambush = new AmbusherStrategy().chaseTarget(context());
    expect(ambush.aim).toEqual({ x: 9 - DIFFICULTY.medium.lookahead, y: 15 });
    expect(ambush.intent).toBe('intercept');
  });

  it('a Estrategista espelha a Perseguidora em torno de um pivô à frente do jogador', () => {
    const pivot = { x: 9 - Math.floor(DIFFICULTY.medium.lookahead / 2), y: 15 };
    const decision = new StrategistStrategy().chaseTarget(context());
    expect(decision.aim).toEqual({ x: 2 * pivot.x - 9, y: 2 * pivot.y - 7 });
    expect(maze.walkable(decision.target.x, decision.target.y, false)).toBeTrue();
  });

  it('a Errante persegue de longe e recua de perto (conforme o sorteio)', () => {
    const wanderer = new WandererStrategy();
    expect(wanderer.chaseTarget(context({ self: { x: 1, y: 1 } })).intent).toBe('chase');
    expect(wanderer.chaseTarget(context({ self: { x: 9, y: 14 }, rng: () => 0.99 })).intent).toBe('retreat');
    expect(wanderer.chaseTarget(context({ self: { x: 9, y: 14 }, rng: () => 0 })).intent).toBe('chase');
  });
});

describe('Caça no Labirinto — motor', () => {
  it('começa com 3 vidas, contagem inicial e as sentinelas na base', () => {
    const engine = engineWith();
    expect(engine.lives).toBe(3);
    expect(engine.phase).toBe('ready');
    expect(engine.ghosts.map((g) => g.mode)).toEqual(['respawning', 'respawning', 'respawning', 'respawning']);
    const steps = runUntil(engine, () => engine.phase === 'playing');
    expect(steps).toBe(TIMING.readyTicks);
  });

  it('move o jogador, coleta dados e soma pontos', () => {
    const engine = engineWith({ layouts: [TINY] });
    play(engine);
    runUntil(engine, () => engine.pelletsEaten === 1);
    expect(engine.score).toBe(SCORE.pellet);
    expect(engine.player.tile.x).toBe(4);
    expect(engine.events).toContain('pellet');
  });

  it('conclui a fase ao coletar todos os dados e carrega a próxima', () => {
    const engine = engineWith({ layouts: [TINY] });
    play(engine);
    runUntil(engine, () => engine.phase === 'level-clear');
    expect(engine.pelletsLeft).toBe(0);
    runUntil(engine, () => engine.level === 2);
    expect(engine.pelletsLeft).toBe(2);
    expect(engine.phase).toBe('ready');
    expect(engine.score).toBe(2 * SCORE.pellet);
  });

  it('guarda a curva pedida (input buffering) até haver passagem', () => {
    const engine = engineWith({ layouts: [CORRIDOR] });
    play(engine);
    // Na linha 5 não há passagem para cima em x = 4; em x = 1 há
    engine.request('up');
    engine.step();
    expect(engine.player.direction).toBe('left');
    expect(engine.player.buffered).toBe('up');
    runUntil(engine, () => engine.player.bufferTicks === 0);
    expect(engine.player.buffered).toBeNull();
  });

  it('aplica a curva guardada quando chega ao cruzamento', () => {
    const engine = engineWith({ layouts: [CORRIDOR] });
    play(engine);
    runUntil(engine, () => engine.player.tile.x === 2);
    engine.request('up');
    runUntil(engine, () => engine.player.direction === 'up', 60);
    expect(engine.player.tile.x).toBe(1);
  });

  it('meia-volta é imediata', () => {
    const engine = engineWith({ layouts: [CORRIDOR] });
    play(engine);
    engine.step();
    engine.step();
    engine.request('right');
    engine.step();
    expect(engine.player.direction).toBe('right');
  });

  it('o núcleo de energia deixa vulneráveis as sentinelas fora da base', () => {
    const engine = engineWith();
    play(engine);
    runUntil(engine, () => engine.ghosts[0].mode === 'scatter');
    const maze = engine.maze;
    const power = engine.pellets.findIndex((p) => p === 2);
    // Coloca o jogador na casa vizinha, virado para o núcleo
    const tile = maze.tileOf(power);
    engine.player.progress = 0;
    const from = maze.neighbors(power, false)[0];
    engine.player.tile = maze.tileOf(from);
    const dx = tile.x - engine.player.tile.x;
    engine.player.direction = dx === 1 ? 'right' : dx === -1 ? 'left' : tile.y > engine.player.tile.y ? 'down' : 'up';
    runUntil(engine, () => engine.powerTicks > 0, 30);
    expect(engine.events).toContain('power');
    expect(engine.score).toBeGreaterThanOrEqual(SCORE.power);
    expect(engine.ghosts[0].mode).toBe('frightened');
    expect(engine.ghosts.filter((g) => g.mode === 'respawning').length).toBeGreaterThan(0);
  });

  it('capturar sentinelas vulneráveis dá 200, depois 400 pontos', () => {
    const engine = engineWith();
    play(engine);
    const [a, b] = engine.ghosts;
    const place = (ghost: Ghost) => {
      ghost.mode = 'frightened';
      ghost.tile = { ...engine.player.tile };
      ghost.progress = 0;
      ghost.direction = engine.player.direction;
      ghost.releaseTimer = 0;
    };
    place(a);
    engine.step();
    expect(engine.score).toBe(SCORE.ghosts[0]);
    expect(a.mode).toBe('eaten');
    place(b);
    engine.step();
    expect(engine.score).toBe(SCORE.ghosts[0] + SCORE.ghosts[1]);
    expect(engine.events).toContain('ghost-eaten');
  });

  it('a sentinela capturada volta à base e é liberada novamente', () => {
    const engine = engineWith();
    play(engine);
    const ghost = engine.ghosts[0];
    runUntil(engine, () => ghost.mode === 'scatter');
    ghost.mode = 'eaten';
    ghost.replan = true;
    runUntil(engine, () => ghost.mode === 'respawning', 2000);
    runUntil(engine, () => ghost.mode === 'scatter' || ghost.mode === 'chase', 2000);
  });

  it('encostar em uma sentinela perigosa custa uma vida; sem vidas, fim de jogo', () => {
    const engine = engineWith();
    for (let life = 3; life >= 1; life--) {
      play(engine);
      const ghost = engine.ghosts[0];
      ghost.mode = 'chase';
      ghost.tile = { ...engine.player.tile };
      ghost.progress = 0;
      engine.step();
      expect(engine.phase).toBe('dying');
      expect(engine.events).toContain('death');
      runUntil(engine, () => engine.phase !== 'dying');
      expect(engine.lives).toBe(life - 1);
    }
    expect(engine.phase).toBe('over');
    engine.step();
    expect(engine.phase).toBe('over');
  });

  it('colisão por círculos considera o túnel', () => {
    const maze = new Maze(LAYOUTS[0]);
    const row = [...maze.tunnelRows][0];
    const a = { tile: { x: 0, y: row }, direction: 'left' as const, progress: 0.4 };
    const b = { tile: { x: maze.cols - 1, y: row }, direction: 'right' as const, progress: 0.4 };
    expect(overlaps(maze, a, b)).toBeTrue();
    expect(overlaps(maze, a, { ...b, tile: { x: maze.cols - 4, y: row } })).toBeFalse();
  });

  it('troca de algoritmo só no início do tick seguinte e com replanejamento', () => {
    const engine = engineWith();
    play(engine);
    runUntil(engine, () => engine.metrics.searches > 0);
    engine.setAlgorithm('bfs');
    expect(engine.algorithm).toBe('astar');
    engine.step();
    expect(engine.algorithm).toBe('bfs');
  });

  it('registra métricas reais de busca', () => {
    const engine = engineWith();
    play(engine);
    for (let i = 0; i < ticks(5); i++) engine.step();
    expect(engine.metrics.searches).toBeGreaterThan(0);
    expect(engine.metrics.visitedNodes).toBeGreaterThanOrEqual(engine.metrics.searches);
    const searched = engine.ghosts.filter((g) => g.lastSearch);
    expect(searched.length).toBeGreaterThan(0);
  });

  it('é determinístico com a mesma semente e as mesmas entradas', () => {
    const run = () => {
      const engine = engineWith({ seed: 99 });
      const moves = ['left', 'up', 'right', 'down'] as const;
      for (let i = 0; i < 1500 && engine.phase !== 'over'; i++) {
        if (i % 90 === 0) engine.request(moves[(i / 90) % 4]);
        engine.step();
      }
      return JSON.stringify([engine.score, engine.lives, engine.player.tile, engine.ghosts.map((g) => [g.tile, g.mode])]);
    };
    expect(run()).toBe(run());
  });

  it('nenhuma sentinela atravessa paredes em uma partida longa', () => {
    for (const algorithm of ['bfs', 'astar'] as const) {
      const engine = engineWith({ seed: 5, algorithm });
      const moves = ['left', 'up', 'right', 'down'] as const;
      for (let i = 0; i < 4000 && engine.phase !== 'over'; i++) {
        if (i % 45 === 0) engine.request(moves[Math.floor(i / 45) % 4]);
        engine.step();
        for (const ghost of engine.ghosts) {
          const { x, y } = ghost.tile;
          expect(engine.maze.cell(x, y)).withContext(`${algorithm} tick ${i}`).not.toBe('wall');
        }
      }
    }
  });
});

describe('Caça no Labirinto — conteúdo', () => {
  it('todos os trechos do "Por trás do código" existem no código-fonte', () => {
    for (const ref of MAZE_CHASE_CONTENT.behind.snippets) expect(SNIPPETS[ref.id]).withContext(ref.id).toBeDefined();
  });
});

describe('Caça no Labirinto — componente', () => {
  const clear = () => Object.keys(localStorage).filter((k) => k.startsWith(STORAGE_PREFIX)).forEach((k) => localStorage.removeItem(k));

  beforeEach(() => {
    clear();
    TestBed.configureTestingModule({ imports: [MazeChaseComponent], providers: [provideRouter([])] });
  });
  afterEach(clear);

  it('persiste Modo Desenvolvedor, camadas e algoritmo', () => {
    const fixture = TestBed.createComponent(MazeChaseComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.toggleDev();
    component.toggleOverlay('grid');
    component.setAlgorithm('bfs');
    fixture.destroy();

    const again = TestBed.createComponent(MazeChaseComponent).componentInstance;
    expect(again.devMode()).toBeTrue();
    expect(again.overlay().grid).toBeTrue();
    expect(again.algorithm()).toBe('bfs');
  });

  it('partida assistida (velocidade ≠ 1× ou passo a passo) não entra nos recordes', () => {
    const fixture = TestBed.createComponent(MazeChaseComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    expect(component.assisted()).toBeFalse();
    component.stepOnce();
    expect(component.assisted()).toBeTrue();

    const records = TestBed.inject(RecordsService);
    component.engine.score = 500;
    component.engine.phase = 'over';
    (component as unknown as { update(): void }).update();
    expect(component.phase()).toBe('over');
    expect(records.best('maze-chase', 'medium')).toBeNull();
    fixture.destroy();
  });

  it('partida normal registra o recorde por dificuldade', () => {
    const fixture = TestBed.createComponent(MazeChaseComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.engine.score = 500;
    component.engine.phase = 'over';
    (component as unknown as { update(): void }).update();
    expect(TestBed.inject(RecordsService).best('maze-chase', 'medium')?.value).toBe(500);
    expect(component.newRecord()).toBeTrue();
    fixture.destroy();
  });
});
