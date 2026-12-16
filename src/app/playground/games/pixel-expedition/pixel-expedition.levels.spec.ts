import { Camera } from './pixel-expedition.camera';
import { CHUNK_COLS, CHUNK_ROWS, MAX_LOADED_CHUNKS, TILE } from './pixel-expedition.config';
import { ChunkStreamer, boundaryHeight, generateChunk, hash32 } from './pixel-expedition.generator';
import { WORLD_THEMES, parseLevel } from './pixel-expedition.level-format';
import { LEVELS } from './pixel-expedition.levels';
import { NO_INPUT } from './pixel-expedition.player';
import { EMPTY_PROGRESS, completeLevel, isProgress, recordInfinite } from './pixel-expedition.progress';
import { drawWorld } from './pixel-expedition.renderer';
import { CollisionWorld, GridMap } from './pixel-expedition.tilemap';
import { TILE_CHARS, Tile } from './pixel-expedition.tiles';
import { analyzeLevel, bfs, buildGraph, nodeAt } from './pixel-expedition.validator';
import { GameWorld } from './pixel-expedition.world';

describe('Expedição Pixel — campanha', () => {
  it('12 fases em 4 mundos de 3 fases, com ids únicos e um chefe por mundo', () => {
    expect(LEVELS.length).toBe(12);
    expect(new Set(LEVELS.map((l) => l.id)).size).toBe(12);
    for (const theme of WORLD_THEMES) {
      const world = LEVELS.filter((l) => l.theme === theme);
      expect(world.length).toBe(3);
      expect(world.filter((l) => l.boss).length).toBe(1);
      expect(world[2].boss).toBeDefined();
    }
    expect(new Set(LEVELS.filter((l) => l.boss).map((l) => l.boss)).size).toBe(4);
  });

  it('nenhuma fase é cópia de outra (mapas distintos)', () => {
    const layouts = LEVELS.map((l) => l.rows.join('\n'));
    expect(new Set(layouts).size).toBe(12);
  });

  it('todas as fases são lidas sem erro, com início, saída e chefe dentro da arena', () => {
    for (const level of LEVELS) {
      const parsed = parseLevel(level);
      expect(parsed.start.col).toBeGreaterThanOrEqual(0);
      if (level.boss) {
        const [a, b] = level.arena!;
        expect(parsed.boss!.col).toBeGreaterThanOrEqual(a);
        expect(parsed.boss!.col).toBeLessThanOrEqual(b);
        expect(b).toBe(parsed.map.cols - 1);
      }
    }
  });

  it('o parser rejeita linhas de larguras diferentes, caracteres desconhecidos e fase sem saída', () => {
    const base = { id: 'x', theme: 'forest' as const, name: { pt: 'x', en: 'x' }, par: 10, mechanics: [] };
    expect(() => parseLevel({ ...base, rows: ['S..E', '###'] })).toThrowError(/colunas/);
    expect(() => parseLevel({ ...base, rows: ['S.QE', '####'] })).toThrowError(/desconhecido/);
    expect(() => parseLevel({ ...base, rows: ['S...', '####'] })).toThrowError(/saída/);
  });

  it('cada mundo usa as mecânicas que declara', () => {
    const tilesOf = (theme: string) => new Set(LEVELS.filter((l) => l.theme === theme).flatMap((l) => l.rows.join('').split('')));
    const forest = tilesOf('forest');
    expect(forest.has('M') && forest.has('V') && forest.has('=')).toBeTrue();
    const caves = tilesOf('caves');
    expect(caves.has('L') && caves.has('F') && caves.has('T')).toBeTrue();
    const ice = tilesOf('ice');
    expect(ice.has('I') && ice.has('<') && ice.has('>') && ice.has('X') && ice.has('Y')).toBeTrue();
    const castle = tilesOf('castle');
    expect(castle.has('D') && castle.has('K') && castle.has('R')).toBeTrue();
    // A torre é vertical
    const tower = LEVELS.find((l) => l.id === '4-2')!;
    expect(tower.rows.length).toBeGreaterThan(tower.rows[0].length * 2);
    // Os 4 poderes aparecem na campanha
    const all = new Set(LEVELS.flatMap((l) => l.rows.join('').split('')));
    for (const ch of ['1', '2', '3', '4']) expect(all.has(ch)).toBeTrue();
    expect(TILE_CHARS['1']).toBe(Tile.ShieldBlock);
  });

  for (const level of LEVELS) {
    it(`fase ${level.id}: a saída e os checkpoints são alcançáveis pelo grafo de navegação`, () => {
      const report = analyzeLevel(parseLevel(level));
      expect(report.exitReachable).withContext(level.id).toBeTrue();
      expect(report.checkpoints.reachable).toBe(report.checkpoints.total);
      expect(report.path.length).toBeGreaterThan(1);
      expect(report.simulations).toBeGreaterThan(1000);
    });
  }

  it('a fase 4-1 só é concluída acionando a alavanca (duas fases de BFS)', () => {
    const report = analyzeLevel(parseLevel(LEVELS.find((l) => l.id === '4-1')!));
    expect(report.usedLever).toBeTrue();
    expect(report.exitReachable).toBeTrue();
  });

  it('o validador detecta vãos e degraus impossíveis', () => {
    const reach = (gap: number, step: number) => {
      const map = new GridMap(40, 14);
      for (let c = 0; c < 40; c++) {
        if (c >= 15 && c < 15 + gap) continue;
        const top = c < 15 ? 12 : 12 - step;
        for (let r = top; r < 14; r++) map.set(c, r, Tile.Ground);
      }
      const graph = buildGraph([new CollisionWorld(map)], { c0: 0, c1: 39 });
      return bfs(graph, nodeAt(graph, 2, 11)!, nodeAt(graph, 35, 11 - step)).path.length > 0;
    };
    expect(reach(4, 0)).toBeTrue();
    expect(reach(5, 0)).toBeFalse();
    expect(reach(0, 3)).toBeTrue();
    expect(reach(0, 4)).toBeFalse();
  });
});

describe('Expedição Pixel — geração procedural', () => {
  it('hash32 é determinístico e sensível a cada parte', () => {
    expect(hash32(1, 2, 3)).toBe(hash32(1, 2, 3));
    expect(hash32(1, 2, 3)).not.toBe(hash32(1, 2, 4));
    expect(hash32(1, 2, 3)).not.toBe(hash32(2, 1, 3));
  });

  it('100 sementes × 3 chunks: todo chunk gerado é atravessável da entrada à saída', () => {
    let chunks = 0;
    let rejected = 0;
    for (let seed = 1; seed <= 100; seed++) {
      for (let k = 0; k < 3; k++) {
        const chunk = generateChunk(seed, k);
        expect(chunk.valid).withContext(`semente ${seed}, chunk ${k}`).toBeTrue();
        expect(chunk.data.length).toBe(CHUNK_COLS * CHUNK_ROWS);
        chunks++;
        rejected += chunk.rejected;
      }
    }
    expect(chunks).toBe(300);
    // O gerador de fato rejeita candidatos (não é uma validação de fachada)
    expect(rejected).toBeGreaterThan(50);
  });

  it('a mesma semente reproduz exatamente o mesmo chunk; sementes diferentes geram mundos diferentes', () => {
    const a = generateChunk(42, 7);
    const b = generateChunk(42, 7);
    expect(Array.from(a.data)).toEqual(Array.from(b.data));
    expect(a.spawns).toEqual(b.spawns);
    expect(a.segments.map((s) => s.params)).toEqual(b.segments.map((s) => s.params));
    const other = generateChunk(43, 7);
    expect(Array.from(other.data)).not.toEqual(Array.from(a.data));
  });

  it('chunks são independentes e se encaixam nas fronteiras', () => {
    for (let k = 0; k < 6; k++) {
      const chunk = generateChunk(99, k);
      const next = generateChunk(99, k + 1);
      expect(chunk.exit.row).toBe(boundaryHeight(99, k + 1) - 1);
      expect(next.entry.row).toBe(chunk.exit.row);
    }
  });

  it('rejeições registram o motivo, e sem tentativas o gerador usa segmentos seguros válidos', () => {
    const chunk = generateChunk(7, 12);
    for (const s of chunk.segments.filter((x) => !x.accepted)) expect(s.reason).not.toBeNull();
    const safe = generateChunk(7, 12, 0);
    expect(safe.fallbacks).toBeGreaterThan(0);
    expect(safe.valid).toBeTrue();
    expect(safe.segments.every((s) => s.kind === 'fallback' || s.kind === 'connector')).toBeTrue();
  });

  it('a dificuldade cresce com a distância e o modo infinito usa a mesma semente para o mesmo mundo', () => {
    expect(generateChunk(5, 0).difficulty).toBe(0);
    expect(generateChunk(5, 24).difficulty).toBe(1);
    const w1 = new GameWorld({ mode: 'infinite', seed: 1234 });
    const w2 = new GameWorld({ mode: 'infinite', seed: 1234 });
    expect(Array.from(w1.streamer!.chunks.get(1)!.data)).toEqual(Array.from(w2.streamer!.chunks.get(1)!.data));
  });

  it('streaming mantém no máximo MAX_LOADED_CHUNKS chunks e descarrega os que ficaram para trás', () => {
    const streamer = new ChunkStreamer(77);
    for (let col = 0; col < CHUNK_COLS * 20; col += 8) {
      streamer.update(col);
      expect(streamer.chunks.size).toBeLessThanOrEqual(MAX_LOADED_CHUNKS);
      expect(streamer.map.bytes()).toBeLessThanOrEqual(MAX_LOADED_CHUNKS * CHUNK_COLS * CHUNK_ROWS);
    }
    expect(streamer.generated).toBeGreaterThan(20);
    expect(streamer.unloadedTotal).toBeGreaterThan(15);
    expect(streamer.map.has(0)).toBeFalse();
  });

  it('no modo infinito a câmera não volta e inimigos de chunks descarregados são removidos', () => {
    const world = new GameWorld({ mode: 'infinite', seed: 2026 });
    world.player.hurt = 1e9;
    let minX = 0;
    for (let i = 0; i < 600; i++) {
      world.player.body.x += 4;
      world.player.body.y = 0;
      world.step(NO_INPUT);
      expect(world.camera.bounds.minX).toBeGreaterThanOrEqual(minX);
      minX = world.camera.bounds.minX;
    }
    const loaded = world.streamer!.map.loaded();
    expect(world.enemies.every((e) => loaded.includes(e.chunk))).toBeTrue();
    expect(world.distance).toBeGreaterThan(100);
  });
});

describe('Expedição Pixel — câmera e culling', () => {
  it('a câmera respeita os limites e suaviza o movimento', () => {
    const camera = new Camera();
    camera.bounds = { minX: 0, maxX: 1000, minY: 0, maxY: 224 };
    camera.follow({ x: 900, y: 100, w: 12, h: 14 }, 1, 1 / 60);
    expect(camera.x).toBeGreaterThan(0);
    expect(camera.x).toBeLessThan(900);
    for (let i = 0; i < 600; i++) camera.follow({ x: 990, y: 100, w: 12, h: 14 }, 1, 1 / 60);
    expect(camera.x).toBe(1000 - camera.w);
    expect(camera.y).toBe(0);
  });

  it('com culling, só a área visível é desenhada', () => {
    const world = new GameWorld({ mode: 'campaign', level: LEVELS[0] });
    const canvas = document.createElement('canvas');
    const base = { overlays: null, zoomOut: false, reduceMotion: true, frame: 0, trajectory: null, graph: null, selected: null };
    const culled = drawWorld(canvas, world, { ...base, culling: true });
    const full = drawWorld(canvas, world, { ...base, culling: false });
    expect(culled.tilesDrawn).toBeLessThan(full.tilesDrawn);
    expect(culled.tilesCulled).toBeGreaterThan(0);
    expect(full.tilesCulled).toBe(0);
    expect(culled.tilesDrawn).toBeLessThanOrEqual(Math.ceil(384 / TILE + 1) * Math.ceil(224 / TILE + 1));
  });
});

describe('Expedição Pixel — progresso salvo', () => {
  const result = { score: 500, seconds: 40, coins: 12, deaths: 1 };

  it('concluir uma fase desbloqueia a próxima e grava recordes', () => {
    const out = completeLevel(EMPTY_PROGRESS, 0, result, false);
    expect(out.progress.unlocked).toBe(2);
    expect(out.progress.completed).toEqual(['1-1']);
    expect(out.progress.bestScore['1-1']).toBe(500);
    expect(out.progress.bestTime['1-1']).toBe(40);
    expect(out.progress.totalCoins).toBe(12);
    const better = completeLevel(out.progress, 0, { ...result, score: 700, seconds: 35 }, false);
    expect(better.newScore).toBeTrue();
    expect(better.newTime).toBeTrue();
  });

  it('execuções assistidas desbloqueiam, mas não criam recordes', () => {
    const out = completeLevel(EMPTY_PROGRESS, 0, result, true);
    expect(out.progress.unlocked).toBe(2);
    expect(out.progress.bestScore['1-1']).toBeUndefined();
    const inf = recordInfinite(EMPTY_PROGRESS, { distance: 300, score: 900, seed: 1 }, true, 3);
    expect(inf.progress.infiniteBest).toBeNull();
    expect(recordInfinite(EMPTY_PROGRESS, { distance: 300, score: 900, seed: 1 }, false, 3).progress.infiniteBest?.score).toBe(900);
  });

  it('concluir as 12 fases gera as estatísticas finais', () => {
    let progress = EMPTY_PROGRESS;
    let finished = false;
    LEVELS.forEach((_, i) => {
      const out = completeLevel(progress, i, result, false);
      progress = out.progress;
      finished = out.campaignFinished;
    });
    expect(finished).toBeTrue();
    expect(progress.finalStats).toEqual({ score: 500 * 12, seconds: 40 * 12, coins: 12 * 12, deaths: 12 });
  });

  it('dados corrompidos ou de fases inexistentes são rejeitados', () => {
    expect(isProgress(EMPTY_PROGRESS)).toBeTrue();
    expect(isProgress(null)).toBeFalse();
    expect(isProgress({ ...EMPTY_PROGRESS, unlocked: 0 })).toBeFalse();
    expect(isProgress({ ...EMPTY_PROGRESS, unlocked: 13 })).toBeFalse();
    expect(isProgress({ ...EMPTY_PROGRESS, completed: ['9-9'] })).toBeFalse();
    expect(isProgress({ ...EMPTY_PROGRESS, bestScore: { '1-1': -5 } })).toBeFalse();
    expect(isProgress({ ...EMPTY_PROGRESS, totalCoins: 1.5 })).toBeFalse();
  });
});
