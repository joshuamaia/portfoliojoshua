import { BLACK, WHITE } from './chess.board';
import { COMPARE_VARIANTS, CompareRow, analyzeMove, classify, compareOptions, runComparison } from './chess.analysis';
import { ChessClock, formatClock } from './chess.clock';
import { EngineClient } from './chess.engine-client';
import { handleRequest } from './chess.engine';
import { EVAL_WEIGHTS, FULL_EVAL, MATERIAL_ONLY, evaluateDetailed, isPassed } from './chess.eval';
import { START_FEN, positionFromFen, toFen } from './chess.fen';
import { LEVELS, LEVEL_IDS, clockBudget } from './chess.levels';
import { EngineResponse } from './chess.messages';
import { FULL_ORDERING, MATE_BOUND, NO_ORDERING, Searcher } from './chess.search';
import { Bound, TT_ENTRY_BYTES, TranspositionTable } from './chess.tt';

const MATE_IN_1 = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1';
const MATE_IN_2 = 'r2qkb1r/pp2nppp/3p4/2pNN1B1/2BnP3/3P4/PPP2PPP/R2bK2R w KQkq - 1 1';
const HANGING_QUEEN = 'rnb1kbnr/pppp1ppp/8/4p1q1/4P3/3P4/PPP2PPP/RNBQKBNR w KQkq - 0 1';
const MIDDLEGAME = 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4';

describe('Xadrez — avaliação', () => {
  it('posição inicial vale 0 e espelhar as cores inverte o sinal', () => {
    expect(evaluateDetailed(positionFromFen(START_FEN)).total).toBe(0);
    const white = evaluateDetailed(positionFromFen('4k3/8/8/8/3P4/2N5/8/4K3 w - - 0 1'));
    const black = evaluateDetailed(positionFromFen('4k3/8/2n5/3p4/8/8/8/4K3 b - - 0 1'));
    expect(white.total).toBe(-black.total);
    expect(white.total).toBeGreaterThan(0);
  });

  it('fase interpolada: 24 com todas as peças, 0 só com reis e peões', () => {
    expect(evaluateDetailed(positionFromFen(START_FEN)).phase).toBe(24);
    expect(evaluateDetailed(positionFromFen('4k3/pppp4/8/8/8/8/PPPP4/4K3 w - - 0 1')).phase).toBe(0);
  });

  it('termos: par de bispos, peão passado, dobrado/isolado e torre em coluna aberta', () => {
    const pair = evaluateDetailed(positionFromFen('4k3/8/8/8/8/8/8/2B1KB2 w - - 0 1'));
    expect(pair.bishopPair).toBe(EVAL_WEIGHTS.bishopPair);
    const passed = positionFromFen('4k3/8/8/3P4/8/8/8/4K3 w - - 0 1');
    expect(isPassed(passed, 0x43, WHITE)).toBeTrue();
    expect(isPassed(positionFromFen('4k3/4p3/8/3P4/8/8/8/4K3 w - - 0 1'), 0x43, WHITE)).toBeFalse();
    const doubled = evaluateDetailed(positionFromFen('4k3/8/8/8/3P4/3P4/8/4K3 w - - 0 1'));
    expect(doubled.pawns).toBeLessThan(evaluateDetailed(positionFromFen('4k3/8/8/8/3P4/4P3/8/4K3 w - - 0 1')).pawns);
    const open = evaluateDetailed(positionFromFen('4k3/pppp4/8/8/8/8/1PPP4/R3K3 w - - 0 1'));
    expect(open.rooks).toBe(EVAL_WEIGHTS.rookSemiOpenFile);
  });

  it('só material quando os demais termos estão desligados', () => {
    const e = evaluateDetailed(positionFromFen(MIDDLEGAME), MATERIAL_ONLY);
    expect(e.total).toBe(e.material);
    expect(e.pst + e.mobility + e.kingSafety).toBe(0);
  });
});

describe('Xadrez — tabela de transposição', () => {
  it('memória limitada: entradas em potência de 2 dentro do orçamento', () => {
    const tt = new TranspositionTable(1);
    expect(Math.log2(tt.size) % 1).toBe(0);
    expect(tt.stats().bytes).toBeLessThanOrEqual(1024 * 1024);
    expect(tt.stats().bytes).toBe(tt.size * TT_ENTRY_BYTES);
  });

  it('sonda, colisão e política de substituição por profundidade e idade', () => {
    const tt = new TranspositionTable(1);
    tt.store(1, 5, 4, 100, Bound.Exact, 42);
    expect(tt.probe(1, 5)).toEqual({ move: 42, score: 100, depth: 4, bound: Bound.Exact });
    // Mesma posição de índice, chave diferente: colisão
    expect(tt.probe(2, 5)).toBeNull();
    expect(tt.stats().collisions).toBe(1);
    // Mesma busca: profundidade menor não substitui
    tt.store(2, 5, 2, 50, Bound.Lower, 7);
    expect(tt.probe(1, 5)?.depth).toBe(4);
    expect(tt.stats().rejected).toBe(1);
    // Nova busca: a entrada antiga passa a ser substituível
    tt.newSearch();
    tt.store(2, 5, 1, 50, Bound.Lower, 7);
    expect(tt.probe(2, 5)?.move).toBe(7);
    expect(tt.stats().replacements).toBe(1);
  });
});

describe('Xadrez — busca e níveis', () => {
  it('os seis níveis devolvem lances legais e diferem na configuração', () => {
    const configs = new Set(LEVEL_IDS.map((id) => JSON.stringify(LEVELS[id])));
    expect(configs.size).toBe(6);
    for (const id of LEVEL_IDS) {
      const pos = positionFromFen(MIDDLEGAME);
      const result = new Searcher().search(pos, { ...LEVELS[id], timeMs: Math.min(LEVELS[id].timeMs || 1, 400), seed: 3 });
      expect(pos.generateLegal()).withContext(id).toContain(result.move);
      // A busca trabalha em uma cópia: a posição original não muda
      expect(toFen(pos)).toBe(MIDDLEGAME);
    }
  });

  it('mate em 1 é encontrado do nível Fácil em diante', () => {
    for (const id of ['easy', 'intermediate', 'advanced', 'expert', 'master'] as const) {
      const r = new Searcher().search(positionFromFen(MATE_IN_1), { ...LEVELS[id], timeMs: 2000, randomness: 0, seed: 1 });
      expect(r.san).withContext(id).toBe('Rd8#');
    }
  });

  it('mate em 2 com alfa-beta de 4 meios-lances (Especialista e Mestre)', () => {
    for (const id of ['expert', 'master'] as const) {
      const r = new Searcher().search(positionFromFen(MATE_IN_2), { ...LEVELS[id], timeMs: 5000, seed: 1 });
      expect(r.san).withContext(id).toBe('Nf6+');
      expect(r.mateIn).withContext(id).toBe(2);
      expect(r.score).toBeGreaterThan(MATE_BOUND);
    }
  });

  it('captura a dama solta (todos os níveis com busca)', () => {
    for (const id of ['easy', 'intermediate', 'advanced', 'expert'] as const) {
      const r = new Searcher().search(positionFromFen(HANGING_QUEEN), { ...LEVELS[id], timeMs: 2000, randomness: 0, seed: 1 });
      expect(r.san).withContext(id).toBe('Bxg5');
    }
  });

  it('alfa-beta devolve o mesmo valor do minimax com menos nós; ordenação reduz ainda mais', () => {
    for (const fen of [START_FEN, MIDDLEGAME, HANGING_QUEEN]) {
      const base = { maxDepth: 3, timeMs: 30_000, features: FULL_EVAL, quiescence: false };
      const mm = new Searcher().search(positionFromFen(fen), { ...base, algorithm: 'minimax' });
      const ab = new Searcher().search(positionFromFen(fen), { ...base, algorithm: 'alphabeta', ordering: NO_ORDERING });
      const ordered = new Searcher().search(positionFromFen(fen), { ...base, algorithm: 'alphabeta', ordering: FULL_ORDERING });
      expect(ab.score).withContext(fen).toBe(mm.score);
      expect(ordered.score).withContext(fen).toBe(mm.score);
      expect(ab.stats.nodes).toBeLessThan(mm.stats.nodes);
      expect(ordered.stats.nodes).toBeLessThanOrEqual(ab.stats.nodes);
      expect(mm.stats.cutoffs).toBe(0);
      expect(ab.stats.cutoffs).toBeGreaterThan(0);
    }
  });

  it('aprofundamento iterativo: profundidades crescentes, TT com acertos e PV legal', () => {
    const iterations: number[] = [];
    const r = new Searcher().search(positionFromFen(MIDDLEGAME), { ...LEVELS.master, maxDepth: 4, timeMs: 10_000 }, [], (info) => iterations.push(info.depth));
    expect(iterations).toEqual([1, 2, 3, 4]);
    expect(r.depth).toBe(4);
    expect(r.aborted).toBeFalse();
    expect(r.tt!.hits).toBeGreaterThan(0);
    // A PV é uma sequência de lances legais
    const pos = positionFromFen(MIDDLEGAME);
    for (const uci of r.pv) {
      const m = pos.fromUci(uci);
      expect(m).withContext(uci).not.toBe(0);
      pos.make(m);
    }
  });

  it('orçamento de tempo: o Mestre respeita o limite e devolve a última profundidade concluída', () => {
    const t = performance.now();
    const r = new Searcher().search(positionFromFen(MIDDLEGAME), { ...LEVELS.master, timeMs: 300 });
    expect(performance.now() - t).toBeLessThan(900);
    expect(r.depth).toBe(r.iterations[r.iterations.length - 1].depth);
    expect(r.depth).toBeGreaterThanOrEqual(2);
  });

  it('sem tempo para concluir nenhuma profundidade, ainda devolve um lance legal (reserva)', () => {
    const pos = positionFromFen(MIDDLEGAME);
    const r = new Searcher().search(pos, { ...LEVELS.expert, maxDepth: 8, timeMs: 0 });
    expect(r.aborted).toBeTrue();
    expect(r.depth).toBe(0);
    expect(pos.generateLegal()).toContain(r.move);
  });

  it('regra dos 50 lances dentro da busca, mas o mate prevalece', () => {
    const noMate = new Searcher().search(positionFromFen('k7/8/8/8/8/8/8/K5Q1 w - - 99 80'), { ...LEVELS.expert, maxDepth: 2 });
    expect(noMate.score).toBe(0);
    const mate = new Searcher().search(positionFromFen('7k/8/5K2/8/8/8/8/6Q1 w - - 99 80'), { ...LEVELS.expert, maxDepth: 2 });
    expect(mate.san).toBe('Qg7#');
  });

  it('repetição na busca: lance que repete uma posição anterior da partida vale 0', () => {
    const root = positionFromFen('4k3/8/8/8/8/8/8/R3K3 w - - 10 40');
    const repeated = root.clone();
    repeated.make(repeated.fromUci('a1a2'));
    const history: [number, number][] = [
      [repeated.hashHi, repeated.hashLo],
      [root.hashHi, root.hashLo],
    ];
    const r = new Searcher().search(root, { ...LEVELS.expert, maxDepth: 2, treeDepth: 1 }, history);
    const scores = new Map(r.tree!.children.map((c) => [c.uci, c.score]));
    expect(scores.get('a1a2')).toBe(0);
    expect(scores.get('a1a3')!).toBeGreaterThan(300);
    expect(r.uci).not.toBe('a1a2');
  });

  it('árvore de decisão real: amostrada, com PV marcada e cortes registrados', () => {
    const r = new Searcher().search(positionFromFen(MIDDLEGAME), { ...LEVELS.advanced, treeDepth: 2, treeLimit: 400 });
    const tree = r.tree!;
    expect(tree.children.length).toBe(positionFromFen(MIDDLEGAME).generateLegal().length);
    expect(tree.children.filter((c) => c.inPv).map((c) => c.uci)).toEqual([r.uci]);
    let count = 0;
    let cutoffs = 0;
    const walk = (n: typeof tree) => n.children.forEach((c) => (count++, c.cutoff && cutoffs++, walk(c)));
    walk(tree);
    expect(count).toBeLessThanOrEqual(400);
    expect(cutoffs).toBeGreaterThan(0);
    expect(tree.children.every((c) => c.san.length > 0)).toBeTrue();
  });

  it('orçamento com relógio: fração do tempo restante mais o incremento', () => {
    expect(clockBudget(3000, null, 0)).toBe(3000);
    expect(clockBudget(3000, 25_000, 0)).toBe(1000);
    expect(clockBudget(3000, 600_000, 2000)).toBe(3000);
    expect(clockBudget(3000, 500, 0)).toBe(50);
  });
});

describe('Xadrez — comparador e análise', () => {
  it('profundidade fixa: mesmo valor em todas as variantes; nós decrescem com as técnicas', () => {
    const rows = COMPARE_VARIANTS.map((v) => runComparison(MIDDLEGAME, v, 'depth', 3, 0));
    const by = (v: string) => rows.find((r) => r.variant === v)!;
    expect(new Set(rows.map((r) => r.score)).size).toBe(1);
    expect(rows.every((r) => r.depth === 3)).toBeTrue();
    expect(by('alphabeta').nodes).toBeLessThan(by('minimax').nodes);
    expect(by('ordering').nodes).toBeLessThan(by('alphabeta').nodes);
    expect(by('tt').ttHitRate).not.toBeNull();
    expect(by('minimax').ttHitRate).toBeNull();
  });

  it('modo por tempo é distinto: todas aprofundam iterativamente com o mesmo orçamento', () => {
    expect(compareOptions('alphabeta', 'time', 3, 200)).toEqual(jasmine.objectContaining({ iterative: true, timeMs: 200, maxDepth: 64 }));
    expect(compareOptions('alphabeta', 'depth', 3, 200)).toEqual(jasmine.objectContaining({ iterative: false, maxDepth: 3 }));
    const row: CompareRow = runComparison(MIDDLEGAME, 'ordering', 'time', 3, 150);
    expect(row.depth).toBeGreaterThanOrEqual(2);
    // O minimax também aprofunda iterativamente: com orçamento curto, conclui ao menos 1 meio-lance
    for (const v of COMPARE_VARIANTS) expect(compareOptions(v, 'time', 3, 200)).withContext(v).toEqual(jasmine.objectContaining({ iterative: true, maxDepth: 64 }));
    const minimax = runComparison(MIDDLEGAME, 'minimax', 'time', 3, 150);
    expect(minimax.depth).toBeGreaterThanOrEqual(1);
    expect(minimax.aborted).toBeTrue();
  });

  it('minimax com aprofundamento iterativo chega ao mesmo resultado da busca direta', () => {
    const direct = new Searcher().search(positionFromFen(MIDDLEGAME), { algorithm: 'minimax', maxDepth: 3, timeMs: 20_000, quiescence: false, useTT: false, seed: 1 });
    const iterative = new Searcher().search(positionFromFen(MIDDLEGAME), { algorithm: 'minimax', maxDepth: 3, timeMs: 20_000, quiescence: false, useTT: false, iterative: true, seed: 1 });
    expect(iterative.depth).toBe(3);
    expect(iterative.iterations.length).toBe(3);
    expect(iterative.score).toBe(direct.score);
    expect(iterative.uci).toBe(direct.uci);
  });

  it('análise de lance: melhor lance e erro grave classificados pelo motor local', () => {
    const searcher = new Searcher();
    const best = analyzeMove(searcher, HANGING_QUEEN, 'c1g5', []);
    expect(best?.classification).toBe('best');
    const blunder = analyzeMove(searcher, HANGING_QUEEN, 'd1h5', []);
    expect(blunder?.classification).toBe('blunder');
    expect(blunder!.loss).toBeGreaterThan(250);
    expect(blunder!.bestSan).toBe('Bxg5');
    expect(classify(5, false)).toBe('best');
    expect(classify(60, false)).toBe('inaccuracy');
    expect(classify(200, false)).toBe('mistake');
  });
});

describe('Xadrez — relógio e cliente do motor', () => {
  it('relógio monotônico: desconta, soma incremento, detecta queda e restaura', () => {
    let now = 0;
    const clock = new ChessClock({ minutes: 1, increment: 2 }, () => now);
    clock.start(WHITE);
    now = 10_000;
    expect(clock.timeLeft(WHITE)).toBe(50_000);
    clock.press();
    expect(clock.timeLeft(WHITE)).toBe(52_000);
    expect(clock.side).toBe(BLACK);
    now = 30_000;
    expect(clock.timeLeft(BLACK)).toBe(40_000);
    clock.pause();
    now = 90_000;
    expect(clock.timeLeft(BLACK)).toBe(40_000);
    clock.start(BLACK);
    now = 130_001;
    expect(clock.flagged()).toBe(BLACK);
    const snap = clock.snapshot();
    const copy = new ChessClock({ minutes: 1, increment: 2 }, () => now);
    copy.restore(snap);
    expect(copy.timeLeft(WHITE)).toBe(52_000);
    expect(new ChessClock({ minutes: 0, increment: 0 }).flagged()).toBeNull();
    expect(formatClock(65_000)).toBe('1:05');
    expect(formatClock(9_450)).toBe('9.5');
  });

  it('requisições fatiadas respeitam o cancelamento entre fatias', () => {
    const responses: EngineResponse[] = [];
    const queue: (() => void)[] = [];
    let cancelled = false;
    handleRequest(new Searcher(), { type: 'compare', id: 9, fen: MIDDLEGAME, mode: 'depth', depth: 2, timeMs: 0, variants: ['alphabeta', 'ordering', 'tt'] }, (r) => responses.push(r), (fn) => queue.push(fn), () => cancelled);
    expect(responses.length).toBe(1);
    queue.shift()!();
    expect(responses.length).toBe(2);
    cancelled = true;
    queue.shift()!();
    expect(responses.length).toBe(2);
    expect(responses.every((r) => r.id === 9 && r.type === 'compare-row')).toBeTrue();
  });

  it('cliente sem worker: ids por requisição e resposta cancelada é descartada', (done) => {
    const client = new EngineClient(false);
    const stale: EngineResponse[] = [];
    client.request({ type: 'search', fen: MIDDLEGAME, history: [], options: { ...LEVELS.advanced }, ttMb: 1 }, (r) => stale.push(r));
    client.cancel();
    const id = client.request({ type: 'search', fen: START_FEN, history: [], options: { ...LEVELS.intermediate }, ttMb: 1 }, (r) => {
      expect(r.id).toBe(id);
      if (r.type !== 'result') return;
      setTimeout(() => {
        expect(stale).toEqual([]);
        client.destroy();
        done();
      }, 20);
    });
    expect(id).toBe(2);
  });

  it('Web Worker real: busca fora da thread principal e cancelamento com terminate()', (done) => {
    const client = new EngineClient();
    expect(client.usesWorker).toBeTrue();
    client.request({ type: 'search', fen: MIDDLEGAME, history: [], options: { ...LEVELS.master, timeMs: 5000 }, ttMb: 1 }, () => fail('resposta de busca cancelada'));
    client.cancel();
    expect(client.terminations).toBe(1);
    const progress: number[] = [];
    client.request({ type: 'search', fen: MATE_IN_1, history: [], options: { ...LEVELS.master, timeMs: 500 }, ttMb: 1 }, (r) => {
      if (r.type === 'progress') progress.push(r.info.depth);
      if (r.type === 'result') {
        expect(r.result.san).toBe('Rd8#');
        expect(progress.length).toBeGreaterThan(0);
        client.destroy();
        done();
      }
    });
  });
});
