/*
 * Labirintos como matrizes bidimensionais. Cada layout é descrito pela metade
 * esquerda (10 colunas, a última é a coluna central) e espelhado, o que garante
 * simetria. Legenda:
 *   #  parede            .  caminho com dado (pastilha comum)
 *   o  núcleo de energia (pastilha especial)    espaço  caminho vazio
 *   T  túnel (borda que leva ao lado oposto)    P  início do jogador
 *   G  base das sentinelas  -  porta da base (só sentinelas passam)
 *   B  posição do bônus
 */

export interface Tile {
  x: number;
  y: number;
}

export type Cell = 'wall' | 'path' | 'door' | 'house';

/** 0 = nada, 1 = dado, 2 = núcleo de energia */
export type Pellet = 0 | 1 | 2;

export interface MazeLayout {
  id: string;
  rows: readonly string[];
}

function mirror(halves: readonly string[]): string[] {
  return halves.map((left) => left + [...left.slice(0, -1)].reverse().join(''));
}

export const LAYOUTS: readonly MazeLayout[] = [
  {
    id: 'circuit',
    rows: mirror([
      '##########',
      '#........#',
      '#o##.###.#',
      '#.........',
      '#.##.#.###',
      '#....#...#',
      '####.### #',
      '####.#    ',
      '####.# ##-',
      'T   .  #GG',
      '####.# ###',
      '####.#   B',
      '####.# ###',
      '#........#',
      '#.##.###.#',
      '#o.#.....P',
      '##.#.#.###',
      '#....#...#',
      '#.######.#',
      '#.........',
      '##########',
    ]),
  },
  {
    id: 'grid',
    rows: mirror([
      '##########',
      '#.....#...',
      '#.###.#.##',
      '#o#.......',
      '#.#.###.#.',
      '#.........',
      '###.#.####',
      '###.#.....',
      '###.#.###-',
      'T...#.#GGG',
      '###.#.####',
      '###.#....B',
      '###.#.####',
      '#.........',
      '#.#.#.###.',
      '#o..#....P',
      '##.##.#.##',
      '#.....#...',
      '#.#######.',
      '#.........',
      '##########',
    ]),
  },
  {
    id: 'twin-tunnels',
    rows: mirror([
      '##########',
      '#o..#.....',
      '#.#.#.###.',
      '#.#...#...',
      '#.###.#.##',
      'T.....#...',
      '####.##.##',
      '####......',
      '####.#.##-',
      '####.#.#GG',
      '####.#.###',
      '####.....B',
      '####.###.#',
      '#.........',
      '#.##.#.###',
      'T..#.#....',
      '#..#.###.#',
      '#o.......P',
      '#.###.#.##',
      '#.....#...',
      '##########',
    ]),
  },
];

// #region snippet:maze-graph
/**
 * Grade do labirinto e vizinhança entre casas. Os túneis ligam as bordas
 * esquerda e direita de uma mesma linha: o grafo é "cilíndrico" nessas linhas.
 */
export class Maze {
  readonly cols: number;
  readonly rows: number;
  readonly cells: readonly Cell[];
  readonly pellets: readonly Pellet[];
  readonly playerStart: Tile;
  readonly door: Tile;
  readonly houseTiles: readonly Tile[];
  readonly bonusTile: Tile;
  readonly tunnelRows: ReadonlySet<number>;

  constructor(readonly layout: MazeLayout) {
    const rows = layout.rows;
    this.rows = rows.length;
    this.cols = rows[0].length;
    const cells: Cell[] = [];
    const pellets: Pellet[] = [];
    const house: Tile[] = [];
    const tunnels = new Set<number>();
    let player: Tile | null = null;
    let door: Tile | null = null;
    let bonus: Tile | null = null;
    rows.forEach((line, y) => {
      if (line.length !== this.cols) throw new Error(`Linha ${y} do labirinto ${layout.id} com largura diferente`);
      [...line].forEach((char, x) => {
        cells.push(char === '#' ? 'wall' : char === '-' ? 'door' : char === 'G' ? 'house' : 'path');
        pellets.push(char === '.' ? 1 : char === 'o' ? 2 : 0);
        if (char === 'P') player = { x, y };
        if (char === '-') door = { x, y };
        if (char === 'B') bonus = { x, y };
        if (char === 'G') house.push({ x, y });
        if (char === 'T') tunnels.add(y);
      });
    });
    if (!player || !door || !bonus || !house.length) throw new Error(`Labirinto ${layout.id} incompleto`);
    this.cells = cells;
    this.pellets = pellets;
    this.playerStart = player;
    this.door = door;
    this.bonusTile = bonus;
    this.houseTiles = house;
    this.tunnelRows = tunnels;
  }

  index(x: number, y: number): number {
    return y * this.cols + x;
  }

  tileOf(index: number): Tile {
    return { x: index % this.cols, y: Math.floor(index / this.cols) };
  }

  /** Casa logo acima da porta: por onde as sentinelas entram e saem da base */
  get doorExit(): Tile {
    return { x: this.door.x, y: this.door.y - 1 };
  }

  cell(x: number, y: number): Cell {
    if (y < 0 || y >= this.rows) return 'wall';
    return this.cells[this.index(this.wrapX(x), y)];
  }

  /** Coluna após atravessar um túnel (só nas linhas com túnel) */
  wrapX(x: number): number {
    return (x + this.cols) % this.cols;
  }

  /** O jogador só anda em caminhos; sentinelas voltando ou saindo da base também usam porta e base */
  walkable(x: number, y: number, canUseHouse: boolean): boolean {
    if (y < 0 || y >= this.rows) return false;
    if ((x < 0 || x >= this.cols) && !this.tunnelRows.has(y)) return false;
    const cell = this.cell(x, y);
    return cell === 'path' || (canUseHouse && (cell === 'door' || cell === 'house'));
  }

  /** Vizinhos (cima, esquerda, baixo, direita) de uma casa, considerando túneis */
  neighbors(index: number, canUseHouse: boolean, out: number[] = []): number[] {
    out.length = 0;
    const x = index % this.cols;
    const y = (index - x) / this.cols;
    for (const [dx, dy] of NEIGHBOR_OFFSETS) {
      const nx = x + dx;
      const ny = y + dy;
      if (this.walkable(nx, ny, canUseHouse)) out.push(this.index(this.wrapX(nx), ny));
    }
    return out;
  }
}
// #endregion

/** Ordem fixa de vizinhos: deixa BFS e A* determinísticos (desempate previsível) */
export const NEIGHBOR_OFFSETS: readonly (readonly [number, number])[] = [
  [0, -1],
  [-1, 0],
  [0, 1],
  [1, 0],
];

// #region snippet:maze-validation
/**
 * Valida a conectividade com BFS a partir do início do jogador:
 * toda pastilha precisa ser alcançável, e a base precisa ser alcançável pelas sentinelas.
 */
export function validateMaze(maze: Maze): { unreachablePellets: number; houseReachable: boolean } {
  const reach = (canUseHouse: boolean) => {
    const seen = new Uint8Array(maze.cells.length);
    const start = maze.index(maze.playerStart.x, maze.playerStart.y);
    const queue = [start];
    seen[start] = 1;
    const buffer: number[] = [];
    for (let head = 0; head < queue.length; head++) {
      for (const next of maze.neighbors(queue[head], canUseHouse, buffer)) {
        if (!seen[next]) {
          seen[next] = 1;
          queue.push(next);
        }
      }
    }
    return seen;
  };
  const player = reach(false);
  const ghosts = reach(true);
  const unreachablePellets = maze.pellets.filter((p, i) => p !== 0 && !player[i]).length;
  const houseReachable = maze.houseTiles.every((t) => ghosts[maze.index(t.x, t.y)] === 1);
  return { unreachablePellets, houseReachable };
}
// #endregion

/** Casa caminhável mais próxima de um alvo qualquer (alvos podem cair em paredes ou fora do mapa) */
export function nearestWalkable(maze: Maze, target: Tile): Tile {
  const x = Math.max(0, Math.min(maze.cols - 1, Math.round(target.x)));
  const y = Math.max(0, Math.min(maze.rows - 1, Math.round(target.y)));
  if (maze.walkable(x, y, false)) return { x, y };
  // Busca em anéis de distância Manhattan crescente; desempate pela ordem de varredura
  for (let radius = 1; radius < maze.cols + maze.rows; radius++) {
    for (let dy = -radius; dy <= radius; dy++) {
      const dx = radius - Math.abs(dy);
      for (const sx of dx === 0 ? [0] : [-dx, dx]) {
        if (maze.walkable(x + sx, y + dy, false) && x + sx >= 0 && x + sx < maze.cols) return { x: x + sx, y: y + dy };
      }
    }
  }
  return maze.playerStart;
}
