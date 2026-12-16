import { seededRng } from '../../core/random';
import { BLACK, Position, WHITE, moveToUci, parseSquare, perft } from './chess.board';
import { START_FEN, parseFen, positionFromFen, toFen } from './chess.fen';
import { GameTree } from './chess.game';
import { parseSan, toSan } from './chess.notation';
import { exportPgn, parsePgn } from './chess.pgn';
import { automaticOutcome, canMate, claimWithMove, claimableDraw, isDeadPosition, timeoutOutcome } from './chess.rules';

const play = (pos: Position, ...sans: string[]) => {
  for (const san of sans) {
    const m = parseSan(pos, san);
    if (!m) throw new Error(`lance inválido no teste: ${san} em ${toFen(pos)}`);
    pos.make(m);
  }
  return pos;
};
const uci = (pos: Position) => pos.generateLegal().map(moveToUci).sort();

describe('Xadrez — perft (geração de lances legais)', () => {
  it('posição inicial: profundidades 1 a 4 (20 / 400 / 8.902 / 197.281)', () => {
    const pos = positionFromFen(START_FEN);
    expect([1, 2, 3, 4].map((d) => perft(pos, d))).toEqual([20, 400, 8902, 197281]);
    // make/unmake devolveu exatamente a posição inicial
    expect(toFen(pos)).toBe(START_FEN);
  });

  const reference: [name: string, fen: string, counts: number[]][] = [
    ['Kiwipete (roques, en passant, cravadas)', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', [48, 2039, 97862]],
    ['posição 3 (en passant e xeques descobertos)', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812, 43238]],
    ['posição 4 (promoções e xeques)', 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', [6, 264, 9467, 422333]],
    ['posição 5 (promoção com captura)', 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', [44, 1486, 62379]],
    ['posição 6 (meio-jogo simétrico)', 'r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10', [46, 2079, 89890]],
  ];
  for (const [name, fen, counts] of reference) {
    it(name, () => {
      const pos = positionFromFen(fen);
      expect(counts.map((_, i) => perft(pos, i + 1))).toEqual(counts);
      expect(toFen(pos)).toBe(fen);
    });
  }
});

describe('Xadrez — tabuleiro 0x88, make/unmake e Zobrist', () => {
  it('hash incremental igual ao recálculo completo e unmake restaura tudo (partidas aleatórias)', () => {
    const rng = seededRng(2024);
    for (let game = 0; game < 30; game++) {
      const pos = positionFromFen(START_FEN);
      const fens = [toFen(pos)];
      const hashes = [pos.hashHex()];
      for (let ply = 0; ply < 120; ply++) {
        const moves = pos.generateLegal();
        if (!moves.length) break;
        pos.make(moves[Math.floor(rng() * moves.length)]);
        const [hi, lo] = pos.computeHash();
        expect(pos.hashHi).toBe(hi);
        expect(pos.hashLo).toBe(lo);
        fens.push(toFen(pos));
        hashes.push(pos.hashHex());
      }
      while (pos.depth > 0) {
        pos.unmake();
        fens.pop();
        hashes.pop();
        expect(toFen(pos)).toBe(fens[fens.length - 1]);
        expect(pos.hashHex()).toBe(hashes[hashes.length - 1]);
      }
    }
  });

  it('a mesma posição por ordens de lances diferentes tem o mesmo hash', () => {
    const a = play(positionFromFen(START_FEN), 'Nf3', 'Nf6', 'Nc3', 'Nc6');
    const b = play(positionFromFen(START_FEN), 'Nc3', 'Nc6', 'Nf3', 'Nf6');
    expect(a.hashHex()).toBe(b.hashHex());
    expect(play(positionFromFen(START_FEN), 'e4').hashHex()).not.toBe(play(positionFromFen(START_FEN), 'e3').hashHex());
  });

  it('casas fora do tabuleiro são detectadas por (casa & 0x88)', () => {
    expect(parseSquare('a1')).toBe(0);
    expect(parseSquare('h8')).toBe(0x77);
    expect(0x78 & 0x88).not.toBe(0);
    expect(parseSquare('i9')).toBe(-1);
  });
});

describe('Xadrez — regras especiais', () => {
  it('roque: permitido, proibido em xeque, através de casa atacada e após mover a torre', () => {
    const free = positionFromFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    expect(uci(free)).toContain('e1g1');
    expect(uci(free)).toContain('e1c1');
    const inCheck = positionFromFen('r3k2r/8/8/8/4r3/8/8/R3K2R w KQkq - 0 1');
    expect(uci(inCheck)).not.toContain('e1g1');
    expect(uci(inCheck)).not.toContain('e1c1');
    const through = positionFromFen('r3k2r/8/8/8/8/8/5r2/R3K2R w KQkq - 0 1');
    expect(uci(through)).not.toContain('e1g1');
    expect(uci(through)).toContain('e1c1');
    // b1 atacada não impede o roque grande (o rei não passa por b1)
    const b1 = positionFromFen('r3k2r/8/8/8/8/8/1r6/R3K2R w KQkq - 0 1');
    expect(uci(b1)).toContain('e1c1');
    const moved = play(positionFromFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'), 'Rh2', 'Rh7', 'Rh1', 'Rh8');
    expect(toFen(moved).split(' ')[2]).toBe('Qq');
    // Capturar a torre adversária remove o direito dela
    const capture = play(positionFromFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'), 'Rxa8+');
    expect(toFen(capture).split(' ')[2]).toBe('Kk');
  });

  it('en passant: só imediatamente e nunca expondo o próprio rei', () => {
    const pos = play(positionFromFen(START_FEN), 'e4', 'a6', 'e5', 'd5');
    expect(uci(pos)).toContain('e5d6');
    pos.make(parseSan(pos, 'exd6'));
    expect(toFen(pos).startsWith('rnbqkbnr/1pp1pppp/p2P4/8/8/8/PPPP1PPP/RNBQKBNR')).toBeTrue();
    const late = play(positionFromFen(START_FEN), 'e4', 'a6', 'e5', 'd5', 'a3', 'h6');
    expect(uci(late)).not.toContain('e5d6');
    // Cravada horizontal: capturar en passant tiraria os dois peões da fileira e exporia o rei
    const pinned = positionFromFen('8/8/8/K2pP2r/8/8/8/7k w - d6 0 1');
    expect(uci(pinned)).not.toContain('e5d6');
    expect(pinned.hasLegalEp()).toBeFalse();
  });

  it('promoção: quatro escolhas, inclusive subpromoção, com SAN correta', () => {
    const pos = positionFromFen('8/P7/8/8/8/8/8/k6K w - - 0 1');
    const promos = uci(pos).filter((m) => m.startsWith('a7a8'));
    expect(promos).toEqual(['a7a8b', 'a7a8n', 'a7a8q', 'a7a8r']);
    expect(toSan(pos, pos.fromUci('a7a8n'))).toBe('a8=N');
    expect(toSan(pos, pos.fromUci('a7a8q'))).toBe('a8=Q+');
    expect(parseSan(pos, 'a8Q')).toBe(pos.fromUci('a7a8q'));
  });

  it('peça cravada só se move na linha da cravada', () => {
    const pos = positionFromFen('4k3/4r3/8/8/8/8/4B3/4K3 w - - 0 1');
    expect(uci(pos).filter((m) => m.startsWith('e2'))).toEqual([]);
    const rook = positionFromFen('4k3/4r3/8/8/8/8/4R3/4K3 w - - 0 1');
    expect(uci(rook).filter((m) => m.startsWith('e2'))).toEqual(['e2e3', 'e2e4', 'e2e5', 'e2e6', 'e2e7']);
  });

  it('xeque-mate e afogamento', () => {
    const mate = play(positionFromFen(START_FEN), 'f3', 'e5', 'g4', 'Qh4#');
    expect(automaticOutcome(mate, 1)).toEqual({ result: '0-1', reason: 'checkmate' });
    const stalemate = positionFromFen('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
    expect(automaticOutcome(stalemate, 1)).toEqual({ result: '1/2-1/2', reason: 'stalemate' });
  });
});

describe('Xadrez — empates', () => {
  it('posição morta só quando nenhum lado pode dar mate', () => {
    const dead = ['4k3/8/8/8/8/8/8/4K3 w - - 0 1', '4k3/8/8/8/8/8/8/2B1K3 w - - 0 1', '4k3/8/8/8/8/8/8/1N2K3 w - - 0 1', '4k3/8/5b2/8/8/8/8/2B1K3 w - - 0 1'];
    for (const fen of dead) expect(isDeadPosition(positionFromFen(fen))).withContext(fen).toBeTrue();
    const alive = [
      '4k3/8/8/8/8/8/8/1N1nK3 w - - 0 1', // cavalo x cavalo: mate de ajuda possível
      '4k3/8/8/5b2/8/8/8/2B1K3 w - - 0 1', // bispos de cores diferentes
      '4k3/4p3/8/8/8/8/8/2B1K3 w - - 0 1', // bispo x peão
      '4k3/8/8/8/8/8/8/1NN1K3 w - - 0 1', // dois cavalos
    ];
    for (const fen of alive) expect(isDeadPosition(positionFromFen(fen))).withContext(fen).toBeFalse();
    expect(automaticOutcome(positionFromFen(dead[3]), 1)?.reason).toBe('dead-position');
  });

  it('tempo esgotado: empate se o adversário não puder dar mate', () => {
    expect(timeoutOutcome(positionFromFen('4k3/8/8/8/8/8/8/1N2K3 w - - 0 1'), BLACK)).toEqual({ result: '1/2-1/2', reason: 'timeout-draw' });
    expect(timeoutOutcome(positionFromFen('4k3/4p3/8/8/8/8/8/1N2K3 w - - 0 1'), BLACK)).toEqual({ result: '1-0', reason: 'timeout' });
    expect(timeoutOutcome(positionFromFen('4k3/8/8/8/8/8/8/1N2K3 w - - 0 1'), WHITE)).toEqual({ result: '1/2-1/2', reason: 'timeout-draw' });
    expect(timeoutOutcome(positionFromFen('4kq2/8/8/8/8/8/8/4K3 w - - 0 1'), WHITE)).toEqual({ result: '0-1', reason: 'timeout' });
    expect(canMate(positionFromFen('4k3/8/8/8/8/8/8/1N1nK3 w - - 0 1'), WHITE)).toBeTrue();
  });

  it('tripla repetição é reivindicável; quíntupla encerra automaticamente', () => {
    const tree = new GameTree();
    const cycle = ['g1f3', 'g8f6', 'f3g1', 'f6g8'];
    const playUci = (m: string) => tree.play(tree.position().fromUci(m));
    for (const m of [...cycle, ...cycle]) playUci(m);
    expect(tree.repetitions()).toBe(3);
    const pos = tree.position();
    expect(claimableDraw(pos, tree.repetitions())).toBe('threefold');
    expect(automaticOutcome(pos, tree.repetitions())).toBeNull();
    for (const m of [...cycle, ...cycle]) playUci(m);
    expect(tree.repetitions()).toBe(5);
    expect(automaticOutcome(tree.position(), tree.repetitions())?.reason).toBe('fivefold');
  });

  it('reivindicação com lance anunciado (repetição e 50 lances)', () => {
    const tree = new GameTree();
    for (const m of ['g1f3', 'g8f6', 'f3g1', 'f6g8', 'g1f3', 'g8f6', 'f3g1']) tree.play(tree.position().fromUci(m));
    const pos = tree.position();
    expect(claimableDraw(pos, tree.repetitions())).toBeNull();
    expect(claimWithMove(pos, pos.fromUci('f6g8'), tree.keys())).toBe('threefold');
    expect(claimWithMove(pos, pos.fromUci('e7e5'), tree.keys())).toBeNull();
    const fifty = positionFromFen('4k3/8/8/8/8/8/8/R3K3 w - - 99 80');
    expect(claimableDraw(fifty, 1)).toBeNull();
    expect(claimWithMove(fifty, fifty.fromUci('a1a2'), [])).toBe('fifty-move');
  });

  it('regra dos 75 lances é automática, mas o mate no último lance prevalece', () => {
    expect(automaticOutcome(positionFromFen('4k3/8/8/8/8/8/8/R3K3 w - - 150 120'), 1)?.reason).toBe('seventy-five');
    expect(automaticOutcome(positionFromFen('4k3/8/8/8/8/8/8/R3K3 w - - 149 120'), 1)).toBeNull();
    // Mate dado no lance que completa os 75 lances
    expect(automaticOutcome(positionFromFen('R5k1/5ppp/8/8/8/8/8/6K1 b - - 150 120'), 1)?.reason).toBe('checkmate');
  });

  it('a chave de repetição ignora en passant sem captura legal', () => {
    const a = play(positionFromFen(START_FEN), 'e4');
    const b = positionFromFen('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1');
    expect(a.hashHex()).not.toBe(b.hashHex());
    expect(a.repetitionKey()).toBe(b.repetitionKey());
  });
});

describe('Xadrez — FEN, SAN e PGN', () => {
  it('FEN: ida e volta e rejeição de posições inválidas com motivo', () => {
    const fens = [START_FEN, 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', 'rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3'];
    for (const fen of fens) expect(toFen(positionFromFen(fen))).toBe(fen);
    const bad: [string, string][] = [
      ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP w KQkq - 0 1', 'ranks'],
      ['rnbqkbnr/pppppppp/7/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 'rank-length'],
      ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNX w KQkq - 0 1', 'piece-char'],
      ['rnbq1bnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQ - 0 1', 'kings'],
      ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNP w kq - 0 1', 'pawn-rank'],
      [START_FEN.replace(' w ', ' x '), 'side'],
      ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBN1 w KQkq - 0 1', 'castling'],
      [START_FEN.replace(' - ', ' e3 '), 'en-passant'],
      [START_FEN.replace(' 0 1', ' -1 1'), 'counters'],
      ['4k3/8/8/8/8/8/4R3/4K3 w - - 0 1', 'opponent-in-check'],
      ['rnbqkbnr', 'fields'],
    ];
    for (const [fen, error] of bad) {
      const result = parseFen(fen);
      expect(result.ok).withContext(fen).toBeFalse();
      if (!result.ok) expect(result.error).withContext(fen).toBe(error);
    }
  });

  it('SAN: desambiguação por coluna, fileira e casa completa', () => {
    const files = positionFromFen('4k3/8/8/8/8/8/8/R4RK1 w - - 0 1');
    expect(toSan(files, files.fromUci('a1d1'))).toBe('Rad1');
    const ranks = positionFromFen('4k3/R7/8/8/8/8/8/R3K3 w - - 0 1');
    expect(toSan(ranks, ranks.fromUci('a1a4'))).toBe('R1a4');
    const both = positionFromFen('7k/8/8/8/Q1Q5/8/Q7/4K3 w - - 0 1');
    expect(toSan(both, both.fromUci('a4b3'))).toBe('Qa4b3');
    expect(parseSan(both, 'Qa4b3')).toBe(both.fromUci('a4b3'));
    expect(parseSan(both, 'Qb3')).toBe(0);
    const castle = positionFromFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    expect(toSan(castle, castle.fromUci('e1g1'))).toBe('O-O');
    expect(parseSan(castle, '0-0-0')).toBe(castle.fromUci('e1c1'));
    expect(parseSan(positionFromFen(START_FEN), 'Ngf3')).toBe(positionFromFen(START_FEN).fromUci('g1f3'));
  });

  it('PGN: importa tags, comentários, NAGs e variantes e exporta de volta', () => {
    const text = `[Event "Teste"]
[White "A"]
[Black "B"]
[Result "1-0"]

1. e4 {abertura} e5 2. Nf3 (2. Bc4 Nf6 (2... Bc5) 3. d3) 2... Nc6 $1 3. Bb5!? a6 ; comentário de linha
4. Ba4 1-0`;
    const parsed = parsePgn(text);
    expect(parsed.ok).toBeTrue();
    if (!parsed.ok) return;
    const { tree, tags, result } = parsed.game;
    expect(tags.get('Event')).toBe('Teste');
    expect(result).toBe('1-0');
    expect(tree.mainline().map((n) => n.san)).toEqual(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4']);
    expect(tree.mainline()[0].comment).toBe('abertura');
    expect(tree.mainline()[3].nags).toEqual([1]);
    expect(tree.mainline()[4].nags).toEqual([5]);
    const e5 = tree.mainline()[1];
    expect(e5.children.map((c) => c.san)).toEqual(['Nf3', 'Bc4']);
    expect(e5.children[1].children.map((c) => c.san)).toEqual(['Nf6', 'Bc5']);
    const exported = exportPgn(tree, tags, result);
    const again = parsePgn(exported);
    expect(again.ok).toBeTrue();
    if (again.ok) {
      expect(again.game.tree.count()).toBe(tree.count());
      expect(exportPgn(again.game.tree, again.game.tags, again.game.result)).toBe(exported);
    }
  });

  it('PGN: rejeita lance ilegal, variante desbalanceada, token desconhecido e FEN inválida', () => {
    const cases: [string, string][] = [
      ['1. e4 e5 2. Ke3', 'illegal-move'],
      ['1. e4 (1. d4 e5', 'variation'],
      ['1. e4 e5 )', 'variation'],
      ['1. e4 <script>', 'token'],
      ['[FEN "nada"]\n\n1. e4', 'fen'],
      ['', 'empty'],
      ['x'.repeat(200_001), 'too-long'],
    ];
    for (const [text, error] of cases) {
      const result = parsePgn(text);
      expect(result.ok).withContext(text.slice(0, 30)).toBeFalse();
      if (!result.ok) expect(result.error).withContext(text.slice(0, 30)).toBe(error);
    }
  });

  it('PGN com posição inicial (SetUp/FEN) e lance das pretas primeiro', () => {
    const fen = '4k3/8/8/8/8/8/4P3/4K3 b - - 0 40';
    const parsed = parsePgn(`[SetUp "1"]\n[FEN "${fen}"]\n\n40... Kd7 41. e4 *`);
    expect(parsed.ok).toBeTrue();
    if (!parsed.ok) return;
    expect(parsed.game.tree.mainline().map((n) => n.san)).toEqual(['Kd7', 'e4']);
    expect(exportPgn(parsed.game.tree, parsed.game.tags, '*')).toContain('40... Kd7 41. e4 *');
  });
});

describe('Xadrez — árvore da partida', () => {
  it('variantes, promoção de variante, remoção e truncamento', () => {
    const tree = new GameTree();
    const e4 = tree.play(tree.position().fromUci('e2e4'));
    tree.play(tree.position().fromUci('e7e5'));
    tree.current = e4;
    const c5 = tree.play(tree.position().fromUci('c7c5'));
    expect(e4.children.map((c) => c.san)).toEqual(['e5', 'c5']);
    expect(tree.onMainline(c5)).toBeFalse();
    tree.promote(c5);
    expect(tree.onMainline(c5)).toBeTrue();
    // Jogar um lance já existente apenas navega
    tree.current = e4;
    expect(tree.play(tree.position().fromUci('c7c5'))).toBe(c5);
    tree.remove(c5);
    expect(tree.current).toBe(e4);
    expect(e4.children.map((c) => c.san)).toEqual(['e5']);
    tree.truncate(tree.root);
    expect(tree.count()).toBe(0);
  });
});
