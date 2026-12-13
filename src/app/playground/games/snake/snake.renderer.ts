import { prepareCanvas, roundRect, themeColors } from '../../core/canvas';
import { SnakeState } from './snake.logic';

export const CELL = 20;

const COLORS = {
  board: '--surface',
  grid: '--border',
  head: '--accent',
  body: '--accent-2',
  food: '--danger',
  eye: '--surface',
};

/** Desenha um estado do jogo. Não altera o estado: a renderização é independente da lógica. */
export function drawSnake(canvas: HTMLCanvasElement, state: SnakeState): void {
  const width = state.cols * CELL;
  const height = state.rows * CELL;
  const ctx = prepareCanvas(canvas, width, height);
  if (!ctx) return;
  const c = themeColors(canvas, COLORS);

  ctx.fillStyle = c.board;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = c.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 1; x < state.cols; x++) {
    ctx.moveTo(x * CELL + 0.5, 0);
    ctx.lineTo(x * CELL + 0.5, height);
  }
  for (let y = 1; y < state.rows; y++) {
    ctx.moveTo(0, y * CELL + 0.5);
    ctx.lineTo(width, y * CELL + 0.5);
  }
  ctx.stroke();

  if (state.food) {
    ctx.fillStyle = c.food;
    ctx.beginPath();
    ctx.arc(state.food.x * CELL + CELL / 2, state.food.y * CELL + CELL / 2, CELL * 0.36, 0, Math.PI * 2);
    ctx.fill();
  }

  state.snake.forEach((part, index) => {
    ctx.globalAlpha = index === 0 ? 1 : Math.max(0.55, 1 - index / (state.snake.length * 1.6));
    ctx.fillStyle = index === 0 ? c.head : c.body;
    roundRect(ctx, part.x * CELL + 1.5, part.y * CELL + 1.5, CELL - 3, CELL - 3, 5);
  });
  ctx.globalAlpha = 1;

  // Olhos indicam a direção da cabeça
  const head = state.snake[0];
  const cx = head.x * CELL + CELL / 2;
  const cy = head.y * CELL + CELL / 2;
  const offset = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[state.direction];
  ctx.fillStyle = c.eye;
  for (const side of [-1, 1]) {
    const ex = cx + offset[0] * 4 + (offset[1] !== 0 ? side * 4 : 0);
    const ey = cy + offset[1] * 4 + (offset[0] !== 0 ? side * 4 : 0);
    ctx.beginPath();
    ctx.arc(ex, ey, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}
