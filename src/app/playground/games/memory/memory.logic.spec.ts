import { seededRng } from '../../core/random';
import { MEMORY_CONTENT } from './memory.content';
import { BOARDS, MemoryState, deal, flip, hideMismatch, isComplete, isLocked, score } from './memory.logic';
import { SNIPPETS } from './memory.snippets';

/** Índices das duas cartas de um símbolo */
function pairOf(state: MemoryState, symbol: number): [number, number] {
  const idx = state.cards.filter((c) => c.symbol === symbol).map((c) => c.id);
  return [idx[0], idx[1]];
}

describe('Jogo da Memória — lógica', () => {
  it('distribui exatamente dois de cada símbolo', () => {
    for (const level of ['easy', 'medium', 'hard'] as const) {
      const state = deal(BOARDS[level].pairs, seededRng(1), 12);
      expect(state.cards.length).toBe(BOARDS[level].pairs * 2);
      const counts = new Map<number, number>();
      state.cards.forEach((c) => counts.set(c.symbol, (counts.get(c.symbol) ?? 0) + 1));
      expect(counts.size).toBe(BOARDS[level].pairs);
      expect([...counts.values()].every((n) => n === 2)).toBeTrue();
    }
  });

  it('embaralha de forma reproduzível com a mesma semente e diferente com outra', () => {
    const symbols = (seed: number) => deal(8, seededRng(seed)).cards.map((c) => c.symbol).join(',');
    expect(symbols(10)).toBe(symbols(10));
    expect(symbols(10)).not.toBe(symbols(11));
  });

  it('associa um par igual e conta a tentativa', () => {
    const start = deal(6, seededRng(2));
    const [a, b] = pairOf(start, start.cards[0].symbol);
    const first = flip(start, a);
    expect(first.result).toBe('first');
    const second = flip(first.state, b);
    expect(second.result).toBe('match');
    expect(second.state.pairs).toBe(1);
    expect(second.state.attempts).toBe(1);
    expect(second.state.cards[a].matched && second.state.cards[b].matched).toBeTrue();
  });

  it('trava o tabuleiro com um par diferente até desvirar', () => {
    const start = deal(6, seededRng(3));
    const a = 0;
    const b = start.cards.findIndex((c) => c.symbol !== start.cards[0].symbol);
    let state = flip(flip(start, a).state, b).state;
    expect(isLocked(state)).toBeTrue();
    // Terceira carta é ignorada durante a exibição do par incorreto
    const third = state.cards.findIndex((c, i) => i !== a && i !== b);
    expect(flip(state, third).result).toBe('ignored');
    state = hideMismatch(state);
    expect(isLocked(state)).toBeFalse();
    expect(state.cards[a].faceUp || state.cards[b].faceUp).toBeFalse();
    expect(state.attempts).toBe(1);
  });

  it('ignora carta já aberta ou encontrada', () => {
    const start = deal(6, seededRng(4));
    const opened = flip(start, 0).state;
    expect(flip(opened, 0).result).toBe('ignored');
  });

  it('detecta a conclusão', () => {
    let state = deal(6, seededRng(5));
    for (let symbol = 0; symbol < 12; symbol++) {
      const cards = state.cards.filter((c) => c.symbol === symbol);
      if (!cards.length) continue;
      state = flip(flip(state, cards[0].id).state, cards[1].id).state;
    }
    expect(isComplete(state)).toBeTrue();
    expect(state.attempts).toBe(6);
  });

  it('pontua melhor com menos erros e menos tempo', () => {
    expect(score(6, 6, 10_000)).toBeGreaterThan(score(6, 12, 10_000));
    expect(score(6, 6, 10_000)).toBeGreaterThan(score(6, 6, 60_000));
    expect(score(12, 12, 10_000)).toBeGreaterThan(score(6, 6, 10_000));
    expect(score(6, 100, 999_000)).toBe(60);
  });

  it('todos os trechos de "Por trás do código" existem no fonte', () => {
    for (const ref of MEMORY_CONTENT.behind.snippets) expect(SNIPPETS[ref.id]).withContext(ref.id).toBeDefined();
  });
});
