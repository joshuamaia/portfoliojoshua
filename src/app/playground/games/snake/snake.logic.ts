import { Direction, delta, opposite } from '../../core/direction';
import { Rng, randomInt } from '../../core/random';
import { Level } from '../../playground-strings';

export interface Point {
  x: number;
  y: number;
}

export interface SnakeState {
  cols: number;
  rows: number;
  /** Corpo da cobra, cabeça primeiro (usado como fila de duas pontas) */
  snake: readonly Point[];
  direction: Direction;
  /** Buffer de entradas: permite duas viradas rápidas entre dois ticks sem perder nenhuma */
  queue: readonly Direction[];
  food: Point | null;
  score: number;
  eaten: number;
  alive: boolean;
  /** Tabuleiro cheio: a cobra ocupou todas as casas */
  won: boolean;
}

export const SPEED: Record<Level, { start: number; min: number; step: number; points: number }> = {
  easy: { start: 170, min: 100, step: 2, points: 10 },
  medium: { start: 130, min: 75, step: 3, points: 20 },
  hard: { start: 95, min: 50, step: 3, points: 30 },
};

const key = (p: Point) => p.y * 1000 + p.x;

export function createGame(cols: number, rows: number, rng: Rng): SnakeState {
  const y = Math.floor(rows / 2);
  const x = Math.floor(cols / 3);
  const snake = [{ x, y }, { x: x - 1, y }, { x: x - 2, y }];
  return {
    cols,
    rows,
    snake,
    direction: 'right',
    queue: [],
    food: spawnFood(cols, rows, snake, rng),
    score: 0,
    eaten: 0,
    alive: true,
    won: false,
  };
}

// #region snippet:spawn-food
/** Sorteia o alimento entre as casas livres: nunca cai sobre a cobra e não depende de tentativas */
export function spawnFood(cols: number, rows: number, snake: readonly Point[], rng: Rng): Point | null {
  const occupied = new Set(snake.map(key));
  const free: Point[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) if (!occupied.has(key({ x, y }))) free.push({ x, y });
  }
  return free.length ? free[randomInt(rng, free.length)] : null;
}
// #endregion

// #region snippet:queue-direction
/** Enfileira uma direção, recusando inversões de 180° e repetições */
export function queueDirection(state: SnakeState, direction: Direction): SnakeState {
  const last = state.queue.length ? state.queue[state.queue.length - 1] : state.direction;
  if (direction === last || direction === opposite(last) || state.queue.length >= 2) return state;
  return { ...state, queue: [...state.queue, direction] };
}
// #endregion

// #region snippet:step
/** Um tick do game loop: move, detecta colisões e trata o alimento */
export function step(state: SnakeState, rng: Rng, points = 10): SnakeState {
  if (!state.alive || state.won) return state;
  const [direction = state.direction, ...queue] = state.queue;
  const { dx, dy } = delta(direction);
  const head = { x: state.snake[0].x + dx, y: state.snake[0].y + dy };
  const eats = state.food !== null && head.x === state.food.x && head.y === state.food.y;

  // A cauda sai do lugar no mesmo tick, a não ser que a cobra cresça
  const body = eats ? state.snake : state.snake.slice(0, -1);
  const hitsWall = head.x < 0 || head.y < 0 || head.x >= state.cols || head.y >= state.rows;
  const hitsSelf = body.some((p) => p.x === head.x && p.y === head.y);
  if (hitsWall || hitsSelf) return { ...state, direction, queue, alive: false };

  const snake = [head, ...body];
  if (!eats) return { ...state, snake, direction, queue };
  const food = spawnFood(state.cols, state.rows, snake, rng);
  return {
    ...state,
    snake,
    direction,
    queue,
    food,
    score: state.score + points,
    eaten: state.eaten + 1,
    won: food === null,
  };
}
// #endregion

/** Intervalo entre ticks: diminui a cada alimento até o mínimo do nível */
export function tickInterval(level: Level, eaten: number): number {
  const speed = SPEED[level];
  return Math.max(speed.min, speed.start - eaten * speed.step);
}
