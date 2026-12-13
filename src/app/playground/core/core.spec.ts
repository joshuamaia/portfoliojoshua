import { TestBed } from '@angular/core/testing';
import { PLAYGROUND_STRINGS } from '../playground-strings';
import { GAMES } from '../games.catalog';
import { keyToDirection, opposite, swipeDirection } from './direction';
import { GameStorageService, STORAGE_PREFIX } from './game-storage.service';
import { highlight } from './highlight';
import { mathRng, randomInt, seededRng, shuffle } from './random';
import { summarizeRecord } from './record-summary';
import { RecordsService, isBetter } from './records.service';
import { Stopwatch, formatTime } from './stopwatch';

function clearPlaygroundStorage(): void {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(STORAGE_PREFIX)) localStorage.removeItem(key);
  }
}

describe('Playground core', () => {
  describe('random', () => {
    it('seededRng é determinístico', () => {
      const a = seededRng(42);
      const b = seededRng(42);
      const seqA = Array.from({ length: 5 }, () => a());
      expect(Array.from({ length: 5 }, () => b())).toEqual(seqA);
      expect(seqA.every((n) => n >= 0 && n < 1)).toBeTrue();
    });

    it('shuffle (Fisher-Yates) preserva os elementos e não altera a entrada', () => {
      const input = [1, 2, 3, 4, 5, 6, 7, 8];
      const result = shuffle(input, seededRng(7));
      expect(input).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
      expect([...result].sort((x, y) => x - y)).toEqual(input);
    });

    it('shuffle produz distribuição aproximadamente uniforme', () => {
      const rng = seededRng(1);
      const firstPosition = new Map<number, number>();
      for (let i = 0; i < 6000; i++) {
        const first = shuffle([0, 1, 2], rng)[0];
        firstPosition.set(first, (firstPosition.get(first) ?? 0) + 1);
      }
      for (const value of [0, 1, 2]) expect(firstPosition.get(value)!).toBeGreaterThan(1800);
    });

    it('randomInt fica no intervalo', () => {
      for (let i = 0; i < 100; i++) {
        const n = randomInt(mathRng, 5);
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThan(5);
      }
    });
  });

  describe('direção', () => {
    it('converte teclas e gestos', () => {
      expect(keyToDirection('ArrowUp')).toBe('up');
      expect(keyToDirection('a')).toBe('left');
      expect(keyToDirection('x')).toBeNull();
      expect(opposite('left')).toBe('right');
      expect(swipeDirection(40, 5)).toBe('right');
      expect(swipeDirection(-2, -50)).toBe('up');
      expect(swipeDirection(3, 4)).toBeNull();
    });
  });

  describe('cronômetro', () => {
    it('acumula apenas enquanto está rodando', () => {
      let now = 1000;
      const watch = new Stopwatch(() => now, 0);
      watch.start();
      now = 3500;
      watch.pause();
      now = 10_000;
      expect(watch.read()).toBe(2500);
      watch.start();
      now = 10_500;
      expect(watch.read()).toBe(3000);
      watch.reset();
      expect(watch.read()).toBe(0);
      watch.destroy();
    });

    it('formata o tempo', () => {
      expect(formatTime(0)).toBe('0:00');
      expect(formatTime(75_000)).toBe('1:15');
      expect(formatTime(3_723_000)).toBe('1:02:03');
    });
  });

  describe('persistência', () => {
    beforeEach(clearPlaygroundStorage);
    afterEach(clearPlaygroundStorage);

    it('compara recordes conforme o modo', () => {
      expect(isBetter('max', 10, undefined)).toBeTrue();
      expect(isBetter('max', 10, 12)).toBeFalse();
      expect(isBetter('min', 10, 12)).toBeTrue();
    });

    it('grava só recordes melhores, com chaves versionadas por jogo', () => {
      const records = TestBed.inject(RecordsService);
      expect(records.submit('snake', 'easy', 10, 'max')).toBeTrue();
      expect(records.submit('snake', 'easy', 8, 'max')).toBeFalse();
      expect(records.submit('snake', 'easy', 15, 'max')).toBeTrue();
      expect(records.best('snake', 'easy')?.value).toBe(15);
      expect(localStorage.getItem(`${STORAGE_PREFIX}:snake:best:easy`)).toContain('15');
    });

    it('ignora dados inválidos ou corrompidos', () => {
      const records = TestBed.inject(RecordsService);
      localStorage.setItem(`${STORAGE_PREFIX}:snake:best:easy`, '{oops');
      expect(records.best('snake', 'easy')).toBeNull();
      localStorage.setItem(`${STORAGE_PREFIX}:snake:best:easy`, JSON.stringify({ value: 'x' }));
      expect(records.best('snake', 'easy')).toBeNull();
      localStorage.setItem(`${STORAGE_PREFIX}:snake:pref:level`, JSON.stringify('impossible'));
      expect(records.preference('snake', 'level', ['easy', 'medium'] as const, 'easy')).toBe('easy');
    });

    it('continua funcionando sem localStorage', () => {
      const storage = TestBed.inject(GameStorageService);
      spyOn(localStorage, 'setItem').and.throwError('QuotaExceededError');
      spyOn(localStorage, 'getItem').and.throwError('SecurityError');
      expect(storage.available()).toBeFalse();
      expect(storage.write('snake', 'x', 1)).toBeFalse();
      expect(storage.read('snake', 'x', (v): v is number => typeof v === 'number', 7)).toBe(7);
    });

    it('conta partidas e vitórias', () => {
      const records = TestBed.inject(RecordsService);
      records.recordGame('tic-tac-toe', true);
      records.recordGame('tic-tac-toe', false);
      expect(records.stats('tic-tac-toe')).toEqual({ played: 2, won: 1 });
    });

    it('resume recordes para os cards', () => {
      const text = PLAYGROUND_STRINGS['pt-BR'];
      const minesweeper = GAMES.find((g) => g.id === 'minesweeper')!;
      const summary = summarizeRecord(
        minesweeper,
        text,
        (slot) => (slot === 'easy' ? { value: 65_000, date: '2026-12-13' } : null),
        () => ({ played: 0, won: 0 }),
      );
      expect(summary).toBe('Fácil: 1:05');
      const ttt = GAMES.find((g) => g.id === 'tic-tac-toe')!;
      expect(summarizeRecord(ttt, text, () => null, () => ({ played: 3, won: 1 }))).toBe('3 partidas jogadas');
    });
  });

  describe('destaque de sintaxe', () => {
    it('classifica tokens e preserva o texto original', () => {
      const code = "export function score(board: Board): number {\n  // comentário\n  return board.length + 1 + 'x';\n}";
      const tokens = highlight(code);
      expect(tokens.map((t) => t.text).join('')).toBe(code);
      const kinds = (kind: string) => tokens.filter((t) => t.kind === kind).map((t) => t.text.trim());
      expect(kinds('keyword')).toEqual(jasmine.arrayContaining(['export', 'function', 'return']));
      expect(kinds('function')).toContain('score');
      expect(kinds('type')).toContain('Board');
      expect(kinds('comment')).toContain('// comentário');
      expect(kinds('string')).toContain("'x'");
      expect(kinds('number')).toContain('1');
    });
  });
});
