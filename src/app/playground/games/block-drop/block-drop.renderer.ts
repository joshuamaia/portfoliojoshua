import { prepareCanvas, themeColors } from '../../core/canvas';
import { BlockState, COLS, PieceType, ROWS, cells, ghost } from './block-drop.logic';

export const CELL = 28;

/** Paleta própria das peças (independe do tema; contorno garante contraste com o fundo) */
export const PIECE_COLORS: Record<PieceType, string> = {
  I: '#06b6d4',
  O: '#f59e0b',
  T: '#8b5cf6',
  S: '#10b981',
  Z: '#ef4444',
  J: '#3b82f6',
  L: '#f97316',
};

const THEME = { board: '--surface', grid: '--border', ghost: '--text-soft', outline: '--heading' };

function block(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  const px = x * CELL;
  const py = y * CELL;
  ctx.fillStyle = color;
  ctx.fillRect(px + 1, py + 1, CELL - 2, CELL - 2);
  // Brilho superior e sombra inferior dão volume ao bloco
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(px + 1, py + 1, CELL - 2, 4);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(px + 1, py + CELL - 5, CELL - 2, 4);
}

export function drawBoard(canvas: HTMLCanvasElement, state: BlockState, highContrast: boolean): void {
  const width = COLS * CELL;
  const height = ROWS * CELL;
  const ctx = prepareCanvas(canvas, width, height);
  if (!ctx) return;
  const c = themeColors(canvas, THEME);

  ctx.fillStyle = c.board;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = c.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 1; x < COLS; x++) {
    ctx.moveTo(x * CELL + 0.5, 0);
    ctx.lineTo(x * CELL + 0.5, height);
  }
  for (let y = 1; y < ROWS; y++) {
    ctx.moveTo(0, y * CELL + 0.5);
    ctx.lineTo(width, y * CELL + 0.5);
  }
  ctx.stroke();

  state.board.forEach((row, y) => row.forEach((type, x) => type && block(ctx, x, y, PIECE_COLORS[type])));

  const shadow = ghost(state);
  if (shadow && state.piece) {
    ctx.strokeStyle = c.ghost;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    for (const [x, y] of cells(shadow)) if (y >= 0) ctx.strokeRect(x * CELL + 3, y * CELL + 3, CELL - 6, CELL - 6);
    ctx.setLineDash([]);
  }

  if (state.piece) {
    for (const [x, y] of cells(state.piece)) {
      if (y < 0) continue;
      block(ctx, x, y, PIECE_COLORS[state.piece.type]);
      if (highContrast) {
        ctx.strokeStyle = c.outline;
        ctx.lineWidth = 2;
        ctx.strokeRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4);
      }
    }
  }
}
