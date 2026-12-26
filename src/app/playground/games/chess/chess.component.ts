import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { RecordsService } from '../../core/records.service';
import { GamePageComponent } from '../../shared/game-page.component';
import { GameStatsComponent, StatItem } from '../../shared/game-stats.component';
import { OptionPickerComponent, PickerOption } from '../../shared/option-picker.component';
import { localized, playgroundText } from '../../shared/playground-text';
import { ChartSeries, EvolutionChartComponent } from '../neural-flight/evolution-chart.component';
import { BoardArrow, BoardMove, BoardText, ChessBoardComponent } from './chess-board.component';
import { ChessEvalChartComponent, EvalPoint } from './chess-eval-chart.component';
import { ChessTreeComponent, TreeText } from './chess-tree.component';
import { COMPARE_VARIANTS, CompareMode, CompareRow, ANALYSIS_OPTIONS } from './chess.analysis';
import { BLACK, CASTLE_BK, CASTLE_BQ, CASTLE_WK, CASTLE_WQ, Color, Piece, Position, SQUARES, WHITE, moveFrom, moveTo, pieceType, squareName } from './chess.board';
import { ChessClock, TIME_PRESETS, TimeControl, formatClock, isValidTimeControl, timeControlLabel } from './chess.clock';
import { CHESS_CONTENT, CHESS_TEXT } from './chess.content';
import { EngineClient } from './chess.engine-client';
import { EvalBreakdown, evaluateDetailed } from './chess.eval';
import { formatEval, formatInt, formatMs, formatPct } from './chess.format';
import { START_FEN, parseFen, toFen } from './chess.fen';
import { GameTree, MoveNode, moveNumberLabel } from './chess.game';
import { attackedSquares, capturedPieces, controlMap, pins, threats, to64, to88 } from './chess.insight';
import { LEVELS, LEVEL_IDS, LevelId, clockBudget } from './chess.levels';
import { exportPgn, parsePgn } from './chess.pgn';
import {
  ChessStats,
  DevSettings,
  EMPTY_STATS,
  SavedGame,
  DEFAULT_DEV,
  GameMode,
  MODES,
  CurrentGame,
  isChessStats,
  isCurrentGame,
  isDevSettings,
  isSavedGames,
  recordResult,
  MAX_SAVED_GAMES,
} from './chess.persistence';
import { Outcome, automaticOutcome, claimWithMove, claimableDraw, timeoutOutcome, winnerResult } from './chess.rules';
import { FULL_ORDERING, IterationInfo, OrderingOptions, SearchOptions, SearchResult } from './chess.search';
import { SNIPPETS } from './chess.snippets';
import { PIECE_SHAPES } from './chess.pieces';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

const GAME = 'chess';

type ColorChoice = 'white' | 'black' | 'random';
type CvcSpeed = 'slow' | 'normal' | 'fast';
const CVC_DELAY: Record<CvcSpeed, number> = { slow: 1500, normal: 600, fast: 100 };
type Overlay = 'attacks' | 'heatmap' | 'pins' | 'threats' | 'pv';
const OVERLAYS: readonly Overlay[] = ['attacks', 'heatmap', 'pins', 'threats', 'pv'];

type Confirm =
  | { kind: 'new-game' }
  | { kind: 'import-pgn'; text: string }
  | { kind: 'load-fen'; fen: string }
  | { kind: 'apply-setup'; fen: string }
  | { kind: 'delete-variation'; nodeId: number }
  | { kind: 'clear-games' }
  | { kind: 'delete-game'; id: string }
  | { kind: 'reset-stats' }
  | { kind: 'agreement' }
  | { kind: 'resign' };

interface SearchLogEntry {
  ply: number;
  label: string;
  side: Color;
  scoreWhite: number;
  ms: number;
  nodes: number;
  depth: number;
  ttHitRate: number;
  aborted: boolean;
}

type HistoryToken = { kind: 'move'; key: number; node: MoveNode; number: string; depth: number } | { kind: 'open' | 'close'; key: number; depth: number };

interface Setup {
  pieces: number[];
  side: Color;
  castling: string;
  brush: number;
}

const PIECE_CODES = [1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14];

@Component({
  selector: 'app-chess',
  imports: [NumberValueDirective, GamePageComponent, GameStatsComponent, OptionPickerComponent, ChessBoardComponent, ChessTreeComponent, ChessEvalChartComponent, EvolutionChartComponent],
  templateUrl: './chess.component.html',
  styleUrl: './chess.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChessComponent implements OnInit {
  private readonly records = inject(RecordsService);
  readonly i18n = inject(I18nService);
  readonly t = localized(CHESS_TEXT);
  readonly pg = playgroundText();
  readonly content = CHESS_CONTENT;
  readonly snippets = SNIPPETS;

  readonly engine = new EngineClient();

  // ───────────── Preferências e configuração ─────────────
  readonly mode = signal<GameMode>(this.records.preference(GAME, 'mode', MODES, 'hvc'));
  readonly level = signal<LevelId>(this.records.preference(GAME, 'level', LEVEL_IDS, 'intermediate'));
  readonly cvcWhite = signal<LevelId>(this.records.preference(GAME, 'cvc-white', LEVEL_IDS, 'advanced'));
  readonly cvcBlack = signal<LevelId>(this.records.preference(GAME, 'cvc-black', LEVEL_IDS, 'intermediate'));
  readonly colorChoice = signal<ColorChoice>(this.records.preference(GAME, 'color', ['white', 'black', 'random'] as const, 'white'));
  readonly cvcSpeed = signal<CvcSpeed>(this.records.preference(GAME, 'speed', ['slow', 'normal', 'fast'] as const, 'normal'));
  readonly timeControl = signal<TimeControl>(this.records.load(GAME, 'tc', (v): v is TimeControl => typeof v === 'object' && v !== null && isValidTimeControl(v as TimeControl), { minutes: 0, increment: 0 }));
  readonly customMinutes = signal(String(this.timeControl().minutes || 10));
  readonly customIncrement = signal(String(this.timeControl().increment));
  readonly customError = signal(false);

  readonly devMode = signal(false);
  readonly dev = signal<DevSettings>(this.records.load(GAME, 'dev', isDevSettings, DEFAULT_DEV));
  readonly stats = signal<ChessStats>(this.records.load(GAME, 'stats', isChessStats, EMPTY_STATS));
  readonly savedGames = signal<SavedGame[]>(this.records.load(GAME, 'games', isSavedGames, []));

  // ───────────── Estado da partida ─────────────
  tree = new GameTree();
  readonly rev = signal(0);
  readonly humanColor = signal<Color>(WHITE);
  readonly flipped = signal(false);
  readonly outcome = signal<Outcome | null>(null);
  readonly thinking = signal(false);
  readonly progress = signal<IterationInfo | null>(null);
  readonly lastSearch = signal<{ result: SearchResult; fen: string; level: LevelId | 'analysis' } | null>(null);
  readonly searchLog = signal<SearchLogEntry[]>([]);
  readonly cvcRunning = signal(false);
  readonly claimArmed = signal(false);
  readonly notice = signal<string | null>(null);
  readonly confirm = signal<Confirm | null>(null);
  readonly restored = signal(false);
  readonly tags = signal(new Map<string, string>());
  /** Partida assistida: motor ajustado no Modo Desenvolvedor (não entra nas estatísticas por dificuldade) */
  readonly assisted = signal(false);

  clock = new ChessClock({ minutes: 0, increment: 0 });
  readonly clockTick = signal(0);
  private clockTimer: ReturnType<typeof setInterval> | undefined;
  private cvcTimer: ReturnType<typeof setTimeout> | undefined;

  // ───────────── Análise ─────────────
  readonly pgnText = signal('');
  readonly fenText = signal('');
  readonly importError = signal<string | null>(null);
  readonly analysisBusy = signal<{ index: number; total: number } | null>(null);
  readonly positionAnalysis = signal<{ fen: string; result: SearchResult } | null>(null);
  readonly setup = signal<Setup | null>(null);
  readonly setupError = signal<string | null>(null);
  readonly commentDraft = signal('');

  // ───────────── Modo Desenvolvedor ─────────────
  readonly overlays = signal<Record<Overlay, boolean>>({ attacks: false, heatmap: false, pins: false, threats: false, pv: true });
  readonly compareMode = signal<CompareMode>('depth');
  readonly compareDepth = signal(3);
  readonly compareTime = signal(250);
  readonly compareRows = signal<CompareRow[]>([]);
  readonly comparing = signal(false);

  readonly overlayKeys = OVERLAYS;
  readonly levelIds = LEVEL_IDS;
  readonly fmt = formatEval;
  readonly fmtInt = formatInt;
  readonly fmtMs = formatMs;
  readonly fmtPct = formatPct;
  readonly pieceCodes = PIECE_CODES;
  readonly shapeOf = (code: number) => PIECE_SHAPES[code & 7];

  private readonly destroyRef = inject(DestroyRef);

  // ───────────── Derivados ─────────────
  readonly node = computed(() => {
    this.rev();
    return this.tree.current;
  });

  readonly position = computed(() => this.tree.position(this.node()));
  readonly legalMoves = computed(() => this.position().generateLegal());
  readonly atEnd = computed(() => {
    this.rev();
    return this.node().children.length === 0;
  });

  readonly boardPieces = computed(() => {
    const setup = this.setup();
    if (setup) return setup.pieces;
    const pos = this.position();
    const list = new Array<number>(64).fill(0);
    for (const s of SQUARES) list[to64(s)] = pos.board[s];
    return list;
  });

  readonly sideToMove = computed(() => this.position().side);

  /** É a vez de um humano jogar no tabuleiro? */
  readonly humanTurn = computed(() => {
    const mode = this.mode();
    if (this.outcome() || this.confirm()) return false;
    if (mode === 'analysis') return !this.setup();
    if (mode === 'cvc') return false;
    if (!this.atEnd()) return false;
    if (mode === 'hvh') return true;
    return this.sideToMove() === this.humanColor() && !this.thinking();
  });

  readonly boardLegal = computed<BoardMove[]>(() => {
    if (this.setup()) return [];
    return this.legalMoves().map((m) => {
      const promo = (m >> 14) & 7;
      return { from: to64(moveFrom(m)), to: to64(moveTo(m)), promo };
    });
  });

  readonly lastMove = computed(() => {
    const n = this.node();
    return n.move ? { from: to64(moveFrom(n.move)), to: to64(moveTo(n.move)) } : null;
  });

  readonly checkSquare = computed(() => {
    const pos = this.position();
    return pos.inCheck() ? to64(pos.kings[pos.side]) : null;
  });

  readonly captured = computed(() => capturedPieces(this.position()));

  readonly evalBreakdown = computed<EvalBreakdown>(() => evaluateDetailed(this.position()));

  readonly inspection = computed(() => {
    const pos = this.position();
    const node = this.node();
    const castling = [pos.castling & CASTLE_WK ? 'K' : '', pos.castling & CASTLE_WQ ? 'Q' : '', pos.castling & CASTLE_BK ? 'k' : '', pos.castling & CASTLE_BQ ? 'q' : ''].join('') || '—';
    return {
      fen: toFen(pos),
      zobrist: pos.hashHex(),
      repetitionKey: pos.repetitionKey(),
      castling,
      ep: pos.ep >= 0 ? squareName(pos.ep) : '—',
      halfmove: pos.halfmove,
      fullmove: pos.fullmove,
      side: pos.side,
      legal: this.legalMoves().length,
      repetitions: this.tree.repetitions(node),
      inCheck: pos.inCheck(),
      claim: claimableDraw(pos, this.tree.repetitions(node)),
    };
  });

  readonly claimable = computed(() => {
    if (this.outcome() || this.mode() === 'analysis' || this.mode() === 'cvc' || !this.atEnd()) return null;
    return this.inspection().claim;
  });

  readonly arrows = computed<BoardArrow[]>(() => {
    const list: BoardArrow[] = [];
    const pos = this.position();
    const o = this.overlays();
    const showDev = this.devMode();
    if (showDev && o.pins) for (const p of pins(pos)) list.push({ from: p.from, to: p.to, kind: 'pin' });
    if (showDev && o.threats) for (const th of threats(pos)) list.push({ ...th, kind: 'threat' });
    const fen = toFen(pos);
    const last = this.lastSearch();
    if (showDev && o.pv && last && last.fen === fen) {
      const p = pos.clone();
      for (const uci of last.result.pv.slice(0, 3)) {
        const m = p.fromUci(uci);
        if (!m) break;
        list.push({ from: to64(moveFrom(m)), to: to64(moveTo(m)), kind: 'pv' });
        p.make(m);
      }
    }
    const analysis = this.positionAnalysis();
    if (this.mode() === 'analysis' && analysis && analysis.fen === fen) {
      const m = pos.fromUci(analysis.result.uci);
      if (m) list.push({ from: to64(moveFrom(m)), to: to64(moveTo(m)), kind: 'best' });
    }
    return list;
  });

  readonly heat = computed(() => (this.devMode() && this.overlays().heatmap ? controlMap(this.position()) : null));
  readonly attackedByOpponent = computed(() => {
    if (!this.devMode() || !this.overlays().attacks) return [];
    const pos = this.position();
    return attackedSquares(pos, (pos.side ^ 1) as Color);
  });

  readonly mainlineRows = computed(() => {
    this.rev();
    return this.buildRows(this.tree.root);
  });

  readonly clocks = computed(() => {
    this.clockTick();
    this.rev();
    if (!this.clock.enabled) return null;
    return {
      white: formatClock(this.clock.timeLeft(WHITE)),
      black: formatClock(this.clock.timeLeft(BLACK)),
      whiteLow: this.clock.timeLeft(WHITE) < 20_000,
      blackLow: this.clock.timeLeft(BLACK) < 20_000,
      active: this.clock.running ? this.clock.side : null,
    };
  });

  readonly status = computed(() => {
    const t = this.t();
    const outcome = this.outcome();
    if (outcome) return t.result(outcome.result, t.reasons[outcome.reason]);
    if (this.setup()) return t.setupStatus;
    const pos = this.position();
    const side = pos.side === WHITE ? t.white : t.black;
    if (this.thinking()) {
      const p = this.progress();
      return p ? t.thinkingDepth(side, p.depth) : t.thinking(side);
    }
    if (!this.atEnd() && this.mode() !== 'analysis') return t.viewingPast;
    if (this.restored()) return t.restoredStatus;
    return pos.inCheck() ? t.turnCheck(side) : t.turn(side);
  });

  readonly statItems = computed<StatItem[]>(() => {
    const t = this.t();
    const s = this.stats();
    const mode = this.mode();
    if (mode === 'hvc') {
      const r = s.hvc[this.level()];
      return [
        { label: t.wins, value: r.w },
        { label: t.draws, value: r.d },
        { label: t.losses, value: r.l },
      ];
    }
    const r = mode === 'cvc' ? s.cvc : s.hvh;
    return [
      { label: t.whiteWins, value: r.w },
      { label: t.draws, value: r.d },
      { label: t.blackWins, value: r.l },
    ];
  });

  readonly modeOptions = computed<PickerOption<GameMode>[]>(() => MODES.map((m) => ({ value: m, label: this.t().modes[m] })));
  readonly levelOptions = computed<PickerOption<LevelId>[]>(() => LEVEL_IDS.map((l) => ({ value: l, label: this.t().levels[l] })));
  readonly colorOptions = computed<PickerOption<ColorChoice>[]>(() => (['white', 'black', 'random'] as const).map((c) => ({ value: c, label: this.t().colors[c] })));
  readonly speedOptions = computed<PickerOption<CvcSpeed>[]>(() => (['slow', 'normal', 'fast'] as const).map((s) => ({ value: s, label: this.t().speeds[s] })));
  readonly tcKey = computed(() => {
    const tc = this.timeControl();
    const preset = TIME_PRESETS.find((p) => p.minutes === tc.minutes && p.increment === tc.increment);
    return preset ? timeControlLabel(preset) : 'custom';
  });
  readonly tcOptions = computed<PickerOption[]>(() => [
    ...TIME_PRESETS.map((p) => ({ value: timeControlLabel(p), label: p.minutes ? timeControlLabel(p) : this.t().noClock })),
    { value: 'custom', label: this.t().customClock },
  ]);

  readonly boardText = computed<BoardText>(() => {
    const t = this.t();
    return {
      board: t.boardLabel,
      promotion: t.promotion,
      promoNames: { 2: t.pieces[2], 3: t.pieces[3], 4: t.pieces[4], 5: t.pieces[5] },
      squareLabel: t.squareLabel,
      pieceName: (p: number) => `${t.pieces[p & 7]} ${p >= 8 ? t.blackAdj : t.whiteAdj}`,
      selected: t.selectedState,
      legalTarget: t.targetState,
      lastMove: t.lastMoveState,
      check: t.checkState,
      cancel: t.cancel,
    };
  });

  readonly treeText = computed<TreeText>(() => this.t().tree);

  readonly evalSeries = computed<EvalPoint[]>(() => {
    if (this.mode() === 'analysis') {
      return this.tree
        .mainline()
        .filter((n) => n.analysis)
        .map((n) => ({ label: moveNumberLabel(n, this.tree.startFen) + n.san, value: n.analysis!.eval }));
    }
    return this.searchLog().map((e) => ({ label: e.label, value: e.scoreWhite }));
  });

  readonly logLabels = computed(() => this.searchLog().map((e) => e.ply));
  /** Médias reais das buscas de cada lado na partida atual (computador × computador) */
  readonly sideStats = computed(() =>
    ([WHITE, BLACK] as const).map((side) => {
      const log = this.searchLog().filter((e) => e.side === side);
      const avg = (f: (e: SearchLogEntry) => number) => (log.length ? log.reduce((s, e) => s + f(e), 0) / log.length : 0);
      return { side, level: side === WHITE ? this.cvcWhite() : this.cvcBlack(), moves: log.length, ms: avg((e) => e.ms), nodes: avg((e) => e.nodes), depth: avg((e) => e.depth) };
    }),
  );
  readonly chartTime = computed<ChartSeries[]>(() => [{ label: this.t().charts.time, values: this.searchLog().map((e) => e.ms), slot: 1 }]);
  readonly chartNodes = computed<ChartSeries[]>(() => [{ label: this.t().charts.nodes, values: this.searchLog().map((e) => e.nodes), slot: 1 }]);
  readonly chartDepth = computed<ChartSeries[]>(() => [{ label: this.t().charts.depth, values: this.searchLog().map((e) => e.depth), slot: 1 }]);
  readonly chartTT = computed<ChartSeries[]>(() => [{ label: this.t().charts.ttHit, values: this.searchLog().map((e) => Math.round(e.ttHitRate * 1000) / 10), slot: 2 }]);

  readonly analyzedMoves = computed(() => {
    this.rev();
    return this.tree.mainline().filter((n) => n.analysis);
  });

  readonly engineModified = computed(() => {
    const d = this.dev();
    return LEVEL_IDS.some((id) => d.budgets[id] !== LEVELS[id].timeMs) || d.ttMb !== DEFAULT_DEV.ttMb || Object.values(d.ordering).some((v) => !v);
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.engine.destroy();
      clearInterval(this.clockTimer);
      clearTimeout(this.cvcTimer);
    });
  }

  ngOnInit(): void {
    if (!this.restore()) this.newGame(false);
    const onVisible = () => this.tickClock();
    document.addEventListener('visibilitychange', onVisible);
    this.destroyRef.onDestroy(() => document.removeEventListener('visibilitychange', onVisible));
  }

  // ───────────── Configuração ─────────────

  setMode(mode: GameMode): void {
    if (mode === this.mode()) return;
    this.mode.set(mode);
    this.records.savePreference(GAME, 'mode', mode);
    this.newGame(false);
  }

  setLevel(level: LevelId): void {
    this.level.set(level);
    this.records.savePreference(GAME, 'level', level);
    // Mudar a dificuldade cancela a busca em andamento e recomeça com o novo nível
    if (this.thinking()) {
      this.engine.cancel();
      this.thinking.set(false);
      this.maybeEngineMove();
    }
  }

  setCvcLevel(side: 'white' | 'black', level: LevelId): void {
    (side === 'white' ? this.cvcWhite : this.cvcBlack).set(level);
    this.records.savePreference(GAME, side === 'white' ? 'cvc-white' : 'cvc-black', level);
  }

  setColor(choice: ColorChoice): void {
    this.colorChoice.set(choice);
    this.records.savePreference(GAME, 'color', choice);
  }

  setSpeed(speed: CvcSpeed): void {
    this.cvcSpeed.set(speed);
    this.records.savePreference(GAME, 'speed', speed);
  }

  setTimeControl(key: string): void {
    if (key === 'custom') {
      this.applyCustomClock();
      return;
    }
    const preset = TIME_PRESETS.find((p) => timeControlLabel(p) === key);
    if (!preset) return;
    this.timeControl.set(preset);
    this.records.save(GAME, 'tc', preset);
  }

  applyCustomClock(): void {
    const tc = { minutes: Number(this.customMinutes()), increment: Number(this.customIncrement()) };
    if (!isValidTimeControl(tc) || tc.minutes < 1) {
      this.customError.set(true);
      return;
    }
    this.customError.set(false);
    this.timeControl.set(tc);
    this.records.save(GAME, 'tc', tc);
  }

  // ───────────── Ciclo da partida ─────────────

  requestNewGame(): void {
    if (this.tree.count() && !this.outcome() && this.mode() !== 'analysis') this.confirm.set({ kind: 'new-game' });
    else this.newGame(true);
  }

  newGame(save = true, startFen = START_FEN): void {
    this.stopAll();
    this.tree = new GameTree(startFen);
    this.tags.set(new Map());
    this.outcome.set(null);
    this.restored.set(false);
    this.claimArmed.set(false);
    this.notice.set(null);
    this.searchLog.set([]);
    this.lastSearch.set(null);
    this.positionAnalysis.set(null);
    this.compareRows.set([]);
    this.assisted.set(this.engineModified());
    const choice = this.colorChoice();
    const human: Color = choice === 'random' ? (Math.random() < 0.5 ? WHITE : BLACK) : choice === 'white' ? WHITE : BLACK;
    this.humanColor.set(human);
    this.flipped.set(this.mode() === 'hvc' && human === BLACK);
    this.clock = new ChessClock(this.mode() === 'analysis' ? { minutes: 0, increment: 0 } : this.timeControl());
    this.bump();
    if (save) this.saveCurrent();
    if (this.mode() === 'hvc') this.maybeEngineMove();
  }

  /** Para engine, temporizadores e relógio (reiniciar, importar, sair) */
  private stopAll(): void {
    this.engine.cancel();
    this.thinking.set(false);
    this.progress.set(null);
    this.cvcRunning.set(false);
    clearTimeout(this.cvcTimer);
    this.analysisBusy.set(null);
    this.comparing.set(false);
    this.clock.pause();
    clearInterval(this.clockTimer);
    this.clockTimer = undefined;
  }

  private bump(): void {
    this.rev.update((v) => v + 1);
    this.commentDraft.set(this.tree.current.comment);
  }

  onBoardMove(bm: BoardMove): void {
    if (this.setup()) return;
    const pos = this.position();
    const move = pos.findMove(to88(bm.from), to88(bm.to), bm.promo);
    if (!move || !this.humanTurn()) return;
    this.notice.set(null);
    if (this.claimArmed()) {
      this.claimArmed.set(false);
      const claim = claimWithMove(pos, move, this.tree.keys());
      if (claim) {
        this.finish({ result: '1/2-1/2', reason: claim });
        return;
      }
      // Reivindicação incorreta: pela regra, o lance anunciado é jogado
      this.notice.set(this.t().claimRejected);
    }
    this.playMove(move);
  }

  private playMove(move: number): void {
    const wasAtEnd = this.atEnd();
    this.tree.play(move);
    this.restored.set(false);
    if (this.mode() !== 'analysis' && wasAtEnd) {
      if (this.clock.enabled) {
        if (!this.clock.running) this.clock.start(this.tree.position(this.tree.current.parent!).side);
        this.clock.press();
        this.ensureClockTimer();
      }
    }
    this.bump();
    if (this.mode() !== 'analysis') {
      if (this.checkOutcome()) return;
      this.saveCurrent();
      this.maybeEngineMove();
    }
  }

  private checkOutcome(): boolean {
    const pos = this.position();
    const auto = automaticOutcome(pos, this.tree.repetitions(), this.legalMoves());
    if (auto) {
      this.finish(auto);
      return true;
    }
    return false;
  }

  private finish(outcome: Outcome): void {
    this.outcome.set(outcome);
    this.engine.cancel();
    this.thinking.set(false);
    this.cvcRunning.set(false);
    clearTimeout(this.cvcTimer);
    this.clock.pause();
    clearInterval(this.clockTimer);
    this.clockTimer = undefined;
    const mode = this.mode();
    if (mode === 'analysis') return;
    this.stats.set(recordResult(this.stats(), mode, this.level(), outcome.result, this.humanColor(), this.assisted()));
    this.records.save(GAME, 'stats', this.stats());
    const humanWon = mode === 'hvc' && outcome.result === winnerResult(this.humanColor());
    this.records.recordGame(GAME, humanWon);
    this.archive(outcome);
    this.records.remove(GAME, 'current');
  }

  private archive(outcome: Outcome): void {
    const t = this.t();
    const mode = this.mode();
    const white = mode === 'hvh' ? t.human : mode === 'cvc' ? t.levels[this.cvcWhite()] : this.humanColor() === WHITE ? t.human : t.levels[this.level()];
    const black = mode === 'hvh' ? t.human : mode === 'cvc' ? t.levels[this.cvcBlack()] : this.humanColor() === BLACK ? t.human : t.levels[this.level()];
    const date = new Date().toISOString().slice(0, 10);
    const tags = new Map([
      ['Event', 'Dev Playground'],
      ['Site', 'local'],
      ['Date', date.replace(/-/g, '.')],
      ['White', white],
      ['Black', black],
      ['Termination', outcome.reason],
    ]);
    const game: SavedGame = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      date,
      mode,
      white,
      black,
      result: outcome.result,
      reason: outcome.reason,
      moves: this.tree.mainline().length,
      pgn: exportPgn(this.tree, tags, outcome.result),
    };
    const list = [game, ...this.savedGames()].slice(0, MAX_SAVED_GAMES);
    this.savedGames.set(list);
    this.records.save(GAME, 'games', list);
  }

  // ───────────── Motor ─────────────

  private engineLevelFor(side: Color): LevelId | null {
    const mode = this.mode();
    if (mode === 'hvc') return side === this.humanColor() ? null : this.level();
    if (mode === 'cvc') return side === WHITE ? this.cvcWhite() : this.cvcBlack();
    return null;
  }

  private searchOptions(level: LevelId): Partial<SearchOptions> {
    const d = this.dev();
    const base = LEVELS[level];
    const remaining = this.clock.enabled ? this.clock.timeLeft(this.sideToMove()) : null;
    const budget = clockBudget(d.budgets[level], remaining, this.clock.control.increment * 1000);
    const ordering: OrderingOptions = { ...base.ordering };
    // Os interruptores do Modo Desenvolvedor só desligam técnicas que o nível já usa
    for (const key of Object.keys(ordering) as (keyof OrderingOptions)[]) ordering[key] = ordering[key] && d.ordering[key];
    return {
      ...base,
      timeMs: base.algorithm === 'random' ? 0 : budget,
      ordering,
      seed: (Math.random() * 2 ** 31) | 0,
      treeDepth: this.devMode() ? 3 : 0,
      treeLimit: 1500,
    };
  }

  private maybeEngineMove(): void {
    if (this.outcome() || !this.atEnd() || this.restored()) return;
    const level = this.engineLevelFor(this.sideToMove());
    if (!level) return;
    if (this.mode() === 'cvc' && !this.cvcRunning()) return;
    this.requestEngineMove(level);
  }

  private requestEngineMove(level: LevelId): void {
    const pos = this.position();
    const fen = toFen(pos);
    const nodeId = this.tree.current.id;
    const ttMb = this.dev().ttMb;
    if (this.clock.enabled && !this.clock.running) {
      this.clock.start(pos.side);
      this.ensureClockTimer();
    }
    this.thinking.set(true);
    this.progress.set(null);
    this.engine.request({ type: 'search', fen, history: this.tree.hashHistory(), options: this.searchOptions(level), ttMb }, (r) => {
      if (r.type === 'progress') {
        this.progress.set(r.info);
        return;
      }
      this.thinking.set(false);
      this.progress.set(null);
      if (r.type === 'error') {
        this.notice.set(this.t().engineError);
        return;
      }
      if (r.type !== 'result') return;
      // A partida mudou enquanto o motor pensava (não deveria acontecer: mudanças cancelam a busca)
      if (this.tree.current.id !== nodeId || this.outcome()) return;
      const result = r.result;
      this.lastSearch.set({ result, fen, level });
      const label = moveNumberLabel({ ply: this.tree.current.ply + 1 } as MoveNode, this.tree.startFen) + result.san;
      this.searchLog.update((log) => [
        ...log,
        {
          ply: this.tree.current.ply + 1,
          label,
          side: pos.side,
          scoreWhite: result.scoreWhite,
          ms: Math.round(result.ms),
          nodes: result.stats.nodes,
          depth: result.depth,
          ttHitRate: result.tt && result.tt.probes ? result.tt.hits / result.tt.probes : 0,
          aborted: result.aborted,
        },
      ]);
      const move = pos.fromUci(result.uci);
      if (!move) return;
      this.playMove(move);
      if (this.mode() === 'cvc') this.scheduleCvc();
    });
  }

  // ───────────── Computador × Computador ─────────────

  cvcStart(): void {
    if (this.outcome()) this.newGame(false);
    this.cvcRunning.set(true);
    this.restored.set(false);
    this.maybeEngineMove();
  }

  cvcPause(): void {
    this.cvcRunning.set(false);
    clearTimeout(this.cvcTimer);
    if (this.thinking()) {
      this.engine.cancel();
      this.thinking.set(false);
      this.progress.set(null);
    }
    this.clock.pause();
    this.bump();
  }

  cvcStep(): void {
    if (this.outcome() || this.thinking()) return;
    this.restored.set(false);
    const level = this.engineLevelFor(this.sideToMove());
    if (level) this.requestEngineMove(level);
  }

  private scheduleCvc(): void {
    clearTimeout(this.cvcTimer);
    if (!this.cvcRunning() || this.outcome()) {
      this.clock.pause();
      return;
    }
    this.cvcTimer = setTimeout(() => this.maybeEngineMove(), CVC_DELAY[this.cvcSpeed()]);
  }

  // ───────────── Relógio ─────────────

  private ensureClockTimer(): void {
    if (this.clockTimer || !this.clock.enabled) return;
    this.clockTimer = setInterval(() => this.tickClock(), 100);
  }

  /** Atualiza o mostrador e verifica a queda de bandeira (também ao voltar para a aba) */
  tickClock(): void {
    if (!this.clock.enabled || this.outcome()) return;
    this.clockTick.update((v) => v + 1);
    const flagged = this.clock.flagged();
    if (flagged !== null) this.finish(timeoutOutcome(this.tree.position(this.tree.current), flagged));
  }

  // ───────────── Ações durante a partida ─────────────

  undo(): void {
    if (this.mode() === 'analysis' || this.mode() === 'cvc' || this.outcome()) return;
    // Desfazer cancela a busca em andamento
    this.engine.cancel();
    this.thinking.set(false);
    this.progress.set(null);
    let target: MoveNode | null = this.tree.current;
    if (!target.parent) return;
    target = target.parent;
    // Contra o computador, volta até ser a vez do humano
    if (this.mode() === 'hvc') while (target.parent && this.tree.position(target).side !== this.humanColor()) target = target.parent;
    this.tree.truncate(target);
    this.restored.set(false);
    this.bump();
    this.saveCurrent();
    this.maybeEngineMove();
  }

  resign(): void {
    const mode = this.mode();
    if (this.outcome() || mode === 'analysis' || mode === 'cvc') return;
    const loser = mode === 'hvc' ? this.humanColor() : this.sideToMove();
    this.finish({ result: winnerResult((loser ^ 1) as Color), reason: 'resignation' });
  }

  claimDraw(): void {
    const claim = this.claimable();
    if (claim) this.finish({ result: '1/2-1/2', reason: claim });
  }

  toggleClaimArmed(): void {
    this.claimArmed.update((v) => !v);
  }

  flip(): void {
    this.flipped.update((v) => !v);
  }

  resume(): void {
    this.restored.set(false);
    if (this.mode() === 'cvc') this.cvcStart();
    else this.maybeEngineMove();
  }

  // ───────────── Navegação ─────────────

  goTo(node: MoveNode): void {
    this.tree.current = node;
    this.bump();
  }

  goFirst(): void {
    this.goTo(this.tree.root);
  }

  goPrev(): void {
    if (this.tree.current.parent) this.goTo(this.tree.current.parent);
  }

  goNext(): void {
    const next = this.tree.current.children[0];
    if (next) this.goTo(next);
  }

  goLast(): void {
    let n = this.tree.current;
    while (n.children[0]) n = n.children[0];
    this.goTo(n);
  }

  onHistoryKey(event: KeyboardEvent): void {
    const actions: Record<string, () => void> = { ArrowLeft: () => this.goPrev(), ArrowRight: () => this.goNext(), Home: () => this.goFirst(), End: () => this.goLast() };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  }

  /** Sequência plana de tokens: lances da linha principal com as variantes entre parênteses */
  private buildRows(root: MoveNode): HistoryToken[] {
    const tokens: HistoryToken[] = [];
    let key = 0;
    const walk = (parent: MoveNode, depth: number, forceNumber: boolean) => {
      const [main, ...variations] = parent.children;
      if (!main) return;
      tokens.push({ kind: 'move', key: key++, node: main, number: this.numberFor(main, forceNumber), depth });
      for (const v of variations) {
        tokens.push({ kind: 'open', key: key++, depth: depth + 1 });
        tokens.push({ kind: 'move', key: key++, node: v, number: this.numberFor(v, true), depth: depth + 1 });
        walk(v, depth + 1, false);
        tokens.push({ kind: 'close', key: key++, depth: depth + 1 });
      }
      walk(main, depth, variations.length > 0);
    };
    walk(root, 0, true);
    return tokens;
  }

  private numberFor(node: MoveNode, force: boolean): string {
    const label = moveNumberLabel(node, this.tree.startFen);
    return label.endsWith('...') && !force ? '' : label;
  }

  // ───────────── Análise ─────────────

  analyzePosition(): void {
    const pos = this.position();
    if (!this.legalMoves().length) return;
    const fen = toFen(pos);
    this.thinking.set(true);
    this.progress.set(null);
    this.engine.request(
      { type: 'search', fen, history: this.tree.hashHistory(), options: { ...ANALYSIS_OPTIONS, maxDepth: 4, timeMs: this.dev().budgets.master, exactRoot: true, treeDepth: this.devMode() ? 3 : 0, treeLimit: 1500 }, ttMb: this.dev().ttMb },
      (r) => {
        if (r.type === 'progress') return this.progress.set(r.info);
        this.thinking.set(false);
        this.progress.set(null);
        if (r.type === 'result') {
          this.positionAnalysis.set({ fen, result: r.result });
          this.lastSearch.set({ result: r.result, fen, level: 'analysis' });
        } else if (r.type === 'error') this.notice.set(this.t().engineError);
      },
    );
  }

  analyzeGame(): void {
    const line = this.tree.mainline();
    if (!line.length) return;
    const items = line.map((n) => ({ nodeId: n.id, fenBefore: n.parent!.fen, uci: n.uci, history: this.tree.hashHistory(n.parent!) }));
    this.analysisBusy.set({ index: 0, total: items.length });
    this.engine.request({ type: 'analyze', items, options: ANALYSIS_OPTIONS }, (r) => {
      if (r.type === 'analysis') {
        const node = this.tree.find(r.nodeId);
        if (node && r.analysis) node.analysis = r.analysis;
        this.analysisBusy.set(r.index < r.total ? { index: r.index, total: r.total } : null);
        this.bump();
      } else if (r.type === 'done' || r.type === 'error') this.analysisBusy.set(null);
    });
  }

  cancelEngine(): void {
    this.engine.cancel();
    this.thinking.set(false);
    this.progress.set(null);
    this.analysisBusy.set(null);
    this.comparing.set(false);
  }

  requestImportPgn(): void {
    const text = this.pgnText();
    const result = parsePgn(text);
    if (!result.ok) {
      this.importError.set(this.t().pgnErrors[result.error] + (result.detail ? ` (${result.detail.slice(0, 40)})` : ''));
      return;
    }
    this.importError.set(null);
    if (this.tree.count()) this.confirm.set({ kind: 'import-pgn', text });
    else this.importPgn(text);
  }

  private importPgn(text: string): void {
    const result = parsePgn(text);
    if (!result.ok) return;
    this.stopAll();
    this.tree = result.game.tree;
    this.tags.set(result.game.tags);
    this.outcome.set(null);
    this.positionAnalysis.set(null);
    this.searchLog.set([]);
    this.bump();
    this.notice.set(this.t().pgnImported(this.tree.count()));
  }

  onPgnFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (file.size > 200_000) {
      this.importError.set(this.t().pgnErrors['too-long']);
      return;
    }
    // Apenas lido como texto e analisado: o conteúdo nunca é executado
    file.text().then((text) => {
      this.pgnText.set(text);
      this.requestImportPgn();
    });
  }

  requestLoadFen(): void {
    const fen = this.fenText().trim();
    const result = parseFen(fen);
    if (!result.ok) {
      this.importError.set(this.t().fenErrors[result.error]);
      return;
    }
    this.importError.set(null);
    if (this.tree.count()) this.confirm.set({ kind: 'load-fen', fen });
    else this.loadFen(fen);
  }

  private loadFen(fen: string): void {
    this.stopAll();
    this.tree = new GameTree(fen);
    this.tags.set(new Map());
    this.outcome.set(null);
    this.positionAnalysis.set(null);
    this.bump();
  }

  exportPgnText(): string {
    const outcome = this.outcome();
    return exportPgn(this.tree, this.tags(), outcome ? outcome.result : '*');
  }

  downloadPgn(): void {
    const blob = new Blob([this.exportPgnText()], { type: 'application/x-chess-pgn' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `partida-${new Date().toISOString().slice(0, 10)}.pgn`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  copy(text: string, what: 'fen' | 'pgn'): void {
    const done = () => this.notice.set(what === 'fen' ? this.t().fenCopied : this.t().pgnCopied);
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done, () => this.notice.set(this.t().copyFailed));
    else this.notice.set(this.t().copyFailed);
  }

  promoteVariation(node: MoveNode): void {
    this.tree.promote(node);
    this.bump();
  }

  requestDeleteVariation(node: MoveNode): void {
    this.confirm.set({ kind: 'delete-variation', nodeId: node.id });
  }

  saveComment(): void {
    this.tree.current.comment = this.commentDraft().slice(0, 500);
    this.bump();
  }

  loadSavedGame(game: SavedGame): void {
    if (this.mode() !== 'analysis') {
      this.mode.set('analysis');
      this.records.savePreference(GAME, 'mode', 'analysis');
    }
    this.pgnText.set(game.pgn);
    this.stopAll();
    this.importPgn(game.pgn);
  }

  // ───────────── Editor de posição ─────────────

  startSetup(): void {
    const pos = this.position();
    const pieces = new Array<number>(64).fill(0);
    for (const sq88 of SQUARES) pieces[to64(sq88)] = pos.board[sq88];
    this.setup.set({ pieces, side: pos.side, castling: this.inspection().castling.replace('—', ''), brush: 1 });
    this.setupError.set(null);
  }

  private setupClick(square: number): void {
    const s = this.setup();
    if (!s) return;
    const pieces = s.pieces.slice();
    pieces[square] = pieces[square] === s.brush ? 0 : s.brush;
    this.setup.set({ ...s, pieces });
  }

  setupSquareFromPointer(event: PointerEvent): void {
    const target = event.currentTarget as HTMLElement;
    const board = target.querySelector('.cb') as HTMLElement | null;
    if (!board) return;
    const rect = board.getBoundingClientRect();
    const x = Math.floor(((event.clientX - rect.left) / rect.width) * 8);
    const y = Math.floor(((event.clientY - rect.top) / rect.height) * 8);
    if (x < 0 || x > 7 || y < 0 || y > 7) return;
    const file = this.flipped() ? 7 - x : x;
    const rank = this.flipped() ? y : 7 - y;
    this.setupClick(rank * 8 + file);
  }

  setupFen(): string {
    const s = this.setup();
    if (!s) return '';
    const rows: string[] = [];
    for (let rank = 7; rank >= 0; rank--) {
      let row = '';
      let empty = 0;
      for (let file = 0; file < 8; file++) {
        const p = s.pieces[rank * 8 + file];
        if (!p) {
          empty++;
          continue;
        }
        if (empty) row += empty;
        empty = 0;
        const ch = ' pnbrqk'[p & 7];
        row += p >= 8 ? ch : ch.toUpperCase();
      }
      if (empty) row += empty;
      rows.push(row);
    }
    return `${rows.join('/')} ${s.side === WHITE ? 'w' : 'b'} ${s.castling || '-'} - 0 1`;
  }

  updateSetup(patch: Partial<Setup>): void {
    const s = this.setup();
    if (s) this.setup.set({ ...s, ...patch });
  }

  toggleSetupCastle(flag: string): void {
    const s = this.setup();
    if (!s) return;
    const has = s.castling.includes(flag);
    const order = 'KQkq';
    const next = order
      .split('')
      .filter((c) => (c === flag ? !has : s.castling.includes(c)))
      .join('');
    this.setup.set({ ...s, castling: next });
  }

  clearSetup(): void {
    const s = this.setup();
    if (s) this.setup.set({ ...s, pieces: new Array(64).fill(0) });
  }

  requestApplySetup(): void {
    const fen = this.setupFen();
    const result = parseFen(fen);
    if (!result.ok) {
      this.setupError.set(this.t().fenErrors[result.error]);
      return;
    }
    if (this.tree.count()) this.confirm.set({ kind: 'apply-setup', fen });
    else this.applySetup(fen);
  }

  private applySetup(fen: string): void {
    this.setup.set(null);
    this.loadFen(fen);
  }

  // ───────────── Confirmações ─────────────

  confirmYes(): void {
    const c = this.confirm();
    this.confirm.set(null);
    if (!c) return;
    switch (c.kind) {
      case 'new-game':
        this.newGame(true);
        break;
      case 'import-pgn':
        this.importPgn(c.text);
        break;
      case 'load-fen':
        this.loadFen(c.fen);
        break;
      case 'apply-setup':
        this.applySetup(c.fen);
        break;
      case 'delete-variation': {
        const node = this.tree.find(c.nodeId);
        if (node) this.tree.remove(node);
        this.bump();
        break;
      }
      case 'clear-games':
        this.savedGames.set([]);
        this.records.remove(GAME, 'games');
        break;
      case 'delete-game': {
        const list = this.savedGames().filter((g) => g.id !== c.id);
        this.savedGames.set(list);
        this.records.save(GAME, 'games', list);
        break;
      }
      case 'reset-stats':
        this.stats.set(EMPTY_STATS);
        this.records.remove(GAME, 'stats');
        break;
      case 'agreement':
        this.finish({ result: '1/2-1/2', reason: 'agreement' });
        break;
      case 'resign':
        this.resign();
        break;
    }
  }

  // ───────────── Modo Desenvolvedor ─────────────

  toggleDev(): void {
    this.devMode.update((v) => !v);
  }

  toggleOverlay(key: Overlay): void {
    this.overlays.update((o) => ({ ...o, [key]: !o[key] }));
  }

  setBudget(level: LevelId, value: string): void {
    const ms = Math.round(Number(value));
    if (!Number.isFinite(ms) || ms < 50 || ms > 20_000) return;
    this.updateDev({ budgets: { ...this.dev().budgets, [level]: ms } });
  }

  setTtMb(value: string): void {
    const mb = Number(value);
    if ([1, 4, 16].includes(mb)) this.updateDev({ ttMb: mb });
  }

  toggleOrdering(key: keyof OrderingOptions): void {
    this.updateDev({ ordering: { ...this.dev().ordering, [key]: !this.dev().ordering[key] } });
  }

  resetDev(): void {
    this.updateDev(DEFAULT_DEV);
  }

  private updateDev(patch: Partial<DevSettings>): void {
    const next = { ...this.dev(), ...patch };
    this.dev.set(next);
    this.records.save(GAME, 'dev', next);
    // A partida em andamento passa a ser assistida
    if (this.engineModified() && !this.outcome()) this.assisted.set(true);
  }

  runComparison(): void {
    const fen = toFen(this.position());
    if (!this.legalMoves().length) return;
    this.compareRows.set([]);
    this.comparing.set(true);
    this.engine.request({ type: 'compare', fen, mode: this.compareMode(), depth: this.compareDepth(), timeMs: this.compareTime(), variants: [...COMPARE_VARIANTS] }, (r) => {
      if (r.type === 'compare-row') this.compareRows.update((rows) => [...rows, r.row]);
      else if (r.type === 'done' || r.type === 'error') this.comparing.set(false);
    });
  }

  maxCompareNodes(): number {
    return Math.max(1, ...this.compareRows().map((r) => r.nodes));
  }

  // ───────────── Persistência ─────────────

  private saveCurrent(): void {
    if (this.mode() === 'analysis' || this.outcome()) return;
    const game: CurrentGame = {
      mode: this.mode(),
      level: this.level(),
      humanColor: this.humanColor(),
      tc: this.clock.control,
      clock: this.clock.enabled ? this.clock.snapshot() : null,
      pgn: exportPgn(this.tree, this.tags(), '*'),
      flipped: this.flipped(),
      assisted: this.assisted(),
    };
    this.records.save(GAME, 'current', game);
  }

  /** Retoma a partida salva (relógio parado até o próximo lance ou "Retomar") */
  private restore(): boolean {
    const saved = this.records.load(GAME, 'current', isCurrentGame, null);
    if (!saved || saved.mode === 'analysis') return false;
    const parsed = parsePgn(saved.pgn);
    if (!parsed.ok) {
      this.records.remove(GAME, 'current');
      return false;
    }
    this.mode.set(saved.mode);
    this.level.set(saved.level);
    this.tree = parsed.game.tree;
    this.tree.current = this.tree.root;
    while (this.tree.current.children[0]) this.tree.current = this.tree.current.children[0];
    this.humanColor.set(saved.humanColor);
    this.flipped.set(saved.flipped);
    this.assisted.set(saved.assisted);
    this.clock = new ChessClock(saved.tc);
    if (saved.clock) this.clock.restore(saved.clock);
    this.restored.set(true);
    this.bump();
    return true;
  }

  // ───────────── Auxiliares de exibição ─────────────

  pieceName(code: number): string {
    const t = this.t();
    return `${t.pieces[code & 7]} ${code >= 8 ? t.blackAdj : t.whiteAdj}`;
  }

  readonly orderingKeys = Object.keys(FULL_ORDERING) as (keyof OrderingOptions)[];

  reasonText(reason: string): string {
    const reasons: Record<string, string> = this.t().reasons;
    return reasons[reason] ?? reason;
  }

  breakdownRows(): { key: Exclude<keyof EvalBreakdown, 'phase' | 'total'>; value: number }[] {
    const b = this.evalBreakdown();
    return (['material', 'pst', 'pawns', 'bishopPair', 'rooks', 'mobility', 'center', 'kingSafety'] as const).map((key) => ({ key, value: b[key] }));
  }

  /** Barra de avaliação: fração (0..1) da altura para as brancas, saturando em ±10 peões */
  evalBarFraction(cp: number): number {
    const clamped = Math.max(-1000, Math.min(1000, cp));
    return 0.5 + clamped / 2000;
  }
}
