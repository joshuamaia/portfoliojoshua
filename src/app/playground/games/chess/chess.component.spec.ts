import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { STORAGE_PREFIX } from '../../core/game-storage.service';
import { RecordsService } from '../../core/records.service';
import { ChessComponent } from './chess.component';
import { CHESS_CONTENT } from './chess.content';
import { EMPTY_STATS, isChessStats, isCurrentGame, isDevSettings, isSavedGames } from './chess.persistence';
import { SNIPPETS } from './chess.snippets';

/** Casa no formato do tabuleiro (0 = a1 … 63 = h8) */
const sq = (name: string): number => (Number(name[1]) - 1) * 8 + (name.charCodeAt(0) - 97);

describe('Xadrez — componente', () => {
  const clear = () => Object.keys(localStorage).filter((k) => k.startsWith(STORAGE_PREFIX)).forEach((k) => localStorage.removeItem(k));

  beforeEach(() => {
    clear();
    TestBed.configureTestingModule({ imports: [ChessComponent], providers: [provideRouter([])] });
  });
  afterEach(clear);

  const create = (mode: 'hvh' | 'analysis' | null = 'hvh') => {
    const fixture = TestBed.createComponent(ChessComponent);
    fixture.detectChanges();
    if (mode) fixture.componentInstance.setMode(mode);
    fixture.detectChanges();
    return fixture;
  };

  const play = (c: ChessComponent, ...moves: string[]) => {
    for (const m of moves) c.onBoardMove({ from: sq(m.slice(0, 2)), to: sq(m.slice(2, 4)), promo: m.length > 4 ? ' pnbrqk'.indexOf(m[4]) : 0 });
  };

  it('todos os trechos de "Por trás do código" existem no código-fonte', () => {
    expect(CHESS_CONTENT.behind.snippets.length).toBeGreaterThan(20);
    for (const ref of CHESS_CONTENT.behind.snippets) expect(SNIPPETS[ref.id]).withContext(ref.id).toBeDefined();
  });

  it('renderiza 64 casas e só aceita lances legais', () => {
    const fixture = create();
    const c = fixture.componentInstance;
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('.cb-sq').length).toBe(64);
    play(c, 'e2e5'); // ilegal: ignorado
    expect(c.tree.count()).toBe(0);
    play(c, 'e2e4');
    fixture.detectChanges();
    expect(c.tree.count()).toBe(1);
    expect(c.sideToMove()).toBe(1);
    expect(el.querySelector('.ch-moves')?.textContent).toContain('e4');
    fixture.destroy();
  });

  it('xeque-mate encerra a partida, conta estatística, arquiva e apaga a partida em andamento', () => {
    const fixture = create();
    const c = fixture.componentInstance;
    const records = TestBed.inject(RecordsService);
    play(c, 'f2f3', 'e7e5', 'g2g4');
    expect(records.load('chess', 'current', isCurrentGame, null)).not.toBeNull();
    play(c, 'd8h4');
    expect(c.outcome()).toEqual({ result: '0-1', reason: 'checkmate' });
    const hvh = c.stats().hvh;
    expect(hvh.w + hvh.l + hvh.d).toBe(1);
    expect(c.savedGames().length).toBe(1);
    expect(c.savedGames()[0].pgn).toContain('Qh4#');
    expect(records.load('chess', 'current', isCurrentGame, null)).toBeNull();
    play(c, 'a2a3'); // partida encerrada: nada acontece
    expect(c.tree.count()).toBe(4);
    fixture.destroy();
  });

  it('promoção respeita a peça escolhida', () => {
    const fixture = create();
    const c = fixture.componentInstance;
    c.fenText.set('7k/P7/8/8/8/8/8/K7 w - - 0 1');
    c.requestLoadFen();
    expect(c.importError()).toBeNull();
    play(c, 'a7a8n');
    expect(c.boardPieces()[sq('a8')]).toBe(2); // cavalo branco
    fixture.destroy();
  });

  it('reivindicação com lance anunciado: tripla repetição empata, reivindicação incorreta joga o lance', () => {
    const fixture = create();
    const c = fixture.componentInstance;
    c.toggleClaimArmed();
    play(c, 'g1f3'); // não há repetição: o lance é jogado
    expect(c.outcome()).toBeNull();
    expect(c.notice()).toBeTruthy();
    expect(c.claimArmed()).toBeFalse();
    play(c, 'g8f6', 'f3g1', 'f6g8', 'g1f3', 'g8f6', 'f3g1');
    c.toggleClaimArmed();
    play(c, 'f6g8'); // a posição inicial apareceria pela 3.ª vez
    expect(c.outcome()).toEqual({ result: '1/2-1/2', reason: 'threefold' });
    fixture.destroy();
  });

  it('partida em andamento é restaurada ao reabrir', () => {
    const first = create();
    play(first.componentInstance, 'e2e4', 'c7c5');
    first.destroy();
    const fixture = TestBed.createComponent(ChessComponent);
    fixture.detectChanges();
    const c = fixture.componentInstance;
    expect(c.mode()).toBe('hvh');
    expect(c.restored()).toBeTrue();
    expect(c.tree.count()).toBe(2);
    expect(c.sideToMove()).toBe(0);
    fixture.destroy();
  });

  it('Análise: PGN inválido é rejeitado; substituir a partida pede confirmação', () => {
    const fixture = create('analysis');
    const c = fixture.componentInstance;
    c.pgnText.set('1. e4 e5 2. Ke3 *');
    c.requestImportPgn();
    expect(c.importError()).toBeTruthy();
    expect(c.tree.count()).toBe(0);
    c.pgnText.set('1. e4 e5 2. Nf3 (2. Bc4 Nf6) 2... Nc6 *');
    c.requestImportPgn();
    expect(c.importError()).toBeNull();
    expect(c.tree.count()).toBe(6);
    c.pgnText.set('1. d4 d5 *');
    c.requestImportPgn();
    expect(c.confirm()).toEqual({ kind: 'import-pgn', text: '1. d4 d5 *' });
    expect(c.tree.count()).toBe(6);
    c.confirmYes();
    expect(c.tree.count()).toBe(2);
    expect(c.exportPgnText()).toContain('1. d4 d5');
    fixture.destroy();
  });

  it('editor de posição valida o FEN montado antes de aplicar', () => {
    const fixture = create('analysis');
    const c = fixture.componentInstance;
    c.startSetup();
    expect(c.setupFen()).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    c.clearSetup();
    c.requestApplySetup();
    expect(c.setupError()).toBeTruthy(); // sem reis
    expect(c.setup()).not.toBeNull();
    const pieces = new Array<number>(64).fill(0);
    pieces[sq('e1')] = 6;
    pieces[sq('e8')] = 14;
    pieces[sq('d1')] = 5;
    c.updateSetup({ pieces, castling: '' });
    c.requestApplySetup();
    expect(c.setup()).toBeNull();
    expect(c.legalMoves().length).toBeGreaterThan(10);
    fixture.destroy();
  });

  it('Modo Desenvolvedor exibe os painéis e rejeita orçamentos inválidos', () => {
    const fixture = create();
    const c = fixture.componentInstance;
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.ch-dev')).toBeNull();
    c.toggleDev();
    fixture.detectChanges();
    expect(el.querySelector('.ch-dev')).not.toBeNull();
    const before = c.dev().budgets.master;
    c.setBudget('master', '10');
    c.setBudget('master', 'abc');
    expect(c.dev().budgets.master).toBe(before);
    c.setBudget('master', '4000');
    expect(c.dev().budgets.master).toBe(4000);
    expect(c.engineModified()).toBeTrue();
    c.resetDev();
    expect(c.engineModified()).toBeFalse();
    fixture.detectChanges();
    // Os <select> com opções geradas por @for exibem o valor em uso (não a primeira opção)
    const selected = Array.from(el.querySelectorAll<HTMLSelectElement>(".ch-dev select")).map((s) => s.value);
    expect(selected).toContain(String(c.compareDepth()));
    expect(selected).toContain(String(c.dev().ttMb));
    expect(c.compareDepth()).not.toBe(1);
    fixture.destroy();
  });

  it('computador × computador: médias por lado vêm das buscas registradas', () => {
    const fixture = create(null);
    const c = fixture.componentInstance;
    c.setMode('cvc');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.pg-panel .ch-table')).toBeNull();
    const entry = { label: '', scoreWhite: 0, ttHitRate: 0, aborted: false };
    c.searchLog.set([
      { ...entry, ply: 1, side: 0, ms: 10, nodes: 100, depth: 3 },
      { ...entry, ply: 2, side: 1, ms: 30, nodes: 50, depth: 2 },
      { ...entry, ply: 3, side: 0, ms: 20, nodes: 300, depth: 4 },
    ]);
    fixture.detectChanges();
    const [white, black] = c.sideStats();
    expect(white).toEqual(jasmine.objectContaining({ moves: 2, ms: 15, nodes: 200, depth: 3.5 }));
    expect(black).toEqual(jasmine.objectContaining({ moves: 1, ms: 30, nodes: 50, depth: 2 }));
    expect(el.querySelectorAll('.pg-panel .ch-table tbody tr').length).toBe(2);
    fixture.destroy();
  });

  it('validadores de persistência rejeitam dados malformados', () => {
    expect(isChessStats(EMPTY_STATS)).toBeTrue();
    expect(isChessStats({ hvh: { w: 1, l: 0, d: 0 } })).toBeFalse();
    expect(isDevSettings({ budgets: 'x' })).toBeFalse();
    expect(isSavedGames([{ id: 1 }])).toBeFalse();
    expect(isSavedGames([])).toBeTrue();
    expect(isCurrentGame({ mode: 'hvh', pgn: 3 })).toBeFalse();
  });
});
