import { PHYSICS, TILE } from './pixel-expedition.config';
import { PLATFORM_TILES, ParsedLevel } from './pixel-expedition.level-format';
import { hazardAt } from './pixel-expedition.physics';
import { PlayerInput, createPlayer, stepPlayer } from './pixel-expedition.player';
import { CollisionWorld, GridMap, Solidity, TileMap } from './pixel-expedition.tilemap';
import { Tile, isHazardTile } from './pixel-expedition.tiles';

export type EdgeKind = 'walk' | 'fall' | 'jump';

export interface ReachNode {
  col: number;
  row: number;
}

export interface ReachEdge {
  to: number;
  kind: EdgeKind;
}

export interface ReachGraph {
  nodes: ReachNode[];
  adj: ReachEdge[][];
  /** Chave da célula (row * 100000 + col) → índice do nó */
  index: Map<number, number>;
  /** Trajetórias simuladas (física real) */
  simulations: number;
}

export interface GraphRegion {
  c0: number;
  c1: number;
}

const key = (col: number, row: number) => row * 100000 + col;
/** Duração do botão de pulo (ticks): pulos curtos, médios e completos */
const JUMP_HOLDS = [3, 8, 14, 40] as const;
const MAX_FLIGHT = 150;

/**
 * Célula em que o jogador cabe (vazia ou de passagem única, que não bloqueia o corpo)
 * e com chão firme ou de passagem única logo abaixo
 */
export function isStandable(world: CollisionWorld, col: number, row: number): boolean {
  if (world.solidity(col, row) === Solidity.Solid || isHazardTile(world.map.get(col, row))) return false;
  if (row + 1 >= world.map.rows) return false;
  return world.solidity(col, row + 1) !== Solidity.None;
}

// #region snippet:reachability-graph
/**
 * Grafo de navegação: nós são células onde o jogador fica de pé; arestas vêm de
 * trajetórias simuladas com a mesma física do jogo (andar, cair da borda, pulos
 * com 4 durações de botão, parado ou com impulso). Trajetórias que tocam
 * perigos ou caem do mapa são descartadas.
 *
 * Aproximações documentadas: vento e obstáculos temporizados (fogo) são
 * ignorados; blocos alternados são avaliados nas duas fases (o jogador pode
 * esperar a fase certa); plataformas móveis viram plataformas fixas ao longo
 * de todo o percurso; inimigos não bloqueiam (podem ser derrotados).
 */
export function buildGraph(worlds: readonly CollisionWorld[], region: GraphRegion): ReachGraph {
  const map = worlds[0].map;
  const graph: ReachGraph = { nodes: [], adj: [], index: new Map(), simulations: 0 };
  const standableIn: boolean[][] = [];
  for (let row = 0; row < map.rows; row++) {
    for (let col = region.c0; col <= region.c1; col++) {
      const flags = worlds.map((w) => isStandable(w, col, row));
      if (!flags.some(Boolean)) continue;
      graph.index.set(key(col, row), graph.nodes.length);
      graph.nodes.push({ col, row });
      graph.adj.push([]);
      standableIn.push(flags);
    }
  }
  graph.nodes.forEach((node, from) => {
    const edges = new Map<number, EdgeKind>();
    const add = (to: number | undefined, kind: EdgeKind) => {
      if (to === undefined || to === from) return;
      const current = edges.get(to);
      if (!current || (current !== 'walk' && kind === 'walk')) edges.set(to, kind);
    };
    worlds.forEach((world, w) => {
      if (!standableIn[from][w]) return;
      for (const dir of [-1, 1] as const) {
        const side = graph.index.get(key(node.col + dir, node.row));
        if (side !== undefined && standableIn[side][w]) add(side, 'walk');
        else if (world.solidity(node.col + dir, node.row) === Solidity.None) {
          for (const run of [false, true]) add(simulate(world, graph, node, dir, 0, run, region), 'fall');
        }
      }
      const ice = world.map.get(node.col, node.row + 1) === Tile.Ice;
      for (const dir of [-1, 0, 1] as const) {
        const runway = dir !== 0 && hasRunway(graph, node, dir, ice ? 3 : 1);
        for (const hold of JUMP_HOLDS) {
          add(simulate(world, graph, node, dir, hold, false, region), 'jump');
          if (runway) add(simulate(world, graph, node, dir, hold, true, region), 'jump');
        }
      }
    });
    for (const [to, kind] of edges) graph.adj[from].push({ to, kind });
  });
  graph.simulations = simulations;
  simulations = 0;
  return graph;
}
// #endregion

let simulations = 0;

function hasRunway(graph: ReachGraph, node: ReachNode, dir: number, cells: number): boolean {
  for (let i = 1; i <= cells; i++) if (!graph.index.has(key(node.col - dir * i, node.row))) return false;
  return true;
}

// #region snippet:trajectory-simulation
/** Simula um movimento a partir de um nó e devolve o nó de pouso (ou undefined) */
function simulate(
  world: CollisionWorld,
  graph: ReachGraph,
  node: ReachNode,
  dir: number,
  hold: number,
  run: boolean,
  region: GraphRegion,
): number | undefined {
  simulations++;
  const player = createPlayer(node.col * TILE + (TILE - 12) / 2, (node.row + 1) * TILE - 14);
  const b = player.body;
  b.onGround = true;
  b.ground = world.map.get(node.col, node.row + 1);
  if (run) b.vx = dir * PHYSICS.runSpeed;
  const input: PlayerInput = { left: dir < 0, right: dir > 0, jump: hold > 0, jumpPressed: hold > 0 };
  const start = graph.index.get(key(node.col, node.row));
  let grounded = 0;
  for (let tick = 0; tick < MAX_FLIGHT; tick++) {
    input.jump = tick < hold;
    input.jumpPressed = hold > 0 && tick === 0;
    stepPlayer(player, input, world);
    if (hazardAt(b, (c, r) => world.map.get(c, r)) || b.y > world.map.rows * TILE) return undefined;
    const col = Math.floor((b.x + b.w / 2) / TILE);
    if (col < region.c0 - 1 || col > region.c1 + 1) return undefined;
    if (!b.onGround) {
      grounded = 0;
      continue;
    }
    const landed = graph.index.get(key(col, Math.floor((b.y + b.h - 1) / TILE)));
    if (landed !== undefined && landed !== start && (hold > 0 || tick > 0)) return landed;
    if (++grounded > 40 || (hold > 0 && tick > 2 && landed === start)) return undefined;
  }
  return undefined;
}
// #endregion

export interface SearchResult {
  reachable: Set<number>;
  /** Caminho (índices de nós) do início ao objetivo; vazio se inalcançável */
  path: number[];
}

// #region snippet:reachability-bfs
/** BFS sobre o grafo de navegação: conjunto alcançável e caminho até o objetivo */
export function bfs(graph: ReachGraph, start: number, goal?: number): SearchResult {
  const parent = new Int32Array(graph.nodes.length).fill(-1);
  const reachable = new Set<number>([start]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const current = queue[head];
    if (current === goal) break;
    for (const edge of graph.adj[current]) {
      if (reachable.has(edge.to)) continue;
      reachable.add(edge.to);
      parent[edge.to] = current;
      queue.push(edge.to);
    }
  }
  const path: number[] = [];
  if (goal !== undefined && reachable.has(goal)) {
    for (let n = goal; n !== -1; n = n === start ? -1 : parent[n]) path.unshift(n);
  }
  return { reachable, path };
}
// #endregion

export function nodeAt(graph: ReachGraph, col: number, row: number): number | undefined {
  return graph.index.get(key(col, row));
}

export interface LevelReport {
  exitReachable: boolean;
  /** Pontos de controle alcançáveis / total */
  checkpoints: { reachable: number; total: number };
  /** A alavanca precisou ser acionada para chegar à saída */
  usedLever: boolean;
  nodes: number;
  reachableNodes: number;
  reachable: Set<number>;
  simulations: number;
  path: number[];
  graph: ReachGraph;
  ms: number;
}

/** Valida uma fase escrita à mão: do início à saída, considerando portas e alavancas em duas fases */
export function analyzeLevel(level: ParsedLevel): LevelReport {
  const started = performance.now();
  const base = validationMap(level);
  const region = { c0: 0, c1: base.cols - 1 };
  const worldsFor = (map: TileMap) =>
    [0, 1].map((phase) => {
      const w = new CollisionWorld(map);
      w.togglePhase = phase;
      return w;
    });
  const startNode = (g: ReachGraph) => nodeAt(g, level.start.col, level.start.row);
  let graph = buildGraph(worldsFor(base), region);
  let simulations = graph.simulations;
  const begin = startNode(graph);
  if (begin === undefined) throw new Error('Início não é uma posição de pé válida');
  let result = bfs(graph, begin);
  let usedLever = false;
  if (touches(graph, result.reachable, base, Tile.Lever) && !touches(graph, result.reachable, base, Tile.Exit)) {
    // Segunda fase: alavanca alcançada → portas abertas
    const open = base.clone();
    for (let i = 0; i < open.data.length; i++) if (open.data[i] === Tile.Door) open.data[i] = Tile.Empty;
    graph = buildGraph(worldsFor(open), region);
    simulations += graph.simulations;
    result = bfs(graph, startNode(graph)!);
    usedLever = true;
  }
  const exits = cellsOf(base, Tile.Exit).map(([c, r]) => nodeAt(graph, c, r)).filter((n): n is number => n !== undefined);
  const reachedExit = exits.find((n) => result.reachable.has(n));
  const checkpointNodes = cellsOf(base, Tile.Checkpoint).map(([c, r]) => nodeAt(graph, c, r));
  const path = reachedExit !== undefined ? bfs(graph, startNode(graph)!, reachedExit).path : [];
  return {
    exitReachable: reachedExit !== undefined,
    checkpoints: { reachable: checkpointNodes.filter((n) => n !== undefined && result.reachable.has(n)).length, total: checkpointNodes.length },
    usedLever,
    nodes: graph.nodes.length,
    reachableNodes: result.reachable.size,
    reachable: result.reachable,
    simulations,
    path,
    graph,
    ms: performance.now() - started,
  };
}

/** Mapa usado na validação: plataformas móveis viram plataformas fixas ao longo do percurso */
function validationMap(level: ParsedLevel): GridMap {
  const map = level.map.clone();
  for (const p of level.platforms) {
    const span = Math.round(p.range / TILE);
    if (p.axis === 'x') {
      for (let c = p.col - span; c < p.col + PLATFORM_TILES + span; c++) if (map.get(c, p.row) === Tile.Empty) map.set(c, p.row, Tile.OneWay);
    } else {
      for (let r = p.row - span; r <= p.row + span; r++)
        for (let c = p.col; c < p.col + PLATFORM_TILES; c++) if (map.get(c, r) === Tile.Empty) map.set(c, r, Tile.OneWay);
    }
  }
  return map;
}

function cellsOf(map: GridMap, tile: Tile): [number, number][] {
  const cells: [number, number][] = [];
  for (let i = 0; i < map.data.length; i++) if (map.data[i] === tile) cells.push([i % map.cols, Math.floor(i / map.cols)]);
  return cells;
}

function touches(graph: ReachGraph, reachable: Set<number>, map: TileMap, tile: Tile): boolean {
  for (const n of reachable) {
    const node = graph.nodes[n];
    if (map.get(node.col, node.row) === tile) return true;
  }
  return false;
}
