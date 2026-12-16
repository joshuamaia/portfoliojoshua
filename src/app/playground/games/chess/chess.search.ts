import { FLAG_CAPTURE, FLAG_PROMO, Position, WHITE, moveFlags, moveFrom, movePromo, moveTo, moveToUci, pieceType } from './chess.board';
import { EvalFeatures, FULL_EVAL, PIECE_VALUES, evaluate } from './chess.eval';
import { toSan } from './chess.notation';
import { Bound, TTStats, TranspositionTable } from './chess.tt';
import { seededRng } from '../../core/random';

export const MATE = 100_000;
/** Valores acima disto representam mate (MATE − distância em meios-lances) */
export const MATE_BOUND = MATE - 1000;
const INF = 1_000_000;
const MAX_PLY = 128;

export type Algorithm = 'random' | 'greedy' | 'minimax' | 'alphabeta';

export interface OrderingOptions {
  pv: boolean;
  tt: boolean;
  mvvLva: boolean;
  promotions: boolean;
  killers: boolean;
  history: boolean;
}

export const NO_ORDERING: OrderingOptions = { pv: false, tt: false, mvvLva: false, promotions: false, killers: false, history: false };
export const FULL_ORDERING: OrderingOptions = { pv: true, tt: true, mvvLva: true, promotions: true, killers: true, history: true };

export interface SearchOptions {
  algorithm: Algorithm;
  /** Profundidade máxima (ou fixa, sem aprofundamento iterativo) */
  maxDepth: number;
  /** Orçamento de tempo em ms (corte rígido) */
  timeMs: number;
  iterative: boolean;
  quiescence: boolean;
  /** Profundidade máxima da quiescência (limite de segurança) */
  qMaxDepth: number;
  useTT: boolean;
  ordering: OrderingOptions;
  features: EvalFeatures;
  /** Ruído (±cp) somado às avaliações do nível guloso */
  randomness: number;
  /** Gerência de tempo: não inicia nova iteração depois de usar metade do orçamento */
  timeManagement: boolean;
  seed: number;
  /** Profundidade (em meios-lances) da árvore de decisão registrada; 0 = desligado */
  treeDepth: number;
  /** Máximo de nós registrados na árvore (amostragem) */
  treeLimit: number;
  /** Valor exato de cada lance da raiz (janela completa): mais lento, usado na Análise para listar os melhores lances */
  exactRoot: boolean;
}

export const DEFAULT_OPTIONS: SearchOptions = {
  algorithm: 'alphabeta',
  maxDepth: 4,
  timeMs: 1000,
  iterative: false,
  quiescence: false,
  qMaxDepth: 8,
  useTT: false,
  ordering: NO_ORDERING,
  features: FULL_EVAL,
  randomness: 0,
  timeManagement: false,
  seed: 1,
  treeDepth: 0,
  treeLimit: 1500,
  exactRoot: false,
};

export interface TreeNode {
  uci: string;
  san: string;
  ply: number;
  /** Janela (alfa, beta) com que o nó foi visitado, do ponto de vista de quem fez o lance */
  alpha: number;
  beta: number;
  /** Valor do lance para quem o jogou (cp; mate codificado) */
  score: number;
  /** O lance causou corte beta no nó pai */
  cutoff: boolean;
  /** Irmãos que não chegaram a ser examinados por causa do corte */
  pruned: number;
  /** Filhos visitados mas não registrados (limite de amostragem ou profundidade) */
  hidden: number;
  inPv: boolean;
  children: TreeNode[];
}

export interface IterationInfo {
  depth: number;
  score: number;
  nodes: number;
  ms: number;
  pv: string[];
  cutoffs: number;
  ttHitRate: number;
}

export interface SearchStats {
  nodes: number;
  qnodes: number;
  cutoffs: number;
  firstMoveCutoffs: number;
  seldepth: number;
}

export interface SearchResult {
  move: number;
  uci: string;
  san: string;
  /** Valor para o lado a jogar (negamax) */
  score: number;
  /** Valor do ponto de vista das brancas */
  scoreWhite: number;
  /** Mate em N lances (positivo: o lado a jogar dá mate), ou null */
  mateIn: number | null;
  /** Última profundidade concluída */
  depth: number;
  stats: SearchStats;
  ms: number;
  nps: number;
  pv: string[];
  pvSan: string[];
  iterations: IterationInfo[];
  tt: TTStats | null;
  /** A busca parou pelo tempo antes de concluir a profundidade pedida */
  aborted: boolean;
  /** Nenhuma profundidade concluída: o lance veio da ordenação (lance legal de reserva) */
  fallback: boolean;
  tree: TreeNode | null;
  algorithm: Algorithm;
  /** Com exactRoot: todos os lances da raiz com valor exato, do melhor para o pior */
  rootMoves: { uci: string; san: string; score: number }[];
}

class Abort extends Error {}

export const mateIn = (score: number): number | null => (Math.abs(score) > MATE_BOUND ? Math.sign(score) * Math.ceil((MATE - Math.abs(score)) / 2) : null);

/**
 * Motor de busca. Mantém entre buscas a tabela de transposição (com idade),
 * os lances killer e a tabela de histórico, como um motor de verdade.
 */
export class Searcher {
  private tt: TranspositionTable | null = null;
  private ttMb = 0;
  private opts: SearchOptions = DEFAULT_OPTIONS;
  private pos!: Position;
  private deadline = 0;
  private started = 0;
  private stats: SearchStats = { nodes: 0, qnodes: 0, cutoffs: 0, firstMoveCutoffs: 0, seldepth: 0 };
  private readonly killers = Array.from({ length: MAX_PLY }, () => [0, 0]);
  private readonly history = new Int32Array(2 * 128 * 128);
  private readonly pvTable = Array.from({ length: MAX_PLY }, () => new Int32Array(MAX_PLY));
  private readonly pvLength = new Int32Array(MAX_PLY);
  private prevPv: number[] = [];
  /** Hashes das posições do caminho (partida + busca), para detectar repetição */
  private pathHi: number[] = [];
  private pathLo: number[] = [];
  private treeCount = 0;

  ensureTT(sizeMb: number): TranspositionTable {
    if (!this.tt || this.ttMb !== sizeMb) {
      this.tt = new TranspositionTable(sizeMb);
      this.ttMb = sizeMb;
    }
    return this.tt;
  }

  clearTables(): void {
    this.tt?.clear();
    this.history.fill(0);
    for (const k of this.killers) k[0] = k[1] = 0;
  }

  /**
   * @param history hashes [hi, lo] das posições anteriores da partida (inclusive a atual)
   * @param onIteration chamado a cada profundidade concluída (aprofundamento iterativo)
   */
  search(root: Position, options: Partial<SearchOptions> = {}, history: [number, number][] = [], onIteration?: (info: IterationInfo) => void, ttMb = 4): SearchResult {
    this.opts = { ...DEFAULT_OPTIONS, ...options };
    const opts = this.opts;
    this.pos = root.clone();
    this.started = performance.now();
    this.deadline = this.started + opts.timeMs;
    this.stats = { nodes: 0, qnodes: 0, cutoffs: 0, firstMoveCutoffs: 0, seldepth: 0 };
    this.pathHi = history.map((h) => h[0]);
    this.pathLo = history.map((h) => h[1]);
    if (!this.pathHi.length || this.pathHi[this.pathHi.length - 1] !== root.hashHi) {
      this.pathHi.push(root.hashHi);
      this.pathLo.push(root.hashLo);
    }
    this.prevPv = [];
    for (const k of this.killers) k[0] = k[1] = 0;
    // O histórico envelhece entre buscas (metade), em vez de ser apagado
    for (let i = 0; i < this.history.length; i++) this.history[i] >>= 1;
    const tt = opts.useTT ? this.ensureTT(ttMb) : null;
    tt?.newSearch();

    const legal = this.pos.generateLegal();
    if (!legal.length) throw new Error('Sem lances legais: a partida já terminou');
    switch (opts.algorithm) {
      case 'random':
        return this.finish(legal[Math.floor(seededRng(opts.seed)() * legal.length)], 0, 0, [], [], false, false, null);
      case 'greedy':
        return this.greedy(legal);
      case 'minimax':
        return this.rootMinimax(legal, onIteration);
      default:
        return this.rootAlphaBeta(legal, onIteration);
    }
  }

  private checkTime(): void {
    if ((this.stats.nodes & 1023) === 0 && performance.now() > this.deadline) throw new Abort();
  }

  // ───────────── Nível "Fácil": um meio-lance com ruído ─────────────

  private greedy(legal: number[]): SearchResult {
    const rng = seededRng(this.opts.seed);
    const pos = this.pos;
    let best = legal[0];
    let bestScore = -INF;
    for (const m of legal) {
      this.stats.nodes++;
      pos.make(m);
      let score: number;
      if (!pos.generateLegal().length) score = pos.inCheck() ? MATE - 1 : 0;
      else score = -evaluate(pos, this.opts.features) + Math.round((rng() * 2 - 1) * this.opts.randomness);
      pos.unmake();
      if (score > bestScore) {
        bestScore = score;
        best = m;
      }
    }
    return this.finish(best, bestScore, 1, [best], [], false, false, null);
  }

  // ───────────── Minimax puro (sem poda), forma negamax ─────────────

  // #region snippet:minimax
  /** Minimax: examina TODOS os lances até a profundidade d — O(b^d) nós */
  private minimax(depth: number, ply: number, rec: TreeNode | null): number {
    this.stats.nodes++;
    this.checkTime();
    if (ply > this.stats.seldepth) this.stats.seldepth = ply;
    this.pvLength[ply] = 0;
    if (ply > 0 && this.isDrawByRule()) return 0;
    if (depth === 0) return evaluate(this.pos, this.opts.features);
    const moves = this.pos.generateLegal();
    if (!moves.length) return this.pos.inCheck() ? -MATE + ply : 0;
    let best = -INF;
    for (const m of moves) {
      const child = this.record(rec, m, ply, -INF, INF);
      this.push(m);
      const score = -this.minimax(depth - 1, ply + 1, child);
      this.pop();
      if (child) child.score = score;
      if (score > best) {
        best = score;
        this.updatePv(ply, m);
      }
    }
    return best;
  }
  // #endregion

  private rootMinimax(legal: number[], onIteration?: (info: IterationInfo) => void): SearchResult {
    const maxDepth = Math.max(1, this.opts.maxDepth);
    // Com aprofundamento iterativo (comparador por tempo), vale a última profundidade concluída
    const first = this.opts.iterative ? 1 : maxDepth;
    const iterations: IterationInfo[] = [];
    let best = 0;
    let bestScore = 0;
    let pv: number[] = [];
    let completed = 0;
    let tree: TreeNode | null = null;
    let aborted = false;
    // Sem nenhuma profundidade concluída, usa o melhor lance já examinado por inteiro na raiz
    let partialBest = 0;
    let partialScore = -INF;
    for (let depth = first; depth <= maxDepth; depth++) {
      const rec = this.newTree();
      tree ??= rec;
      let iterBest = 0;
      let iterScore = -INF;
      try {
        this.pvLength[0] = 0;
        for (const m of legal) {
          const child = this.record(rec, m, 0, -INF, INF);
          this.push(m);
          const score = -this.minimax(depth - 1, 1, child);
          this.pop();
          if (child) child.score = score;
          if (score > iterScore) {
            iterScore = score;
            iterBest = m;
            this.updatePv(0, m);
          }
          if (!completed && score > partialScore) {
            partialScore = score;
            partialBest = m;
          }
        }
      } catch (e) {
        if (!(e instanceof Abort)) throw e;
        aborted = true;
        break;
      }
      completed = depth;
      best = iterBest;
      bestScore = iterScore;
      pv = this.currentPv();
      tree = rec;
      const info = this.iteration(depth, iterScore, pv);
      iterations.push(info);
      onIteration?.(info);
      if (Math.abs(iterScore) > MATE_BOUND) break;
    }
    let fallback = false;
    if (!completed) {
      fallback = !partialBest;
      best = partialBest || legal[0];
      bestScore = partialBest ? partialScore : 0;
      pv = [best];
    }
    return this.finish(best, bestScore, completed, pv, iterations, aborted, fallback, tree);
  }

  // ───────────── Alfa-beta (negamax) com quiescência, TT e ordenação ─────────────

  // #region snippet:alpha-beta
  /**
   * Negamax com poda alfa-beta. alfa = melhor valor garantido para quem joga; beta = o
   * máximo que o adversário permite. Se um lance alcança beta, o adversário nunca deixaria
   * a partida chegar aqui: os lances restantes são podados (corte beta). Com boa ordenação,
   * a árvore cai de O(b^d) para cerca de O(b^(d/2)).
   */
  private alphaBeta(depth: number, alpha: number, beta: number, ply: number, rec: TreeNode | null): number {
    const pos = this.pos;
    if (depth <= 0) return this.opts.quiescence ? this.quiesce(alpha, beta, ply, 0) : this.leaf(ply);
    this.stats.nodes++;
    this.checkTime();
    if (ply > this.stats.seldepth) this.stats.seldepth = ply;
    this.pvLength[ply] = 0;
    if (ply > 0 && this.isDrawByRule()) return 0;
    if (ply >= MAX_PLY - 1) return evaluate(pos, this.opts.features);

    const tt = this.opts.useTT ? this.tt : null;
    let ttMove = 0;
    if (tt) {
      const entry = tt.probe(pos.hashHi, pos.hashLo);
      if (entry) {
        ttMove = entry.move;
        if (ply > 0 && entry.depth >= depth) {
          const score = fromTT(entry.score, ply);
          if (entry.bound === Bound.Exact || (entry.bound === Bound.Lower && score >= beta) || (entry.bound === Bound.Upper && score <= alpha)) return score;
        }
      }
    }

    const moves = pos.generateLegal();
    if (!moves.length) return pos.inCheck() ? -MATE + ply : 0;
    this.order(moves, ply, ttMove);

    const originalAlpha = alpha;
    let best = -INF;
    let bestMove = 0;
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      const child = this.record(rec, m, ply, alpha, beta);
      this.push(m);
      const score = -this.alphaBeta(depth - 1, -beta, -alpha, ply + 1, child);
      this.pop();
      if (child) child.score = score;
      if (score > best) {
        best = score;
        bestMove = m;
      }
      if (score > alpha) {
        alpha = score;
        this.updatePv(ply, m);
      }
      if (alpha >= beta) {
        this.stats.cutoffs++;
        if (i === 0) this.stats.firstMoveCutoffs++;
        if (child) child.cutoff = true;
        if (rec) rec.pruned += moves.length - i - 1;
        if (!(moveFlags(m) & (FLAG_CAPTURE | FLAG_PROMO))) this.rememberQuiet(m, ply, depth);
        break;
      }
    }
    if (tt) {
      const bound = best <= originalAlpha ? Bound.Upper : best >= beta ? Bound.Lower : Bound.Exact;
      tt.store(pos.hashHi, pos.hashLo, depth, toTT(best, ply), bound, bestMove);
    }
    return best;
  }
  // #endregion

  // #region snippet:quiescence
  /**
   * Quiescência: no fim da profundidade nominal, continua só com capturas e promoções até a
   * posição "acalmar". Evita o efeito horizonte (parar a busca no meio de uma troca).
   * "Stand pat": quem joga pode recusar as capturas e ficar com a avaliação estática.
   */
  private quiesce(alpha: number, beta: number, ply: number, qdepth: number): number {
    this.stats.nodes++;
    this.stats.qnodes++;
    this.checkTime();
    if (ply > this.stats.seldepth) this.stats.seldepth = ply;
    this.pvLength[ply] = 0;
    const stand = evaluate(this.pos, this.opts.features);
    if (stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    if (qdepth >= this.opts.qMaxDepth || ply >= MAX_PLY - 1) return stand;
    const moves = this.pos.generateLegal([], true);
    this.orderCaptures(moves);
    for (const m of moves) {
      this.push(m);
      const score = -this.quiesce(-beta, -alpha, ply + 1, qdepth + 1);
      this.pop();
      if (score >= beta) {
        this.stats.cutoffs++;
        return score;
      }
      if (score > alpha) alpha = score;
    }
    return alpha;
  }
  // #endregion

  private leaf(ply: number): number {
    this.stats.nodes++;
    if (ply > this.stats.seldepth) this.stats.seldepth = ply;
    this.pvLength[ply] = 0;
    return evaluate(this.pos, this.opts.features);
  }

  // #region snippet:iterative-deepening
  /**
   * Raiz do alfa-beta. Com aprofundamento iterativo, busca 1, 2, 3… meios-lances; cada
   * iteração reaproveita a variante principal e a TT da anterior para ordenar melhor.
   * Se o tempo acaba no meio, vale o resultado da última profundidade CONCLUÍDA.
   */
  private rootAlphaBeta(legal: number[], onIteration?: (info: IterationInfo) => void): SearchResult {
    const opts = this.opts;
    const first = opts.iterative ? 1 : Math.max(1, opts.maxDepth);
    const iterations: IterationInfo[] = [];
    let best = 0;
    let bestScore = 0;
    let bestPv: number[] = [];
    let completed = 0;
    let tree: TreeNode | null = null;
    let aborted = false;
    // Sem nenhuma profundidade concluída, usa o melhor lance já examinado por inteiro na raiz
    let partialBest = 0;
    let partialScore = -INF;
    let rootScores: [number, number][] = [];

    for (let depth = first; depth <= opts.maxDepth; depth++) {
      const rec = this.newTree();
      const moves = legal.slice();
      this.order(moves, 0, this.tt && opts.useTT ? this.tt.probe(this.pos.hashHi, this.pos.hashLo)?.move ?? 0 : 0);
      let alpha = -INF;
      const beta = INF;
      let iterBest = 0;
      let iterScore = -INF;
      const scores: [number, number][] = [];
      try {
        this.pvLength[0] = 0;
        for (let i = 0; i < moves.length; i++) {
          const m = moves[i];
          const child = this.record(rec, m, 0, alpha, beta);
          this.push(m);
          const score = -this.alphaBeta(depth - 1, -beta, opts.exactRoot ? INF : -alpha, 1, child);
          this.pop();
          if (child) child.score = score;
          scores.push([m, score]);
          if (score > iterScore) {
            iterScore = score;
            iterBest = m;
          }
          if (score > alpha) {
            alpha = score;
            this.updatePv(0, m);
          }
          if (score > partialScore && !completed) {
            partialScore = score;
            partialBest = m;
          }
        }
      } catch (e) {
        if (!(e instanceof Abort)) throw e;
        aborted = true;
        break;
      }
      completed = depth;
      rootScores = scores;
      best = iterBest;
      bestScore = iterScore;
      bestPv = this.currentPv();
      this.prevPv = bestPv;
      tree = rec;
      if (this.tt && opts.useTT) this.tt.store(this.pos.hashHi, this.pos.hashLo, depth, toTT(iterScore, 0), Bound.Exact, iterBest);
      const info = this.iteration(depth, iterScore, bestPv);
      iterations.push(info);
      onIteration?.(info);
      // Mate encontrado: aprofundar não muda o lance
      if (Math.abs(iterScore) > MATE_BOUND) break;
      if (opts.timeManagement && performance.now() - this.started > opts.timeMs * 0.5) break;
    }

    let fallback = false;
    if (!completed) {
      if (partialBest) {
        best = partialBest;
        bestScore = partialScore;
        bestPv = [partialBest];
      } else {
        // Lance legal de reserva: o primeiro na ordenação (capturas boas, TT, PV)
        const moves = legal.slice();
        this.order(moves, 0, 0);
        best = moves[0];
        bestScore = 0;
        bestPv = [best];
        fallback = true;
      }
    }
    const result = this.finish(best, bestScore, completed, bestPv, iterations, aborted, fallback, tree);
    if (opts.exactRoot) {
      const root = this.pos;
      result.rootMoves = rootScores.sort((a, b) => b[1] - a[1]).map(([m, score]) => ({ uci: moveToUci(m), san: toSan(root, m), score }));
    }
    return result;
  }
  // #endregion

  // ───────────── Ordenação de lances ─────────────

  // #region snippet:move-ordering
  /**
   * Ordem de exame (maior primeiro): lance da variante principal anterior, lance da TT,
   * capturas por MVV-LVA (vítima mais valiosa, atacante menos valioso), promoções,
   * dois lances killer por profundidade e, por fim, a tabela de histórico.
   * Cada critério pode ser desligado no Modo Desenvolvedor para medir o efeito.
   */
  private order(moves: number[], ply: number, ttMove: number): void {
    const o = this.opts.ordering;
    const b = this.pos.board;
    const pvMove = o.pv && this.prevPv.length > ply ? this.prevPv[ply] : 0;
    const killers = this.killers[ply] ?? [0, 0];
    const side = this.pos.side;
    const scores = new Map<number, number>();
    for (const m of moves) {
      let s = 0;
      const flags = moveFlags(m);
      if (pvMove && m === pvMove) s = 4_000_000;
      else if (o.tt && ttMove && m === ttMove) s = 3_000_000;
      else if (o.mvvLva && flags & FLAG_CAPTURE) {
        const victim = b[moveTo(m)] ? pieceType(b[moveTo(m)]) : 1;
        s = 2_000_000 + PIECE_VALUES[victim] * 10 - PIECE_VALUES[pieceType(b[moveFrom(m)])] / 10;
      } else if (o.promotions && flags & FLAG_PROMO) s = 1_900_000 + PIECE_VALUES[movePromo(m)];
      else if (o.killers && m === killers[0]) s = 1_800_000;
      else if (o.killers && m === killers[1]) s = 1_700_000;
      else if (o.history) s = this.history[side * 16384 + moveFrom(m) * 128 + moveTo(m)];
      scores.set(m, s);
    }
    moves.sort((a, c) => scores.get(c)! - scores.get(a)!);
  }
  // #endregion

  private orderCaptures(moves: number[]): void {
    if (!this.opts.ordering.mvvLva) return;
    const b = this.pos.board;
    const key = (m: number) => {
      const victim = b[moveTo(m)] ? pieceType(b[moveTo(m)]) : 1;
      return PIECE_VALUES[victim] * 10 - PIECE_VALUES[pieceType(b[moveFrom(m)])] / 10 + (movePromo(m) ? PIECE_VALUES[movePromo(m)] : 0);
    };
    moves.sort((a, c) => key(c) - key(a));
  }

  private rememberQuiet(m: number, ply: number, depth: number): void {
    const k = this.killers[ply];
    if (k && k[0] !== m) {
      k[1] = k[0];
      k[0] = m;
    }
    const i = this.pos.side * 16384 + moveFrom(m) * 128 + moveTo(m);
    this.history[i] = Math.min(1_000_000, this.history[i] + depth * depth);
  }

  // ───────────── Auxiliares ─────────────

  private push(m: number): void {
    this.pos.make(m);
    this.pathHi.push(this.pos.hashHi);
    this.pathLo.push(this.pos.hashLo);
  }

  private pop(): void {
    this.pos.unmake();
    this.pathHi.pop();
    this.pathLo.pop();
  }

  /** Repetição (de qualquer posição anterior desde o último lance irreversível) ou 50 lances */
  private isDrawByRule(): boolean {
    const pos = this.pos;
    // 50 lances: empate, exceto se a posição for mate (o mate prevalece)
    if (pos.halfmove >= 100) return !(pos.inCheck() && !pos.generateLegal().length);
    const n = this.pathHi.length - 1;
    const limit = Math.max(0, n - pos.halfmove);
    for (let i = n - 2; i >= limit; i -= 2) {
      if (this.pathHi[i] === pos.hashHi && this.pathLo[i] === pos.hashLo) return true;
    }
    return false;
  }

  private updatePv(ply: number, m: number): void {
    const row = this.pvTable[ply];
    row[0] = m;
    const next = this.pvTable[ply + 1];
    const len = ply + 1 < MAX_PLY ? this.pvLength[ply + 1] : 0;
    for (let i = 0; i < len; i++) row[i + 1] = next[i];
    this.pvLength[ply] = len + 1;
  }

  private currentPv(): number[] {
    return Array.from(this.pvTable[0].subarray(0, this.pvLength[0]));
  }

  private iteration(depth: number, score: number, pv: number[]): IterationInfo {
    const tt = this.opts.useTT && this.tt ? this.tt.stats() : null;
    return {
      depth,
      score,
      nodes: this.stats.nodes,
      ms: performance.now() - this.started,
      pv: pv.map(moveToUci),
      cutoffs: this.stats.cutoffs,
      ttHitRate: tt && tt.probes ? tt.hits / tt.probes : 0,
    };
  }

  private newTree(): TreeNode | null {
    this.treeCount = 0;
    if (!this.opts.treeDepth) return null;
    return { uci: '', san: '', ply: 0, alpha: -INF, beta: INF, score: 0, cutoff: false, pruned: 0, hidden: 0, inPv: true, children: [] };
  }

  // #region snippet:decision-tree
  /** Registra um nó da árvore de decisão real (amostrada: limite de profundidade e de nós) */
  private record(parent: TreeNode | null, m: number, ply: number, alpha: number, beta: number): TreeNode | null {
    if (!parent) return null;
    if (ply >= this.opts.treeDepth || this.treeCount >= this.opts.treeLimit) {
      parent.hidden++;
      return null;
    }
    this.treeCount++;
    const node: TreeNode = { uci: moveToUci(m), san: '', ply: ply + 1, alpha, beta, score: 0, cutoff: false, pruned: 0, hidden: 0, inPv: false, children: [] };
    parent.children.push(node);
    return node;
  }
  // #endregion

  private finish(
    move: number,
    score: number,
    depth: number,
    pv: number[],
    iterations: IterationInfo[],
    aborted: boolean,
    fallback: boolean,
    tree: TreeNode | null,
  ): SearchResult {
    const ms = performance.now() - this.started;
    const root = this.pos;
    // A busca abortada pode ter deixado lances na pilha da cópia: a SAN usa a posição original
    while (root.depth > 0) root.unmake();
    const pvSan: string[] = [];
    for (const m of pv) {
      pvSan.push(toSan(root, m));
      root.make(m);
    }
    while (root.depth > 0) root.unmake();
    if (tree) annotateTree(root, tree, pv.map(moveToUci));
    const uci = moveToUci(move);
    return {
      move,
      uci,
      san: toSan(root, move),
      score,
      scoreWhite: root.side === WHITE ? score : -score,
      mateIn: mateIn(score),
      depth,
      stats: { ...this.stats },
      ms,
      nps: ms > 0 ? Math.round(this.stats.nodes / (ms / 1000)) : 0,
      pv: pv.map(moveToUci),
      pvSan,
      iterations,
      tt: this.opts.useTT && this.tt ? this.tt.stats() : null,
      aborted,
      fallback,
      tree,
      algorithm: this.opts.algorithm,
      rootMoves: [],
    };
  }
}

const toTT = (score: number, ply: number) => (score > MATE_BOUND ? score + ply : score < -MATE_BOUND ? score - ply : score);
const fromTT = (score: number, ply: number) => (score > MATE_BOUND ? score - ply : score < -MATE_BOUND ? score + ply : score);

/** Preenche a SAN de cada nó e marca a variante principal (depois da busca, fora do laço quente) */
function annotateTree(pos: Position, root: TreeNode, pv: string[]): void {
  const walk = (node: TreeNode, onPv: boolean) => {
    for (const child of node.children) {
      const m = pos.fromUci(child.uci);
      if (!m) continue;
      child.san = toSan(pos, m);
      child.inPv = onPv && pv[node.ply] === child.uci;
      pos.make(m);
      walk(child, child.inPv);
      pos.unmake();
    }
  };
  walk(root, true);
}
