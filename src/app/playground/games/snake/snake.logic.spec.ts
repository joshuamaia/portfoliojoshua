import { GameLoop } from '../../core/game-loop';
import { seededRng } from '../../core/random';
import { SNAKE_CONTENT } from './snake.content';
import { SnakeState, createGame, queueDirection, spawnFood, step, tickInterval } from './snake.logic';
import { SNIPPETS } from './snake.snippets';

const rng = () => seededRng(1);

function at(state: SnakeState, snake: { x: number; y: number }[], extra: Partial<SnakeState> = {}): SnakeState {
  return { ...state, snake, ...extra };
}

describe('Snake — lógica', () => {
  const base = createGame(10, 10, rng());

  it('move a cabeça e mantém o tamanho', () => {
    const s = at(base, [{ x: 3, y: 5 }, { x: 2, y: 5 }, { x: 1, y: 5 }], { food: { x: 9, y: 9 } });
    const next = step(s, rng());
    expect(next.snake).toEqual([{ x: 4, y: 5 }, { x: 3, y: 5 }, { x: 2, y: 5 }]);
    expect(next.alive).toBeTrue();
  });

  it('cresce e pontua ao comer, gerando novo alimento fora da cobra', () => {
    const s = at(base, [{ x: 3, y: 5 }, { x: 2, y: 5 }, { x: 1, y: 5 }], { food: { x: 4, y: 5 } });
    const next = step(s, rng(), 20);
    expect(next.snake.length).toBe(4);
    expect(next.score).toBe(20);
    expect(next.eaten).toBe(1);
    expect(next.snake.some((p) => p.x === next.food!.x && p.y === next.food!.y)).toBeFalse();
  });

  it('morre ao bater na borda', () => {
    const s = at(base, [{ x: 9, y: 0 }, { x: 8, y: 0 }], { food: { x: 0, y: 9 } });
    expect(step(s, rng()).alive).toBeFalse();
  });

  it('morre ao bater no próprio corpo', () => {
    // Cobra em "U" virando para dentro de si mesma
    const snake = [{ x: 2, y: 2 }, { x: 3, y: 2 }, { x: 3, y: 3 }, { x: 2, y: 3 }, { x: 1, y: 3 }];
    const s = at(base, snake, { direction: 'left', food: { x: 9, y: 9 } });
    expect(step(queueDirection(s, 'down'), rng()).alive).toBeFalse();
  });

  it('pode entrar na casa que a cauda acabou de liberar', () => {
    const snake = [{ x: 2, y: 2 }, { x: 3, y: 2 }, { x: 3, y: 3 }, { x: 2, y: 3 }];
    const s = at(base, snake, { direction: 'left', food: { x: 9, y: 9 } });
    expect(step(queueDirection(s, 'down'), rng()).alive).toBeTrue();
  });

  it('recusa inversão de 180° mesmo com duas teclas rápidas', () => {
    let s = at(base, [{ x: 3, y: 5 }, { x: 2, y: 5 }], { direction: 'right', food: { x: 9, y: 9 } });
    expect(queueDirection(s, 'left').queue).toEqual([]);
    s = queueDirection(queueDirection(s, 'up'), 'left');
    expect(s.queue).toEqual(['up', 'left']);
    s = step(s, rng());
    expect(s.direction).toBe('up');
    expect(s.alive).toBeTrue();
  });

  it('gera alimento só em casas livres e detecta tabuleiro cheio', () => {
    const full = [];
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) full.push({ x, y });
    expect(spawnFood(2, 2, full, rng())).toBeNull();
    expect(spawnFood(2, 2, full.slice(0, 3), rng())).toEqual({ x: 1, y: 1 });
  });

  it('acelera até o limite do nível', () => {
    expect(tickInterval('easy', 0)).toBe(170);
    expect(tickInterval('easy', 10)).toBeLessThan(170);
    expect(tickInterval('hard', 1000)).toBe(50);
  });

  it('game loop executa ticks em passo fixo, independente dos quadros', () => {
    let frame: FrameRequestCallback | null = null;
    const scheduler = {
      requestAnimationFrame: (cb: FrameRequestCallback) => ((frame = cb), 1),
      cancelAnimationFrame: () => (frame = null),
    };
    let ticks = 0;
    let renders = 0;
    spyOn(performance, 'now').and.returnValue(0);
    const loop = new GameLoop(() => ticks++, () => renders++, () => 100, scheduler as never);
    loop.start();
    frame!(50); // meio intervalo: nenhum tick
    expect(ticks).toBe(0);
    frame!(250); // +200 ms: dois ticks
    expect(ticks).toBe(2);
    loop.stop();
    expect(loop.running).toBeFalse();
    expect(renders).toBeGreaterThan(0);
  });

  it('todos os trechos de "Por trás do código" existem no fonte', () => {
    for (const ref of SNAKE_CONTENT.behind.snippets) expect(SNIPPETS[ref.id]).withContext(ref.id).toBeDefined();
  });
});
