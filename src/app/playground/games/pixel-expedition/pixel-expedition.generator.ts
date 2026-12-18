import { Mulberry32 } from '../../core/random';
import { CHUNKS_AHEAD, CHUNKS_BEHIND, CHUNK_COLS, CHUNK_ROWS, GENERATOR_VERSION, MAX_SEGMENT_ATTEMPTS } from './pixel-expedition.config';
import { EnemyKind } from './pixel-expedition.enemies';
import { ChunkedMap, CollisionWorld, GridMap } from './pixel-expedition.tilemap';
import { Tile } from './pixel-expedition.tiles';
import { ReachGraph, bfs, buildGraph, nodeAt } from './pixel-expedition.validator';

export type SegmentKind = 'flat' | 'gap' | 'step' | 'platforms' | 'spikes' | 'pillar' | 'blocks' | 'enemies' | 'crumble' | 'connector' | 'fallback';
export type RejectReason = 'rule-gap' | 'rule-step' | 'rule-headroom' | 'rule-spikes' | 'unreachable';

export interface SegmentLog {
  kind: SegmentKind;
  c0: number;
  c1: number;
  attempt: number;
  accepted: boolean;
  reason: RejectReason | null;
  /** Parâmetros sorteados (ex.: "vão=5 Δ=-1") */
  params: string;
  /** Nós e trajetórias avaliados na validação deste candidato */
  nodes: number;
  simulations: number;
}

export interface Spawn {
  kind: EnemyKind;
  col: number;
  row: number;
}

export interface ChunkResult {
  index: number;
  seed: number;
  difficulty: number;
  data: Uint8Array;
  spawns: Spawn[];
  segments: SegmentLog[];
  accepted: number;
  rejected: number;
  attempts: number;
  fallbacks: number;
  entry: { col: number; row: number };
  exit: { col: number; row: number };
  graph: ReachGraph;
  path: number[];
  reachable: Set<number>;
  valid: boolean;
  generationMs: number;
  validationMs: number;
}

/** Mistura de inteiros (FNV-1a + avalanche): semente de cada chunk a partir da semente do mundo */
export function hash32(...parts: number[]): number {
  let h = 0x811c9dc5;
  for (const part of parts) {
    h ^= part >>> 0;
    h = Math.imul(h, 0x01000193);
    h ^= h >>> 15;
    h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13;
  }
  return h >>> 0;
}

/** Linha do topo do chão na fronteira esquerda do chunk k (derivada só da semente) */
export function boundaryHeight(seed: number, k: number): number {
  if (k <= 0) return 11;
  return 8 + (hash32(seed, k, GENERATOR_VERSION, 0xb0) % 4);
}

export function chunkDifficulty(index: number): number {
  return Math.min(1, index / 24);
}

interface Candidate {
  kind: SegmentKind;
  width: number;
  exitHeight: number;
  params: string;
  /** Regra violada antes da simulação */
  rule: RejectReason | null;
  build(map: GridMap, c0: number, spawns: Spawn[]): void;
}

const LAST_SEGMENT_COL = CHUNK_COLS - 5;

function ground(map: GridMap, col: number, top: number, tile: Tile = Tile.Ground): void {
  for (let row = top; row < CHUNK_ROWS; row++) map.set(col, row, row === top ? tile : Tile.Ground);
}

const int = (rng: Mulberry32, min: number, max: number) => min + Math.floor(rng.next() * (max - min + 1));

// #region snippet:segment-proposals
/**
 * Propõe um segmento com parâmetros sorteados. Os intervalos sorteados vão além
 * do que é sempre alcançável (vão de até 5 tiles, degrau de até 4): a regra ou a
 * simulação rejeitam o candidato, e a rejeição fica registrada com o motivo.
 */
function propose(rng: Mulberry32, h: number, room: number, d: number, first: boolean): Candidate {
  const kinds: SegmentKind[] = first
    ? ['flat', 'blocks']
    : ['flat', 'gap', 'gap', 'step', 'platforms', 'spikes', 'pillar', 'blocks', ...(d > 0.25 ? (['enemies', 'crumble'] as const) : [])];
  const kind = kinds[Math.floor(rng.next() * kinds.length)];
  const maxGap = 3 + (d >= 0.5 ? 1 : 0);
  const flat = (width: number): Candidate => ({
    kind: 'flat',
    width,
    exitHeight: h,
    params: `w=${width}`,
    rule: null,
    build: (map, c0, spawns) => {
      for (let c = c0; c < c0 + width; c++) ground(map, c, h);
      if (width >= 4 && rng.next() < 0.6) for (let c = c0 + 1; c < c0 + width - 1; c++) map.set(c, h - 2, Tile.Coin);
      if (width >= 4 && rng.next() < 0.15 + 0.35 * d) spawns.push({ kind: 'patroller', col: c0 + Math.floor(width / 2), row: h - 1 });
    },
  });
  switch (kind) {
    case 'gap': {
      const gap = int(rng, 2, 5);
      const delta = int(rng, -2, 2);
      const h2 = Math.max(6, Math.min(11, h + delta));
      const land = int(rng, 2, 3);
      const width = gap + land;
      if (width > room) return flat(Math.min(room, 3));
      return {
        kind,
        width,
        exitHeight: h2,
        params: `vão=${gap} Δ=${h - h2}`,
        rule: gap > maxGap ? 'rule-gap' : null,
        build: (map, c0) => {
          for (let c = c0 + gap; c < c0 + width; c++) ground(map, c, h2);
          if (rng.next() < 0.5) map.set(c0 + Math.floor(gap / 2), Math.min(h, h2) - 3, Tile.Coin);
        },
      };
    }
    case 'step': {
      const delta = int(rng, -4, 5) || 1;
      const h2 = Math.max(5, Math.min(11, h - delta));
      const width = int(rng, 3, 5);
      if (width > room) return flat(Math.min(room, 3));
      return {
        kind,
        width,
        exitHeight: h2,
        params: `degrau=${h - h2}`,
        rule: h - h2 > 4 ? 'rule-step' : null,
        build: (map, c0) => {
          for (let c = c0; c < c0 + width; c++) ground(map, c, h2);
        },
      };
    }
    case 'platforms': {
      const pit = int(rng, 5, 8);
      const land = 2;
      const width = pit + land;
      if (width > room) return flat(Math.min(room, 3));
      const count = pit >= 7 ? 2 : 1;
      const plats: { c: number; r: number; w: number }[] = [];
      for (let i = 0; i < count; i++) {
        const w = int(rng, 2, 3);
        const c = Math.round(((i + 1) * pit) / (count + 1) - w / 2);
        plats.push({ c, r: h - int(rng, 1, 3), w });
      }
      const minRow = Math.min(...plats.map((p) => p.r));
      return {
        kind,
        width,
        exitHeight: h,
        params: `fosso=${pit} plataformas=${count}`,
        rule: minRow < 3 ? 'rule-headroom' : null,
        build: (map, c0) => {
          for (const p of plats) for (let c = p.c; c < p.c + p.w; c++) map.set(c0 + c, p.r, Tile.OneWay);
          for (const p of plats) map.set(c0 + p.c, p.r - 2, Tile.Coin);
          for (let c = c0 + pit; c < c0 + width; c++) ground(map, c, h);
        },
      };
    }
    case 'spikes': {
      const span = int(rng, 1, 4);
      const width = span + 3;
      if (width > room) return flat(Math.min(room, 3));
      return {
        kind,
        width,
        exitHeight: h,
        params: `espinhos=${span}`,
        rule: span > 3 ? 'rule-spikes' : null,
        build: (map, c0) => {
          for (let c = c0; c < c0 + width; c++) ground(map, c, h);
          for (let c = c0 + 1; c < c0 + 1 + span; c++) map.set(c, h - 1, Tile.Spikes);
        },
      };
    }
    case 'pillar': {
      const tall = int(rng, 2, 4);
      const width = 3;
      if (width > room) return flat(Math.min(room, 3));
      return {
        kind,
        width,
        exitHeight: h,
        params: `pilar=${tall}`,
        rule: null,
        build: (map, c0) => {
          for (let c = c0; c < c0 + width; c++) ground(map, c, h);
          for (let r = h - tall; r < h; r++) map.set(c0 + 1, r, Tile.Stone);
        },
      };
    }
    case 'blocks': {
      const width = Math.min(room, int(rng, 4, 5));
      if (width < 4) return flat(Math.min(room, 3));
      const power = rng.next() < 0.12 ? ([Tile.ShieldBlock, Tile.JumpBlock, Tile.SpeedBlock, Tile.StarBlock] as const)[int(rng, 0, 3)] : Tile.CoinBlock;
      return {
        kind,
        width,
        exitHeight: h,
        params: power === Tile.CoinBlock ? 'caixote=moeda' : 'caixote=poder',
        rule: h - 4 < 1 ? 'rule-headroom' : null,
        build: (map, c0) => {
          for (let c = c0; c < c0 + width; c++) ground(map, c, h);
          map.set(c0 + 1, h - 4, Tile.Brick);
          map.set(c0 + 2, h - 4, power);
          map.set(c0 + 3, h - 4, Tile.Brick);
        },
      };
    }
    case 'enemies': {
      const width = Math.min(room, int(rng, 5, 6));
      if (width < 5) return flat(Math.min(room, 3));
      const pool: EnemyKind[] = d < 0.5 ? ['patroller', 'hopper', 'chaser'] : ['chaser', 'hopper', 'flyer', 'shooter', 'guardian'];
      const kindOf = pool[int(rng, 0, pool.length - 1)];
      return {
        kind,
        width,
        exitHeight: h,
        params: `inimigo=${kindOf}`,
        rule: null,
        build: (map, c0, spawns) => {
          for (let c = c0; c < c0 + width; c++) ground(map, c, h);
          spawns.push({ kind: kindOf, col: c0 + width - 2, row: kindOf === 'flyer' ? h - 3 : h - 1 });
        },
      };
    }
    case 'crumble': {
      const span = int(rng, 3, 6);
      const width = span + 2;
      if (width > room) return flat(Math.min(room, 3));
      return {
        kind,
        width,
        exitHeight: h,
        params: `ponte=${span}`,
        rule: null,
        build: (map, c0) => {
          for (let c = c0; c < c0 + span; c++) map.set(c, h, Tile.Crumble);
          for (let c = c0 + span; c < c0 + width; c++) ground(map, c, h);
        },
      };
    }
    default:
      return flat(Math.min(room, int(rng, 3, 6)));
  }
}
// #endregion

// #region snippet:generate-chunk
/**
 * Gera o chunk k de forma independente: a semente do chunk vem de
 * hash(semente, k, versão) e as alturas das fronteiras também, então
 * revisitar ou pular chunks produz exatamente o mesmo terreno.
 */
export function generateChunk(seed: number, index: number, maxAttempts = MAX_SEGMENT_ATTEMPTS): ChunkResult {
  const started = performance.now();
  const chunkSeed = hash32(seed, index, GENERATOR_VERSION);
  const rng = new Mulberry32(chunkSeed);
  const d = chunkDifficulty(index);
  const hIn = boundaryHeight(seed, index);
  const hOut = boundaryHeight(seed, index + 1);
  const map = new GridMap(CHUNK_COLS, CHUNK_ROWS);
  const spawns: Spawn[] = [];
  const segments: SegmentLog[] = [];
  let validationMs = 0;
  let fallbacks = 0;
  ground(map, 0, hIn);
  ground(map, 1, hIn);
  let col = 2;
  let h = hIn;

  const tryCandidate = (candidate: Candidate, attempt: number): boolean => {
    const log: SegmentLog = {
      kind: candidate.kind,
      c0: col,
      c1: col + candidate.width - 1,
      attempt,
      accepted: false,
      reason: candidate.rule,
      params: candidate.params,
      nodes: 0,
      simulations: 0,
    };
    segments.push(log);
    if (candidate.rule) return false;
    const trial = map.clone();
    const trialSpawns: Spawn[] = [];
    candidate.build(trial, col, trialSpawns);
    const end = col + candidate.width;
    // Da última coluna do segmento anterior até a última coluna deste: a composição
    // de segmentos validados assim é alcançável de ponta a ponta
    const t0 = performance.now();
    const graph = buildGraph([new CollisionWorld(trial)], { c0: Math.max(0, col - 2), c1: end - 1 });
    const from = nodeAt(graph, col - 1, h - 1);
    const to = nodeAt(graph, end - 1, candidate.exitHeight - 1);
    const ok = from !== undefined && to !== undefined && bfs(graph, from, to).path.length > 0;
    validationMs += performance.now() - t0;
    log.nodes = graph.nodes.length;
    log.simulations = graph.simulations;
    if (!ok) {
      log.reason = 'unreachable';
      return false;
    }
    // Copia exatamente o candidato validado
    log.accepted = true;
    for (let c = col; c < end; c++) for (let r = 0; r < CHUNK_ROWS; r++) map.set(c, r, trial.get(c, r));
    spawns.push(...trialSpawns);
    col = end;
    h = candidate.exitHeight;
    return true;
  };

  let first = index === 0;
  while (col < LAST_SEGMENT_COL) {
    const room = LAST_SEGMENT_COL - col;
    let placed = false;
    for (let attempt = 1; attempt <= maxAttempts && !placed; attempt++) {
      placed = tryCandidate(propose(rng, h, room, d, first), attempt);
    }
    if (!placed) {
      // Segmento seguro: chão plano na altura atual (sempre alcançável)
      fallbacks++;
      const width = Math.min(3, room);
      for (let c = col; c < col + width; c++) ground(map, c, h);
      segments.push({ kind: 'fallback', c0: col, c1: col + width - 1, attempt: 0, accepted: true, reason: null, params: `w=${width}`, nodes: 0, simulations: 0 });
      col += width;
    }
    first = false;
  }
  // Conector: rampa de no máximo 1 linha por coluna até a altura da próxima fronteira
  const c0 = col;
  for (; col < CHUNK_COLS; col++) {
    // Subir: 1 linha por coluna (5 colunas cobrem a diferença máxima de 3); descer: direto
    if (h > hOut) h--;
    else if (h < hOut) h = hOut;
    ground(map, col, h);
  }
  segments.push({ kind: 'connector', c0, c1: CHUNK_COLS - 1, attempt: 1, accepted: true, reason: null, params: `${hIn}→${hOut}`, nodes: 0, simulations: 0 });

  // Validação final do chunk inteiro: entrada → saída
  const t0 = performance.now();
  const graph = buildGraph([new CollisionWorld(map)], { c0: 0, c1: CHUNK_COLS - 1 });
  const entry = { col: 0, row: hIn - 1 };
  const exit = { col: CHUNK_COLS - 1, row: hOut - 1 };
  const from = nodeAt(graph, entry.col, entry.row);
  const to = nodeAt(graph, exit.col, exit.row);
  const search = from !== undefined ? bfs(graph, from, to) : { reachable: new Set<number>(), path: [] };
  validationMs += performance.now() - t0;
  const accepted = segments.filter((s) => s.accepted).length;
  return {
    index,
    seed: chunkSeed,
    difficulty: d,
    data: map.data,
    spawns,
    segments,
    accepted,
    rejected: segments.length - accepted,
    attempts: segments.filter((s) => s.kind !== 'connector' && s.kind !== 'fallback').length,
    fallbacks,
    entry,
    exit,
    graph,
    path: search.path,
    reachable: search.reachable,
    valid: search.path.length > 0,
    generationMs: performance.now() - started - validationMs,
    validationMs,
  };
}
// #endregion

// #region snippet:chunk-streaming
/**
 * Carrega os chunks em [k - CHUNKS_BEHIND, k + CHUNKS_AHEAD] em torno do
 * chunk do jogador e descarrega o resto: a memória fica limitada a
 * MAX_LOADED_CHUNKS chunks, por mais longe que o jogador vá.
 */
export class ChunkStreamer {
  readonly map = new ChunkedMap(CHUNK_ROWS);
  readonly chunks = new Map<number, ChunkResult>();
  generated = 0;
  unloadedTotal = 0;

  constructor(readonly seed: number) {}

  update(playerCol: number): { loaded: ChunkResult[]; unloaded: number[] } {
    const k = Math.max(0, Math.floor(playerCol / CHUNK_COLS));
    const min = Math.max(0, k - CHUNKS_BEHIND);
    const max = k + CHUNKS_AHEAD;
    const loaded: ChunkResult[] = [];
    const unloaded: number[] = [];
    for (const index of [...this.chunks.keys()]) {
      if (index >= min && index <= max) continue;
      this.chunks.delete(index);
      this.map.unload(index);
      unloaded.push(index);
      this.unloadedTotal++;
    }
    for (let index = min; index <= max; index++) {
      if (this.chunks.has(index)) continue;
      const chunk = generateChunk(this.seed, index);
      this.chunks.set(index, chunk);
      this.map.load(index, chunk.data.slice());
      this.generated++;
      loaded.push(chunk);
    }
    return { loaded, unloaded };
  }
}
// #endregion
