import { prepareCanvas } from '../../core/canvas';
import { Boss, bossStage } from './pixel-expedition.bosses';
import { CHUNK_COLS, TILE, VIEW_H, VIEW_W } from './pixel-expedition.config';
import { Enemy } from './pixel-expedition.enemies';
import { hash32 } from './pixel-expedition.generator';
import { WorldTheme } from './pixel-expedition.level-format';
import { Tile, isSolidTile } from './pixel-expedition.tiles';
import { ReachGraph } from './pixel-expedition.validator';
import { GameWorld, SCENE_WARNING } from './pixel-expedition.world';

export interface DevOverlays {
  hitboxes: boolean;
  vectors: boolean;
  contacts: boolean;
  trajectory: boolean;
  grid: boolean;
  chunks: boolean;
  ai: boolean;
  graph: boolean;
}

export const OVERLAY_KEYS: readonly (keyof DevOverlays)[] = ['hitboxes', 'vectors', 'contacts', 'trajectory', 'grid', 'chunks', 'ai', 'graph'];

export interface RenderOptions {
  overlays: DevOverlays | null;
  /** Desenhar só os tiles visíveis (desligar serve para comparar o custo) */
  culling: boolean;
  /** Visão afastada (0,5×) mostrando viewport, área de pré-carregamento e chunks */
  zoomOut: boolean;
  reduceMotion: boolean;
  frame: number;
  /** Trajetória prevista do pulo (calculada com a física real) */
  trajectory: { x: number; y: number }[] | null;
  /** Grafo de navegação a desenhar (fase atual ou chunk atual) */
  graph: { graph: ReachGraph; path: number[]; reachable: Set<number>; offsetCol: number } | null;
  /** Entidade inspecionada (destaque) */
  selected: { x: number; y: number; w: number; h: number } | null;
}

export interface RenderStats {
  tilesDrawn: number;
  tilesCulled: number;
  entitiesDrawn: number;
  entitiesCulled: number;
}

interface Palette {
  skyTop: string;
  skyBottom: string;
  far: string;
  near: string;
  ground: string;
  top: string;
  detail: string;
}

const PALETTES: Record<WorldTheme | 'infinite', Palette> = {
  forest: { skyTop: '#8fcbe9', skyBottom: '#e4f3fa', far: '#9cc7a8', near: '#5f9b6d', ground: '#7a5434', top: '#5fae4a', detail: '#5d3f26' },
  caves: { skyTop: '#16131f', skyBottom: '#2a2236', far: '#2c2540', near: '#3a3050', ground: '#5b4f66', top: '#7d6f88', detail: '#463c50' },
  ice: { skyTop: '#bcdcf2', skyBottom: '#f2f9ff', far: '#a7c8de', near: '#86aecb', ground: '#6b88a3', top: '#ffffff', detail: '#56718a' },
  castle: { skyTop: '#272a3d', skyBottom: '#474b66', far: '#383b55', near: '#50546f', ground: '#6a6d84', top: '#8e91a8', detail: '#55586d' },
  infinite: { skyTop: '#9ed0f0', skyBottom: '#eaf6fc', far: '#a5c9b9', near: '#6aa27c', ground: '#7c5a3a', top: '#68b552', detail: '#5d4129' },
};

/** Cenário do chefe final: estágio 2 (lava) avermelhado, estágio 3 roxo profundo */
const SCENE_SKIES: [string, string][] = [
  ['#272a3d', '#474b66'],
  ['#3a1620', '#6b2a2a'],
  ['#1d1430', '#3e2a5c'],
];

export const ENEMY_COLORS: Record<Enemy['kind'], string> = {
  patroller: '#5c9e3f',
  chaser: '#d0493e',
  hopper: '#8d5bc7',
  flyer: '#3f6fd0',
  shooter: '#7b7f8c',
  guardian: '#c28a2c',
};

export const POWER_COLORS = { shield: '#3d8bfd', superJump: '#2fbf71', speed: '#20c4d8', invincibility: '#e651a8' } as const;

export function drawWorld(canvas: HTMLCanvasElement, world: GameWorld, options: RenderOptions): RenderStats {
  const ctx = prepareCanvas(canvas, VIEW_W, VIEW_H);
  const stats: RenderStats = { tilesDrawn: 0, tilesCulled: 0, entitiesDrawn: 0, entitiesCulled: 0 };
  if (!ctx) return stats;
  const cam = world.camera;
  const palette = PALETTES[world.level?.theme ?? 'infinite'];
  const scale = options.zoomOut ? 0.5 : 1;
  // Na visão afastada, o centro continua o mesmo e cabe o dobro do mundo
  const viewX = cam.x + cam.w / 2 - VIEW_W / (2 * scale);
  const viewY = cam.y + cam.h / 2 - VIEW_H / (2 * scale);

  drawBackground(ctx, world, palette, cam.x, options.reduceMotion);
  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(-Math.round(viewX), -Math.round(viewY));
  const visW = VIEW_W / scale;
  const visH = VIEW_H / scale;

  // #region snippet:culling
  // Culling: só as células dentro da área visível são desenhadas; sem culling,
  // todo o mapa carregado é percorrido (o Canvas descarta o que sai da tela)
  const total = mapCells(world);
  const range = options.culling
    ? {
        c0: Math.max(total.c0, Math.floor(viewX / TILE)),
        c1: Math.min(total.c1, Math.floor((viewX + visW) / TILE)),
        r0: Math.max(0, Math.floor(viewY / TILE)),
        r1: Math.min(world.map.rows - 1, Math.floor((viewY + visH) / TILE)),
      }
    : total;
  for (let row = range.r0; row <= range.r1; row++) {
    for (let col = range.c0; col <= range.c1; col++) {
      const tile = world.map.get(col, row);
      if (tile === Tile.Empty) continue;
      drawTile(ctx, world, tile, col, row, palette, options);
      stats.tilesDrawn++;
    }
  }
  const totalCells = (total.c1 - total.c0 + 1) * (total.r1 - total.r0 + 1);
  const drawnCells = Math.max(0, range.c1 - range.c0 + 1) * Math.max(0, range.r1 - range.r0 + 1);
  stats.tilesCulled = options.culling ? Math.max(0, totalCells - drawnCells) : 0;
  // #endregion

  const visible = { x: viewX - TILE, y: viewY - TILE, w: visW + 2 * TILE, h: visH + 2 * TILE };
  const inView = (r: { x: number; y: number; w: number; h: number }) =>
    !options.culling || (r.x + r.w > visible.x && r.x < visible.x + visible.w && r.y + r.h > visible.y && r.y < visible.y + visible.h);

  for (const p of world.platforms) {
    if (!inView(p)) {
      stats.entitiesCulled++;
      continue;
    }
    stats.entitiesDrawn++;
    ctx.fillStyle = '#8a6a43';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#c9a26b';
    ctx.fillRect(p.x, p.y, p.w, 2);
  }
  for (const e of world.enemies) {
    if (!inView(e.body)) {
      stats.entitiesCulled++;
      continue;
    }
    stats.entitiesDrawn++;
    drawEnemy(ctx, e, options.frame, options.reduceMotion);
  }
  if (world.boss) {
    if (inView(world.boss.body)) {
      stats.entitiesDrawn++;
      drawBoss(ctx, world.boss, options.frame, options.reduceMotion);
    } else stats.entitiesCulled++;
  }
  for (const shot of world.projectiles) {
    if (!inView(shot)) {
      stats.entitiesCulled++;
      continue;
    }
    stats.entitiesDrawn++;
    ctx.fillStyle = shot.ground ? '#e8f4ff' : '#ff8c42';
    ctx.beginPath();
    ctx.ellipse(shot.x + shot.w / 2, shot.y + shot.h / 2, shot.w / 2, shot.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawPlayer(ctx, world, options.frame, options.reduceMotion);
  stats.entitiesDrawn++;

  ctx.font = '700 8px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const p of world.popups) {
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, p.ttl / 20)})`;
    ctx.fillText(p.text, p.x + TILE / 2, p.y - (options.reduceMotion ? 0 : (40 - p.ttl) * 0.4));
  }

  if (options.overlays) drawOverlays(ctx, world, options, range, viewX, viewY, visW, visH);
  if (options.zoomOut) {
    // Viewport real (o que o jogador vê) dentro da visão afastada
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(cam.x, cam.y, cam.w, cam.h);
    ctx.setLineDash([]);
  }
  ctx.restore();
  drawHud(ctx, world);
  return stats;
}

function mapCells(world: GameWorld): { c0: number; c1: number; r0: number; r1: number } {
  if (world.streamer) {
    const loaded = world.streamer.map.loaded();
    const first = loaded[0] ?? 0;
    const last = loaded[loaded.length - 1] ?? 0;
    return { c0: first * CHUNK_COLS, c1: (last + 1) * CHUNK_COLS - 1, r0: 0, r1: world.map.rows - 1 };
  }
  return { c0: 0, c1: world.map.cols - 1, r0: 0, r1: world.map.rows - 1 };
}

// #region snippet:parallax
/** Fundo em camadas: cada camada rola a uma fração da câmera (profundidade) */
function drawBackground(ctx: CanvasRenderingContext2D, world: GameWorld, palette: Palette, camX: number, reduceMotion: boolean): void {
  const [top, bottom] = world.level?.theme === 'castle' ? SCENE_SKIES[Math.min(world.sceneStage, 2)] : [palette.skyTop, palette.skyBottom];
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, top);
  sky.addColorStop(1, bottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const theme = world.level?.theme ?? 'forest';
  const layers: [number, string, number][] = [
    [0.15, palette.far, 70],
    [0.4, palette.near, 40],
  ];
  for (const [factor, color, height] of layers) {
    const offset = reduceMotion ? 0 : camX * factor;
    ctx.fillStyle = color;
    const step = 32;
    const start = Math.floor(offset / step) - 1;
    for (let i = start; i < start + VIEW_W / step + 3; i++) {
      const h = (hash32(i, factor * 100) % height) + height * 0.6;
      const x = i * step - offset;
      if (theme === 'caves') {
        // Estalactites
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + step / 2, h * 0.9);
        ctx.lineTo(x + step, 0);
        ctx.fill();
      } else if (theme === 'ice') {
        ctx.beginPath();
        ctx.moveTo(x - step / 2, VIEW_H);
        ctx.lineTo(x + step / 2, VIEW_H - h * 1.3);
        ctx.lineTo(x + step * 1.5, VIEW_H);
        ctx.fill();
      } else if (theme === 'castle') {
        ctx.fillRect(x + 4, VIEW_H - h * 1.2, step - 8, h * 1.2);
        ctx.fillRect(x + 4, VIEW_H - h * 1.2 - 6, 6, 6);
        ctx.fillRect(x + step - 10, VIEW_H - h * 1.2 - 6, 6, 6);
      } else {
        ctx.beginPath();
        ctx.arc(x + step / 2, VIEW_H - h * 0.5, h * 0.7, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(x, VIEW_H - h * 0.5, step, h * 0.5);
      }
    }
  }
}
// #endregion

function drawTile(ctx: CanvasRenderingContext2D, world: GameWorld, tile: Tile, col: number, row: number, palette: Palette, options: RenderOptions): void {
  const x = col * TILE;
  const y = row * TILE;
  const frame = options.reduceMotion ? 0 : options.frame;
  switch (tile) {
    case Tile.Ground:
      ctx.fillStyle = palette.ground;
      ctx.fillRect(x, y, TILE, TILE);
      ctx.fillStyle = palette.detail;
      ctx.fillRect(x + 3 + (hash32(col, row) % 8), y + 6 + (hash32(row, col) % 6), 2, 2);
      if (!isSolidTile(world.map.get(col, row - 1))) {
        ctx.fillStyle = palette.top;
        ctx.fillRect(x, y, TILE, 4);
      }
      break;
    case Tile.Stone:
      ctx.fillStyle = '#7d7f8f';
      ctx.fillRect(x, y, TILE, TILE);
      ctx.fillStyle = '#5f6170';
      ctx.fillRect(x, y + 7, TILE, 1);
      ctx.fillRect(x + (row % 2 ? 4 : 11), y, 1, 7);
      ctx.fillRect(x + (row % 2 ? 11 : 4), y + 8, 1, 8);
      break;
    case Tile.Brick:
      ctx.fillStyle = '#b5653a';
      ctx.fillRect(x, y, TILE, TILE);
      ctx.fillStyle = '#7e3f22';
      ctx.fillRect(x, y + 7, TILE, 1);
      ctx.fillRect(x + 7, y, 1, 7);
      ctx.fillRect(x + 3, y + 8, 1, 8);
      ctx.fillRect(x + 12, y + 8, 1, 8);
      break;
    case Tile.CoinBlock:
    case Tile.ShieldBlock:
    case Tile.JumpBlock:
    case Tile.SpeedBlock:
    case Tile.StarBlock: {
      // Caixote de suprimentos: moldura escura, tábuas claras e um emblema com o conteúdo
      ctx.fillStyle = '#5a3a1e';
      ctx.fillRect(x, y, TILE, TILE);
      ctx.fillStyle = '#c8955a';
      ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
      ctx.fillStyle = '#9c6b3a';
      ctx.fillRect(x + 2, y + 6, TILE - 4, 1);
      ctx.fillRect(x + 2, y + 10, TILE - 4, 1);
      ctx.fillStyle = '#8a8f99';
      for (const [dx, dy] of [[1, 1], [TILE - 3, 1], [1, TILE - 3], [TILE - 3, TILE - 3]]) ctx.fillRect(x + dx, y + dy, 2, 2);
      const power =
        tile === Tile.ShieldBlock ? 'shield' : tile === Tile.JumpBlock ? 'superJump' : tile === Tile.SpeedBlock ? 'speed' : tile === Tile.StarBlock ? 'invincibility' : null;
      ctx.fillStyle = '#3b2410';
      ctx.beginPath();
      ctx.arc(x + TILE / 2, y + TILE / 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = power ? POWER_COLORS[power] : '#ffd23f';
      ctx.beginPath();
      ctx.arc(x + TILE / 2, y + TILE / 2, 3.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case Tile.UsedBlock:
      ctx.fillStyle = '#8b6b4a';
      ctx.fillRect(x, y, TILE, TILE);
      ctx.strokeStyle = '#5b4430';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
      break;
    case Tile.OneWay:
      ctx.fillStyle = '#9b7448';
      ctx.fillRect(x, y, TILE, 5);
      ctx.fillStyle = '#c99a62';
      ctx.fillRect(x, y, TILE, 2);
      break;
    case Tile.Spikes:
      ctx.fillStyle = '#c9ced6';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(x + 1 + i * 5, y + TILE);
        ctx.lineTo(x + 3.5 + i * 5, y + 7);
        ctx.lineTo(x + 6 + i * 5, y + TILE);
        ctx.fill();
      }
      break;
    case Tile.Lava: {
      ctx.fillStyle = '#e4572e';
      ctx.fillRect(x, y + 3, TILE, TILE - 3);
      ctx.fillStyle = '#ffb347';
      ctx.fillRect(x, y + 3 + Math.sin(frame / 12 + col) * 1.5, TILE, 2);
      break;
    }
    case Tile.Ice:
      ctx.fillStyle = '#a9dcf5';
      ctx.fillRect(x, y, TILE, TILE);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, y, TILE, 3);
      ctx.fillRect(x + 3, y + 6, 6, 1);
      break;
    case Tile.Door:
      ctx.fillStyle = '#5a3b22';
      ctx.fillRect(x, y, TILE, TILE);
      ctx.fillStyle = '#2f1f12';
      ctx.fillRect(x + 4, y, 2, TILE);
      ctx.fillRect(x + 10, y, 2, TILE);
      break;
    case Tile.Lever:
    case Tile.LeverOn:
      ctx.fillStyle = '#4b4f5c';
      ctx.fillRect(x + 4, y + 12, 8, 4);
      ctx.strokeStyle = tile === Tile.LeverOn ? '#2fbf71' : '#e4572e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 13);
      ctx.lineTo(x + (tile === Tile.LeverOn ? 13 : 3), y + 4);
      ctx.stroke();
      break;
    case Tile.ToggleA:
    case Tile.ToggleB: {
      const solid = (tile === Tile.ToggleA) === (world.collision.togglePhase === 0);
      const color = tile === Tile.ToggleA ? '#2bb3c0' : '#d0559b';
      if (solid) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, TILE, TILE);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(x + 2, y + 2, TILE - 4, 3);
      } else {
        ctx.strokeStyle = color;
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 1.5, y + 1.5, TILE - 3, TILE - 3);
        ctx.setLineDash([]);
      }
      break;
    }
    case Tile.Crumble: {
      const shake = options.reduceMotion ? 0 : world.crumbleProgress(col, row) * Math.sin(options.frame) * 1.5;
      ctx.fillStyle = '#c8a56d';
      ctx.fillRect(x + shake, y, TILE, TILE / 2);
      ctx.strokeStyle = '#7a5f36';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 4 + shake, y);
      ctx.lineTo(x + 7 + shake, y + 4);
      ctx.lineTo(x + 11 + shake, y + 8);
      ctx.stroke();
      break;
    }
    case Tile.Coin: {
      const w = options.reduceMotion ? 5 : 2 + Math.abs(Math.sin(options.frame / 10 + col)) * 3;
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.ellipse(x + TILE / 2, y + TILE / 2, w, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case Tile.Checkpoint:
    case Tile.CheckpointOn:
      ctx.fillStyle = '#d7dbe3';
      ctx.fillRect(x + 3, y, 2, TILE);
      ctx.fillStyle = tile === Tile.CheckpointOn ? '#2fbf71' : '#8b93a3';
      ctx.fillRect(x + 5, y + 1, 8, 6);
      break;
    case Tile.Exit: {
      const locked = world.boss !== null && world.boss.state !== 'defeated';
      ctx.fillStyle = locked ? '#5b5f6e' : '#7c4dff';
      ctx.fillRect(x + 1, y - TILE, TILE - 2, TILE * 2);
      ctx.fillStyle = locked ? '#3a3d48' : '#c7b5ff';
      ctx.fillRect(x + 4, y - TILE + 3, TILE - 8, TILE * 2 - 3);
      if (locked) {
        ctx.fillStyle = '#9aa0ae';
        for (let i = 0; i < 3; i++) ctx.fillRect(x + 4 + i * 3, y - TILE + 3, 1, TILE * 2 - 3);
      }
      break;
    }
    case Tile.WindRight:
    case Tile.WindLeft: {
      const dir = tile === Tile.WindRight ? 1 : -1;
      const phase = (((frame * 2 * dir) % TILE) + TILE) % TILE;
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + phase, y + 5 + (col % 3) * 3);
      ctx.lineTo(x + phase + 5 * dir, y + 5 + (col % 3) * 3);
      ctx.stroke();
      break;
    }
    case Tile.Fire:
      ctx.fillStyle = '#3f3a46';
      ctx.fillRect(x, y, TILE, TILE);
      ctx.fillStyle = '#1f1c24';
      ctx.fillRect(x + 5, y, 6, 3);
      if (world.fireOn) {
        const flicker = options.reduceMotion ? 0 : Math.sin(options.frame / 3) * 2;
        ctx.fillStyle = '#ff8c42';
        ctx.beginPath();
        ctx.moveTo(x + 3, y);
        ctx.quadraticCurveTo(x + 8, y - TILE - 4 - flicker, x + 13, y);
        ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.moveTo(x + 6, y);
        ctx.quadraticCurveTo(x + 8, y - TILE / 2 - flicker, x + 10, y);
        ctx.fill();
      }
      break;
    case Tile.Rune: {
      // Aviso: as runas piscam antes de virar lava
      const warning = world.boss?.scene === 'lava-floor' && world.boss.state === 'transition';
      const lit = warning && (options.reduceMotion || Math.floor(options.frame / 6) % 2 === 0);
      ctx.fillStyle = lit ? '#ff6b3d' : '#5d4b8a';
      ctx.fillRect(x, y, TILE, TILE);
      ctx.strokeStyle = lit ? '#ffd166' : '#a58df0';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 3.5, y + 3.5, TILE - 7, TILE - 7);
      break;
    }
    default:
      break;
  }
}

// #region snippet:draw-pip
/** Pip, a exploradora-robô: personagem original desenhada com formas simples */
function drawPlayer(ctx: CanvasRenderingContext2D, world: GameWorld, frame: number, reduceMotion: boolean): void {
  const p = world.player;
  const b = p.body;
  if (p.hurt > 0 && world.phase === 'playing' && !reduceMotion && Math.floor(frame / 4) % 2 === 0) return;
  const x = Math.round(b.x);
  const y = Math.round(b.y);
  const dir = p.facing;
  if (p.power.speed > 0 && !reduceMotion) {
    ctx.fillStyle = 'rgba(32, 196, 216, 0.35)';
    ctx.fillRect(x - dir * 8, y + 4, 6, 2);
    ctx.fillRect(x - dir * 12, y + 8, 6, 2);
  }
  // Rodas
  ctx.fillStyle = '#2d3142';
  ctx.fillRect(x + 1, y + b.h - 3, 4, 3);
  ctx.fillRect(x + b.w - 5, y + b.h - 3, 4, 3);
  // Corpo
  ctx.fillStyle = world.phase === 'dying' ? '#9aa0ae' : '#21a99c';
  ctx.beginPath();
  ctx.roundRect(x, y + 2, b.w, b.h - 4, 3);
  ctx.fill();
  // Visor com o olho voltado para a frente
  ctx.fillStyle = '#16213e';
  ctx.fillRect(x + 2, y + 4, b.w - 4, 5);
  ctx.fillStyle = '#7ef9ff';
  ctx.fillRect(x + (dir > 0 ? b.w - 6 : 3), y + 5, 3, 3);
  // Antena
  ctx.fillStyle = '#2d3142';
  ctx.fillRect(x + b.w / 2 - 0.5, y - 2, 1, 4);
  ctx.fillStyle = p.power.superJump > 0 ? POWER_COLORS.superJump : '#ffb703';
  ctx.fillRect(x + b.w / 2 - 1.5, y - 3, 3, 2);
  if (p.power.shield) {
    ctx.strokeStyle = POWER_COLORS.shield;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x + b.w / 2, y + b.h / 2, 11, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (p.power.invincibility > 0) {
    ctx.strokeStyle = reduceMotion ? POWER_COLORS.invincibility : `hsl(${(frame * 12) % 360} 90% 60%)`;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 2, y - 2, b.w + 4, b.h + 4);
  }
}
// #endregion

function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, frame: number, reduceMotion: boolean): void {
  const b = e.body;
  const x = Math.round(b.x);
  const squash = e.state === 'defeated' ? b.h / 2 : 0;
  const y = Math.round(b.y) + squash;
  const h = b.h - squash;
  ctx.globalAlpha = e.state === 'defeated' ? Math.max(0, 1 - e.stateTicks / 30) : 1;
  ctx.fillStyle = ENEMY_COLORS[e.kind];
  switch (e.kind) {
    case 'flyer': {
      const flap = reduceMotion ? 0 : Math.sin(frame / 4 + e.id) * 3;
      ctx.beginPath();
      ctx.moveTo(x, y + 4 + flap);
      ctx.lineTo(x + b.w / 2, y + 6);
      ctx.lineTo(x + b.w, y + 4 + flap);
      ctx.lineTo(x + b.w / 2, y + h);
      ctx.fill();
      ctx.fillRect(x + 4, y, b.w - 8, h - 2);
      break;
    }
    case 'shooter':
      ctx.fillRect(x, y + 4, b.w, h - 4);
      ctx.fillStyle = '#4b4f5c';
      ctx.fillRect(e.facing > 0 ? x + b.w - 2 : x - 4, y + 5, 6, 4);
      break;
    case 'guardian':
      ctx.fillRect(x, y, b.w, h);
      ctx.fillStyle = '#e9ecef';
      ctx.fillRect(e.facing > 0 ? x + b.w - 4 : x, y + 3, 4, h - 6);
      break;
    case 'hopper':
      ctx.beginPath();
      ctx.ellipse(x + b.w / 2, y + h / 2 + 1, b.w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    default:
      ctx.beginPath();
      ctx.roundRect(x, y, b.w, h, 4);
      ctx.fill();
  }
  // Olhos: pupila vermelha em alerta, perseguição ou ataque
  const angry = e.state === 'alert' || e.state === 'chase' || e.state === 'attack';
  const ex = e.facing > 0 ? x + b.w - 6 : x + 2;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(ex, y + 3, 4, 3);
  ctx.fillStyle = angry ? '#d62828' : '#1b1b1b';
  ctx.fillRect(ex + (e.facing > 0 ? 2 : 0), y + 4, 2, 2);
  ctx.textAlign = 'center';
  if (e.state === 'stunned') {
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 7px system-ui, sans-serif';
    ctx.fillText('zz', x + b.w / 2, y - 2);
  } else if (e.state === 'alert') {
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 9px system-ui, sans-serif';
    ctx.fillText('!', x + b.w / 2, y - 3);
  }
  ctx.globalAlpha = 1;
}

const BOSS_COLORS: Record<Boss['def']['id'], [string, string]> = {
  'moss-golem': ['#4f7d3a', '#8bc34a'],
  'crystal-bat': ['#4a3f8f', '#9ad1ff'],
  'frost-sentinel': ['#5d86a8', '#e0f4ff'],
  'shadow-architect': ['#3b2459', '#c77dff'],
};

function drawBoss(ctx: CanvasRenderingContext2D, boss: Boss, frame: number, reduceMotion: boolean): void {
  if (boss.state === 'defeated' && boss.stateTicks > 60) return;
  const b = boss.body;
  const [base, light] = BOSS_COLORS[boss.def.id];
  const flashing = boss.state === 'telegraph' || boss.state === 'hurt';
  const flash = flashing && (reduceMotion ? boss.state === 'hurt' : Math.floor(frame / 4) % 2 === 0);
  ctx.globalAlpha = boss.state === 'defeated' ? Math.max(0, 1 - boss.stateTicks / 60) : 1;
  ctx.fillStyle = flash ? '#ffffff' : base;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 6);
  ctx.fill();
  ctx.fillStyle = light;
  ctx.fillRect(b.x + 4, b.y + 4, b.w - 8, 4);
  if (boss.state === 'telegraph') {
    // Sinal do próximo ataque: contorno amarelo (não depende só do piscar)
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
  }
  const eye = boss.facing > 0 ? b.x + b.w - 10 : b.x + 4;
  ctx.fillStyle = boss.state === 'recover' ? '#ffd166' : '#ff4d6d';
  ctx.fillRect(eye, b.y + 10, 6, 5);
  if (boss.state === 'recover') {
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★ ★', b.x + b.w / 2, b.y - 3);
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx: CanvasRenderingContext2D, world: GameWorld): void {
  const p = world.player.power;
  let x = 6;
  if (p.shield) {
    ctx.fillStyle = POWER_COLORS.shield;
    ctx.beginPath();
    ctx.arc(x + 5, 10, 5, 0, Math.PI * 2);
    ctx.fill();
    x += 14;
  }
  const timers: [keyof typeof POWER_COLORS, number, number][] = [
    ['superJump', p.superJump, 720],
    ['speed', p.speed, 600],
    ['invincibility', p.invincibility, 480],
  ];
  for (const [kind, ticks, max] of timers) {
    if (ticks <= 0) continue;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x, 6, 28, 8);
    ctx.fillStyle = POWER_COLORS[kind];
    ctx.fillRect(x + 1, 7, (26 * ticks) / max, 6);
    x += 32;
  }
  const boss = world.boss;
  if (boss && boss.state !== 'dormant' && boss.state !== 'defeated') {
    const stage = bossStage(boss);
    const w = 120;
    const bx = VIEW_W / 2 - w / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(bx - 2, 4, w + 4, 10);
    ctx.fillStyle = '#ff4d6d';
    ctx.fillRect(bx, 6, (w * Math.max(0, boss.hp)) / stage.hp, 6);
    if (boss.def.stages.length > 1) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 7px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${boss.stage + 1}/${boss.def.stages.length}`, bx + w + 6, 12);
    }
  }
}

// #region snippet:dev-overlays
function drawOverlays(
  ctx: CanvasRenderingContext2D,
  world: GameWorld,
  options: RenderOptions,
  range: { c0: number; c1: number; r0: number; r1: number },
  viewX: number,
  viewY: number,
  visW: number,
  visH: number,
): void {
  const o = options.overlays!;
  ctx.lineWidth = 1;
  if (o.grid) drawGrid(ctx, range, viewX, viewY);
  if (o.chunks) drawChunks(ctx, world, viewY);
  if (o.graph && options.graph) drawGraph(ctx, options.graph, viewX, viewY, visW, visH);
  if (o.hitboxes) {
    const b = world.player.body;
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#06d6a0';
    ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
    ctx.strokeStyle = '#ef476f';
    for (const e of world.enemies) ctx.strokeRect(e.body.x + 0.5, e.body.y + 0.5, e.body.w - 1, e.body.h - 1);
    for (const s of world.projectiles) ctx.strokeRect(s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1);
    ctx.strokeStyle = '#ffd166';
    for (const p of world.platforms) ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
    if (world.boss) {
      const bb = world.boss.body;
      ctx.strokeStyle = '#c77dff';
      ctx.strokeRect(bb.x + 0.5, bb.y + 0.5, bb.w - 1, bb.h - 1);
    }
  }
  if (o.contacts) {
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = '#ffd166';
    for (const c of world.player.body.contacts) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.x + c.nx * 8, c.y + c.ny * 8);
      ctx.stroke();
    }
  }
  if (o.vectors) drawVectors(ctx, world);
  if (o.trajectory && options.trajectory) {
    ctx.fillStyle = '#4cc9f0';
    for (let i = 0; i < options.trajectory.length; i += 2) {
      const pt = options.trajectory[i];
      ctx.fillRect(pt.x - 1, pt.y - 1, 2, 2);
    }
  }
  if (o.ai) drawAi(ctx, world);
  if (options.selected) {
    const s = options.selected;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([2, 2]);
    ctx.strokeRect(s.x - 2, s.y - 2, s.w + 4, s.h + 4);
    ctx.setLineDash([]);
  }
}
// #endregion

function drawGrid(ctx: CanvasRenderingContext2D, range: { c0: number; c1: number; r0: number; r1: number }, viewX: number, viewY: number): void {
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  for (let c = range.c0; c <= range.c1 + 1; c++) {
    ctx.moveTo(c * TILE + 0.5, range.r0 * TILE);
    ctx.lineTo(c * TILE + 0.5, (range.r1 + 1) * TILE);
  }
  for (let r = range.r0; r <= range.r1 + 1; r++) {
    ctx.moveTo(range.c0 * TILE, r * TILE + 0.5);
    ctx.lineTo((range.c1 + 1) * TILE, r * TILE + 0.5);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '6px monospace';
  ctx.textAlign = 'left';
  for (let c = range.c0; c <= range.c1; c++) if (c % 4 === 0) ctx.fillText(String(c), c * TILE + 1, Math.max(range.r0 * TILE, viewY) + 22);
  for (let r = range.r0; r <= range.r1; r++) if (r % 2 === 0) ctx.fillText(String(r), Math.max(range.c0 * TILE, viewX) + 1, r * TILE + 7);
}

function drawChunks(ctx: CanvasRenderingContext2D, world: GameWorld, viewY: number): void {
  const height = world.map.rows * TILE;
  if (world.streamer) {
    const playerChunk = Math.floor(world.player.body.x / TILE / CHUNK_COLS);
    for (const k of world.streamer.map.loaded()) {
      const x0 = k * CHUNK_COLS * TILE;
      // Área de pré-carregamento: chunks já gerados à frente do jogador
      if (k > playerChunk) {
        ctx.fillStyle = 'rgba(255, 209, 102, 0.10)';
        ctx.fillRect(x0, 0, CHUNK_COLS * TILE, height);
      }
      ctx.strokeStyle = '#ffd166';
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(x0 + 0.5, 0);
      ctx.lineTo(x0 + 0.5, height);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#ffd166';
      ctx.font = '700 7px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`chunk ${k}`, x0 + 3, Math.max(0, viewY) + 30);
    }
  }
  // Limites da câmera (no modo infinito, a borda esquerda só avança)
  const b = world.camera.bounds;
  ctx.strokeStyle = '#ef476f';
  ctx.beginPath();
  ctx.moveTo(b.minX + 0.5, 0);
  ctx.lineTo(b.minX + 0.5, height);
  if (Number.isFinite(b.maxX)) {
    ctx.moveTo(b.maxX - 0.5, 0);
    ctx.lineTo(b.maxX - 0.5, height);
  }
  ctx.stroke();
}

/** Vetores do jogador: velocidade (azul), aceleração resultante (laranja) e forças separadas */
function drawVectors(ctx: CanvasRenderingContext2D, world: GameWorld): void {
  const p = world.player;
  const cx = p.body.x + p.body.w / 2;
  const cy = p.body.y + p.body.h / 2;
  arrow(ctx, cx, cy, p.body.vx * 0.12, p.body.vy * 0.12, '#4cc9f0');
  arrow(ctx, cx, cy, p.ax * 0.012, p.ay * 0.012, '#f77f00');
  arrow(ctx, cx, cy + 2, 0, p.forces.gravity * 0.008, '#adb5bd');
  if (p.forces.input) arrow(ctx, cx, cy - 2, p.forces.input * 0.008, 0, '#06d6a0');
  if (p.forces.friction) arrow(ctx, cx, cy + 4, p.forces.friction * 0.008, 0, '#ef476f');
  if (p.forces.wind) arrow(ctx, cx, cy - 5, p.forces.wind * 0.02, 0, '#ffffff');
}

function arrow(ctx: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number, color: string): void {
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + dx, y + dy);
  ctx.stroke();
  const ux = dx / len;
  const uy = dy / len;
  ctx.beginPath();
  ctx.moveTo(x + dx, y + dy);
  ctx.lineTo(x + dx - ux * 4 - uy * 2.5, y + dy - uy * 4 + ux * 2.5);
  ctx.lineTo(x + dx - ux * 4 + uy * 2.5, y + dy - uy * 4 - ux * 2.5);
  ctx.fill();
}

function drawAi(ctx: CanvasRenderingContext2D, world: GameWorld): void {
  ctx.font = '6px monospace';
  ctx.textAlign = 'center';
  ctx.lineWidth = 1;
  for (const e of world.enemies) {
    const b = e.body;
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.5)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(cx, cy, e.detect, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Região de patrulha
    ctx.strokeStyle = 'rgba(6, 214, 160, 0.8)';
    ctx.beginPath();
    ctx.moveTo(e.region.min, b.y + b.h + 2);
    ctx.lineTo(e.region.max + b.w, b.y + b.h + 2);
    ctx.stroke();
    if (e.target) {
      ctx.strokeStyle = '#ef476f';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(e.target.x, e.target.y);
      ctx.stroke();
    }
    if (e.plan.length) {
      ctx.fillStyle = '#c77dff';
      for (const pt of e.plan) ctx.fillRect(pt.x - 0.5, pt.y - 0.5, 1.5, 1.5);
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillText(e.state, cx, b.y - 9);
  }
  const boss = world.boss;
  if (boss) {
    ctx.strokeStyle = '#c77dff';
    ctx.setLineDash([5, 3]);
    ctx.strokeRect(boss.arena.minX, boss.arena.top, boss.arena.maxX - boss.arena.minX, boss.arena.floor - boss.arena.top);
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffffff';
    ctx.font = '7px monospace';
    ctx.fillText(`${boss.state} · ${boss.stage + 1}/${boss.def.stages.length} · hp ${boss.hp}`, boss.body.x + boss.body.w / 2, boss.body.y - 12);
    if (boss.state === 'transition' && boss.scene) {
      ctx.fillText(`cena em ${Math.max(0, SCENE_WARNING - boss.stateTicks)}`, boss.body.x + boss.body.w / 2, boss.body.y - 20);
    }
  }
}

/** Grafo de navegação do validador: nós alcançáveis (verde), inalcançáveis (vermelho) e caminho BFS (amarelo) */
function drawGraph(ctx: CanvasRenderingContext2D, data: NonNullable<RenderOptions['graph']>, viewX: number, viewY: number, visW: number, visH: number): void {
  const { graph, path, reachable, offsetCol } = data;
  const pos = (i: number) => ({ x: (graph.nodes[i].col + offsetCol) * TILE + TILE / 2, y: (graph.nodes[i].row + 1) * TILE - 2 });
  const visible = (p: { x: number; y: number }) => p.x > viewX - TILE && p.x < viewX + visW + TILE && p.y > viewY - TILE && p.y < viewY + visH + TILE;
  ctx.lineWidth = 0.6;
  graph.adj.forEach((edges, from) => {
    const a = pos(from);
    if (!visible(a)) return;
    for (const edge of edges) {
      if (edge.kind === 'walk') continue;
      const b = pos(edge.to);
      ctx.strokeStyle = edge.kind === 'jump' ? 'rgba(76, 201, 240, 0.35)' : 'rgba(247, 127, 0, 0.35)';
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  });
  graph.nodes.forEach((_, i) => {
    const p = pos(i);
    if (!visible(p)) return;
    ctx.fillStyle = reachable.has(i) ? '#06d6a0' : '#ef476f';
    ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
  });
  if (path.length > 1) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.beginPath();
    path.forEach((n, i) => {
      const p = pos(n);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
  }
}
