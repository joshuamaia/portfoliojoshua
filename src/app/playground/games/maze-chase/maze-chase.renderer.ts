import { delta } from '../../core/direction';
import { prepareCanvas, themeColors } from '../../core/canvas';
import { TICKS_PER_SECOND } from './maze-chase.config';
import { MazeChaseEngine } from './maze-chase.engine';
import { Actor, Ghost, HITBOX_RADIUS, positionOf } from './maze-chase.entities';
import { GhostId } from './maze-chase.strategies';

export const CELL = 22;

/** Cores próprias de cada sentinela (mesmas no Canvas e no painel de IA) */
export const GHOST_COLORS: Record<GhostId, string> = {
  chaser: '#e5484d',
  ambusher: '#8e4ec6',
  strategist: '#12a594',
  wanderer: '#7cb518',
};

export interface DevOverlay {
  grid: boolean;
  coordinates: boolean;
  hitboxes: boolean;
  paths: boolean;
  visited: boolean;
  scatter: boolean;
}

const COLORS = {
  board: '--surface',
  wall: '--accent-soft',
  edge: '--accent',
  door: '--warning',
  pellet: '--text-soft',
  power: '--accent',
  bonus: '--warning',
  player: '--accent',
  text: '--heading',
  grid: '--border',
};

type Palette = Record<keyof typeof COLORS, string>;

/** Desenha o estado do motor. Só lê o estado; frame é o contador de quadros para animações. */
export function drawMazeChase(canvas: HTMLCanvasElement, engine: MazeChaseEngine, dev: DevOverlay | null, frame: number, reduceMotion: boolean): void {
  const maze = engine.maze;
  const width = maze.cols * CELL;
  const height = maze.rows * CELL;
  const ctx = prepareCanvas(canvas, width, height);
  if (!ctx) return;
  const c = themeColors(canvas, COLORS);
  ctx.fillStyle = c.board;
  ctx.fillRect(0, 0, width, height);

  drawWalls(ctx, engine, c);
  if (dev?.scatter) drawScatterRegions(ctx, engine);
  if (dev?.visited) drawVisited(ctx, engine);
  if (dev?.grid) drawGrid(ctx, engine, c);
  drawPellets(ctx, engine, c, frame, reduceMotion);
  if (dev?.paths) drawPaths(ctx, engine);
  for (const ghost of engine.ghosts) drawGhost(ctx, engine, ghost, frame, reduceMotion);
  drawPlayer(ctx, engine, c, frame);
  if (dev?.hitboxes) drawHitboxes(ctx, engine, c);
  if (dev?.coordinates) drawCoordinates(ctx, engine, c);
}

const center = (x: number, y: number) => ({ x: x * CELL + CELL / 2, y: y * CELL + CELL / 2 });

function drawWalls(ctx: CanvasRenderingContext2D, engine: MazeChaseEngine, c: Palette): void {
  const maze = engine.maze;
  ctx.fillStyle = c.wall;
  ctx.strokeStyle = c.edge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let y = 0; y < maze.rows; y++) {
    for (let x = 0; x < maze.cols; x++) {
      const cell = maze.cell(x, y);
      if (cell === 'door') {
        ctx.save();
        ctx.fillStyle = c.door;
        ctx.fillRect(x * CELL + 2, y * CELL + CELL / 2 - 2, CELL - 4, 4);
        ctx.restore();
        continue;
      }
      if (cell !== 'wall') continue;
      ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
      // Contorno só nas bordas voltadas para corredores: desenho de "circuito"
      const open = (nx: number, ny: number) => ny >= 0 && ny < maze.rows && nx >= 0 && nx < maze.cols && maze.cell(nx, ny) !== 'wall';
      const left = x * CELL + 1;
      const top = y * CELL + 1;
      const right = (x + 1) * CELL - 1;
      const bottom = (y + 1) * CELL - 1;
      if (open(x, y - 1)) {
        ctx.moveTo(left, top);
        ctx.lineTo(right, top);
      }
      if (open(x, y + 1)) {
        ctx.moveTo(left, bottom);
        ctx.lineTo(right, bottom);
      }
      if (open(x - 1, y)) {
        ctx.moveTo(left, top);
        ctx.lineTo(left, bottom);
      }
      if (open(x + 1, y)) {
        ctx.moveTo(right, top);
        ctx.lineTo(right, bottom);
      }
    }
  }
  ctx.stroke();
}

function drawPellets(ctx: CanvasRenderingContext2D, engine: MazeChaseEngine, c: Palette, frame: number, reduceMotion: boolean): void {
  const maze = engine.maze;
  const pulse = reduceMotion ? 1 : 0.8 + 0.2 * Math.sin(frame / 8);
  engine.pellets.forEach((pellet, index) => {
    if (!pellet) return;
    const { x, y } = center(index % maze.cols, Math.floor(index / maze.cols));
    ctx.beginPath();
    if (pellet === 1) {
      ctx.fillStyle = c.pellet;
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    } else {
      ctx.fillStyle = c.power;
      ctx.arc(x, y, 6 * pulse, 0, Math.PI * 2);
    }
    ctx.fill();
  });
  if (engine.bonusActive) {
    const { x, y } = center(maze.bonusTile.x, maze.bonusTile.y);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = c.bonus;
    ctx.fillRect(-6, -6, 12, 12);
    ctx.fillStyle = c.board;
    ctx.fillRect(-2.5, -2.5, 5, 5);
    ctx.restore();
  }
}

function pixel(actor: Actor): { x: number; y: number } {
  const p = positionOf(actor);
  return center(p.x, p.y);
}

/** Sonda do jogador: círculo com anel e uma seta na direção do movimento */
function drawPlayer(ctx: CanvasRenderingContext2D, engine: MazeChaseEngine, c: Palette, frame: number): void {
  const { x, y } = pixel(engine.player);
  let scale = 1;
  if (engine.phase === 'dying') scale = Math.max(0, engine.phaseTimer / 75);
  if (scale <= 0) return;
  const r = 8 * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = c.player;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = c.player;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r + 3 + (engine.player.moving ? Math.sin(frame / 5) : 0), 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  const { dx, dy } = delta(engine.player.direction);
  ctx.rotate(Math.atan2(dy, dx));
  ctx.fillStyle = c.board;
  ctx.beginPath();
  ctx.moveTo(r * 0.7, 0);
  ctx.lineTo(-r * 0.25, -r * 0.45);
  ctx.lineTo(-r * 0.25, r * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Sentinela: corpo de cantos arredondados com um visor deslocado para a direção do movimento */
function drawGhost(ctx: CanvasRenderingContext2D, engine: MazeChaseEngine, ghost: Ghost, frame: number, reduceMotion: boolean): void {
  if (engine.phase === 'dying' && engine.phaseTimer < 40) return;
  const { x, y: rawY } = pixel(ghost);
  const bob = ghost.mode === 'respawning' && !reduceMotion ? Math.sin(frame / 6 + ghost.id.length) * 1.5 : 0;
  const y = rawY + bob;
  const color = GHOST_COLORS[ghost.id];
  const { dx, dy } = delta(ghost.direction);
  ctx.save();
  if (ghost.mode === 'eaten') {
    // Capturada: só o núcleo volta para a base
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }
  const frightened = ghost.mode === 'frightened';
  const ending = frightened && engine.powerTicks < 2 * TICKS_PER_SECOND && Math.floor(frame / 8) % 2 === 0;
  ctx.fillStyle = frightened ? (ending ? '#f8fafc' : '#334155') : color;
  ctx.beginPath();
  ctx.roundRect(x - 9, y - 9, 18, 18, 5);
  ctx.fill();
  if (frightened) {
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Visor
  ctx.fillStyle = frightened ? color : '#0f172a';
  ctx.fillRect(x - 6 + dx * 2, y - 2.5 + dy * 3, 12, 5);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x - 1.5 + dx * 4, y - 1.5 + dy * 3, 3, 3);
  ctx.restore();
}

// ---------------------------------------------------------------- Modo Desenvolvedor

function drawGrid(ctx: CanvasRenderingContext2D, engine: MazeChaseEngine, c: Palette): void {
  const maze = engine.maze;
  ctx.save();
  ctx.strokeStyle = c.grid;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= maze.cols; x++) {
    ctx.moveTo(x * CELL + 0.5, 0);
    ctx.lineTo(x * CELL + 0.5, maze.rows * CELL);
  }
  for (let y = 0; y <= maze.rows; y++) {
    ctx.moveTo(0, y * CELL + 0.5);
    ctx.lineTo(maze.cols * CELL, y * CELL + 0.5);
  }
  ctx.stroke();
  ctx.restore();
}

function drawCoordinates(ctx: CanvasRenderingContext2D, engine: MazeChaseEngine, c: Palette): void {
  const maze = engine.maze;
  ctx.save();
  ctx.fillStyle = c.text;
  ctx.font = '600 8px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let x = 0; x < maze.cols; x++) ctx.fillText(String(x), x * CELL + CELL / 2, CELL / 2);
  for (let y = 1; y < maze.rows; y++) ctx.fillText(String(y), CELL / 2, y * CELL + CELL / 2);
  // Coordenadas das entidades
  ctx.font = '600 9px monospace';
  for (const actor of [engine.player, ...engine.ghosts]) {
    const { x, y } = pixel(actor);
    ctx.fillText(`${actor.tile.x},${actor.tile.y}`, x, y - 15);
  }
  ctx.restore();
}

function drawHitboxes(ctx: CanvasRenderingContext2D, engine: MazeChaseEngine, c: Palette): void {
  ctx.save();
  ctx.lineWidth = 1.5;
  for (const actor of [engine.player, ...engine.ghosts]) {
    const { x, y } = pixel(actor);
    ctx.strokeStyle = 'id' in actor ? GHOST_COLORS[(actor as Ghost).id] : c.text;
    ctx.beginPath();
    ctx.arc(x, y, HITBOX_RADIUS * CELL, 0, Math.PI * 2);
    ctx.stroke();
    // Vetor de direção
    const { dx, dy } = delta(actor.direction);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dx * CELL * 0.8, y + dy * CELL * 0.8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawVisited(ctx: CanvasRenderingContext2D, engine: MazeChaseEngine): void {
  const maze = engine.maze;
  ctx.save();
  ctx.globalAlpha = 0.14;
  for (const ghost of engine.ghosts) {
    const visited = ghost.lastSearch?.visited;
    if (!visited) continue;
    ctx.fillStyle = GHOST_COLORS[ghost.id];
    for (const index of visited) ctx.fillRect((index % maze.cols) * CELL + 2, Math.floor(index / maze.cols) * CELL + 2, CELL - 4, CELL - 4);
  }
  ctx.restore();
}

function drawPaths(ctx: CanvasRenderingContext2D, engine: MazeChaseEngine): void {
  const maze = engine.maze;
  ctx.save();
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  for (const ghost of engine.ghosts) {
    const color = GHOST_COLORS[ghost.id];
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    const start = pixel(ghost);
    ctx.moveTo(start.x, start.y);
    let previous = ghost.tile.x;
    for (const index of ghost.path) {
      const x = index % maze.cols;
      const p = center(x, Math.floor(index / maze.cols));
      // Ao atravessar o túnel, o traço recomeça do outro lado
      if (Math.abs(x - previous) > 1) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
      previous = x;
    }
    ctx.stroke();
    if (ghost.target) {
      const t = center(ghost.target.x, ghost.target.y);
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.moveTo(t.x - 5, t.y - 5);
      ctx.lineTo(t.x + 5, t.y + 5);
      ctx.moveTo(t.x + 5, t.y - 5);
      ctx.lineTo(t.x - 5, t.y + 5);
      ctx.stroke();
    }
    // Ponto de interceptação calculado pela estratégia (antes do ajuste para uma casa livre)
    const aim = ghost.decision?.aim;
    if (aim && ghost.mode === 'chase' && (aim.x !== ghost.target?.x || aim.y !== ghost.target?.y)) {
      const a = center(aim.x, aim.y);
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(a.x, a.y, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
}

function drawScatterRegions(ctx: CanvasRenderingContext2D, engine: MazeChaseEngine): void {
  ctx.save();
  for (const ghost of engine.ghosts) {
    const corner = ghost.strategy.scatterCorner(engine.maze);
    const color = GHOST_COLORS[ghost.id];
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.12;
    ctx.fillRect((corner.x - 1) * CELL, (corner.y - 1) * CELL, CELL * 3, CELL * 3);
    ctx.globalAlpha = 0.8;
    ctx.strokeStyle = color;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect((corner.x - 1) * CELL + 1, (corner.y - 1) * CELL + 1, CELL * 3 - 2, CELL * 3 - 2);
    ctx.setLineDash([]);
  }
  ctx.restore();
}
