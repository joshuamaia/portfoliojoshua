import { prepareCanvas, themeColors } from '../../core/canvas';
import { OBSTACLES, PHYSICS, WORLD } from './neural-flight.config';
import { Flock } from './neural-flight.simulation';

export interface FlightView {
  /** Agente em destaque (seguido ou selecionado) */
  highlight: number;
  /** Desenhar todos os agentes vivos (senão, só o destaque) */
  showAll: boolean;
  /** Linhas dos sensores do agente em destaque */
  sensors: boolean;
  /** Hitboxes circulares */
  hitboxes: boolean;
  /** Mensagem central (ex.: modo acelerado) */
  message?: string;
}

const COLORS = {
  sky: '--surface',
  sky2: '--surface-2',
  gate: '--accent-2',
  gateEdge: '--accent',
  glider: '--accent',
  other: '--text-soft',
  text: '--heading',
  grid: '--border',
  warning: '--warning',
};

const SENSOR_COLORS = ['#e5484d', '#12a594', '#f5a524'];

/** Desenha o mundo e os agentes de um Flock. Só lê o estado. */
export function drawFlight(canvas: HTMLCanvasElement, flock: Flock, view: FlightView, reduceMotion: boolean): void {
  const { width, height } = WORLD;
  const ctx = prepareCanvas(canvas, width, height);
  if (!ctx) return;
  const c = themeColors(canvas, COLORS);
  const world = flock.world;

  // Céu com faixas de "nuvens" em paralaxe (posição deriva da distância percorrida)
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, c.sky2);
  gradient.addColorStop(1, c.sky);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = c.grid;
  ctx.lineWidth = 1;
  const offset = reduceMotion ? 0 : (world.distance * 0.3) % 80;
  ctx.beginPath();
  for (let x = -offset; x < width; x += 80) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  ctx.stroke();

  for (const o of world.obstacles) drawGate(ctx, o.x, o.gapTop, o.gapBottom, c);

  // Agentes: os demais primeiro, em tom neutro e translúcidos; o destaque por cima
  if (view.showAll) {
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < flock.count; i++) {
      if (!flock.alive[i] || i === view.highlight) continue;
      drawGlider(ctx, flock.y[i], flock.vy[i], c.other, false);
    }
    ctx.globalAlpha = 1;
  }
  const h = view.highlight;
  if (h >= 0 && h < flock.count) {
    if (view.sensors && flock.alive[h]) drawSensors(ctx, flock, h);
    ctx.globalAlpha = flock.alive[h] ? 1 : 0.4;
    drawGlider(ctx, flock.y[h], flock.vy[h], c.glider, !reduceMotion && world.ticks - flock.flapTick[h] < 8);
    ctx.globalAlpha = 1;
  }
  if (view.hitboxes) {
    ctx.strokeStyle = c.warning;
    ctx.setLineDash([3, 3]);
    for (let i = 0; i < flock.count; i++) {
      if (!flock.alive[i] || (!view.showAll && i !== h)) continue;
      ctx.beginPath();
      ctx.arc(PHYSICS.gliderX, flock.y[i], PHYSICS.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  // Placar
  ctx.fillStyle = c.text;
  ctx.font = '700 40px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(String(world.passed), width / 2, 18);

  if (view.message) {
    ctx.fillStyle = c.sky;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(0, height / 2 - 40, width, 80);
    ctx.globalAlpha = 1;
    ctx.fillStyle = c.text;
    ctx.font = '600 16px Inter, system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(view.message, width / 2, height / 2, width - 24);
  }
}

/** Portal de energia: dois pilares com bordas brilhantes na abertura */
function drawGate(ctx: CanvasRenderingContext2D, x: number, gapTop: number, gapBottom: number, c: Record<keyof typeof COLORS, string>): void {
  const w = OBSTACLES.width;
  ctx.fillStyle = c.gate;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.roundRect(x, -10, w, gapTop + 10, [0, 0, 10, 10]);
  ctx.roundRect(x, gapBottom, w, WORLD.height - gapBottom + 10, [10, 10, 0, 0]);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Faixas internas
  ctx.strokeStyle = c.sky;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let y = gapTop - 24; y > 0; y -= 24) {
    ctx.moveTo(x + 8, y);
    ctx.lineTo(x + w - 8, y);
  }
  for (let y = gapBottom + 24; y < WORLD.height; y += 24) {
    ctx.moveTo(x + 8, y);
    ctx.lineTo(x + w - 8, y);
  }
  ctx.stroke();
  ctx.strokeStyle = c.gateEdge;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 4, gapTop - 2);
  ctx.lineTo(x + w - 4, gapTop - 2);
  ctx.moveTo(x + 4, gapBottom + 2);
  ctx.lineTo(x + w - 4, gapBottom + 2);
  ctx.stroke();
}

/** Planador de papel: inclinado conforme a velocidade vertical */
function drawGlider(ctx: CanvasRenderingContext2D, y: number, vy: number, color: string, flapping: boolean): void {
  const angle = Math.max(-0.5, Math.min(0.9, vy / 700));
  ctx.save();
  ctx.translate(PHYSICS.gliderX, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-14, -10);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-14, 10);
  ctx.closePath();
  ctx.fill();
  // Dobra da asa
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-8, 0);
  ctx.stroke();
  if (flapping) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, 6);
    ctx.lineTo(-26, 12);
    ctx.moveTo(-18, -6);
    ctx.lineTo(-26, -12);
    ctx.stroke();
  }
  ctx.restore();
}

/** Sensores: distância horizontal ao portal e verticais ao topo e à base da abertura */
function drawSensors(ctx: CanvasRenderingContext2D, flock: Flock, i: number): void {
  const next = flock.world.next;
  const x = PHYSICS.gliderX;
  const y = flock.y[i];
  const targetX = next.x + OBSTACLES.width;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  const lines: [number, number, string][] = [
    [targetX, y, SENSOR_COLORS[2]],
    [targetX, next.gapTop, SENSOR_COLORS[0]],
    [targetX, next.gapBottom, SENSOR_COLORS[1]],
  ];
  for (const [tx, ty, color] of lines) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(tx, ty, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.setLineDash([]);
}
