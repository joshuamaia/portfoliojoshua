import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { labText } from '../../shared/lab-text';
import { StepControlsComponent } from '../../shared/step-controls.component';
import { StepPlayer } from '../../shared/step-player';
import { AlgoInfoComponent } from './algo-info.component';
import { ALGORITHM_INFO, ALGORITHM_TEXT } from './algorithm.content';
import { formatMs } from './format';
import { Grid, HEAVY, PATH_ALGORITHMS, PathAlgorithm, PathResult, emptyGrid, findPath, generateMaze, randomWeights, timePath } from './grid';

export const TOOLS = ['wall', 'weight', 'start', 'end', 'erase'] as const;
export type Tool = (typeof TOOLS)[number];
const SIZES = { small: [15, 31], large: [21, 41] } as const;
type GridSize = keyof typeof SIZES;

/** Estado visual de cada célula durante a reprodução */
const VISITED = 1;
const PATH = 2;

@Component({
  selector: 'app-graph-panel',
  imports: [StepControlsComponent, AlgoInfoComponent],
  templateUrl: './graph-panel.component.html',
  styleUrl: './graph-panel.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GraphPanelComponent {
  readonly i18n = inject(I18nService);
  readonly t = labText(ALGORITHM_TEXT);
  readonly algorithms = PATH_ALGORITHMS;
  readonly tools = TOOLS;
  readonly sizes = Object.keys(SIZES) as GridSize[];
  readonly info = ALGORITHM_INFO;
  readonly heavy = HEAVY;
  readonly formatMs = formatMs;

  readonly algorithm = signal<PathAlgorithm>('astar');
  readonly tool = signal<Tool>('wall');
  readonly size = signal<GridSize>('small');
  readonly grid = signal<Grid>(emptyGrid(...SIZES.small));
  readonly start = signal(0);
  readonly end = signal(0);
  readonly result = signal<PathResult | null>(null);
  readonly timing = signal<{ ms: number; runs: number } | null>(null);
  readonly vis = signal<Uint8Array>(new Uint8Array(0));
  readonly visitedShown = signal(0);
  readonly cursor = signal(0);
  readonly cursorText = signal('');
  readonly status = signal('');
  readonly player = new StepPlayer((i) => this.apply(i), inject(DestroyRef), () => this.announce());

  readonly columns = computed(() => `repeat(${this.grid().cols}, minmax(0, 1fr))`);
  readonly cells = computed(() => {
    const g = this.grid();
    const v = this.vis();
    const s = this.start();
    const e = this.end();
    const cur = this.cursor();
    const out = new Array<string>(g.rows * g.cols);
    for (let i = 0; i < out.length; i++) {
      let c = i === s ? 'gp-c gp-start' : i === e ? 'gp-c gp-end' : g.walls[i] ? 'gp-c gp-wall' : v[i] === PATH ? 'gp-c gp-path' : v[i] === VISITED ? 'gp-c gp-visited' : 'gp-c';
      if (g.weights[i] > 1 && !g.walls[i]) c += ' gp-weight';
      if (i === cur) c += ' gp-cursor';
      out[i] = c;
    }
    return out;
  });

  private painting: { value: number; last: number } | null = null;

  constructor() {
    this.resize('small');
  }

  resize(size: GridSize): void {
    const [rows, cols] = SIZES[size];
    this.size.set(size);
    this.grid.set(emptyGrid(rows, cols));
    const mid = Math.floor(rows / 2);
    this.start.set(mid * cols + 3);
    this.end.set(mid * cols + cols - 4);
    this.cursor.set(this.start());
    this.prepare();
  }

  setAlgorithm(a: PathAlgorithm): void {
    this.algorithm.set(a);
    this.prepare();
  }

  maze(): void {
    const g = this.grid();
    this.grid.set({ ...g, walls: generateMaze(g.rows, g.cols, Math.random), weights: new Uint8Array(g.rows * g.cols).fill(1) });
    this.start.set(0);
    this.end.set(g.rows * g.cols - 1);
    this.prepare();
  }

  weights(): void {
    const g = this.grid();
    this.grid.set({ ...g, weights: randomWeights(g, Math.random) });
    this.prepare();
  }

  clear(): void {
    this.resize(this.size());
  }

  /** Executa o algoritmo de verdade sobre a grade atual e prepara a reprodução */
  prepare(): void {
    const g = this.grid();
    const result = findPath(this.algorithm(), g, this.start(), this.end());
    this.result.set(result);
    this.timing.set(timePath(this.algorithm(), g, this.start(), this.end()));
    this.vis.set(new Uint8Array(g.rows * g.cols));
    this.visitedShown.set(0);
    this.status.set('');
    this.player.load(result.visited.length + Math.max(0, result.path.length));
  }

  private apply(i: number): void {
    const r = this.result()!;
    const v = this.vis().slice();
    if (i < r.visited.length) {
      v[r.visited[i]] = VISITED;
      this.visitedShown.set(i + 1);
    } else v[r.path[i - r.visited.length]] = PATH;
    this.vis.set(v);
  }

  private announce(): void {
    const r = this.result()!;
    const t = this.t();
    this.status.set(r.path.length ? t.pathDone(r.visited.length, r.path.length - 1, r.cost ?? 0) : t.noPath);
  }

  // #region snippet:grid-edit
  /** Aplica a ferramenta a uma célula. O primeiro clique de um arraste decide se pinta ou apaga. */
  private paint(cell: number, value: number): void {
    const g = this.grid();
    const tool = this.tool();
    if (tool === 'start' || tool === 'end') {
      const other = tool === 'start' ? this.end() : this.start();
      if (g.walls[cell] || cell === other) return;
      (tool === 'start' ? this.start : this.end).set(cell);
      this.clearVisuals();
      return;
    }
    if (cell === this.start() || cell === this.end()) return;
    const walls = g.walls.slice();
    const weights = g.weights.slice();
    if (tool === 'wall') {
      walls[cell] = value;
      weights[cell] = 1;
    } else if (tool === 'weight') {
      if (walls[cell]) return;
      weights[cell] = value;
    } else {
      walls[cell] = 0;
      weights[cell] = 1;
    }
    this.grid.set({ ...g, walls, weights });
    this.clearVisuals();
  }

  private paintValue(cell: number): number {
    const g = this.grid();
    if (this.tool() === 'wall') return g.walls[cell] ? 0 : 1;
    if (this.tool() === 'weight') return g.weights[cell] > 1 ? 1 : HEAVY;
    return 0;
  }
  // #endregion

  private clearVisuals(): void {
    this.player.load(0);
    this.result.set(null);
    this.vis.set(new Uint8Array(this.grid().rows * this.grid().cols));
    this.status.set('');
  }

  onPointerDown(event: PointerEvent): void {
    const cell = this.cellAt(event);
    if (cell < 0) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.painting = { value: this.paintValue(cell), last: cell };
    this.cursor.set(cell);
    this.paint(cell, this.painting.value);
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.painting) return;
    const cell = this.cellAt(event);
    if (cell < 0 || cell === this.painting.last) return;
    this.painting.last = cell;
    this.paint(cell, this.painting.value);
  }

  onPointerUp(): void {
    if (!this.painting) return;
    this.painting = null;
    this.prepare();
  }

  /** Teclado: setas movem o cursor, Espaço/Enter aplicam a ferramenta */
  onKeydown(event: KeyboardEvent): void {
    const g = this.grid();
    const c = this.cursor();
    const moves: Record<string, number> = { ArrowUp: -g.cols, ArrowDown: g.cols, ArrowLeft: -1, ArrowRight: 1 };
    if (event.key in moves) {
      event.preventDefault();
      const next = c + moves[event.key];
      const sameRow = event.key === 'ArrowLeft' || event.key === 'ArrowRight' ? Math.floor(next / g.cols) === Math.floor(c / g.cols) : true;
      if (next >= 0 && next < g.rows * g.cols && sameRow) this.cursor.set(next);
      this.describeCursor();
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this.paint(c, this.paintValue(c));
      this.prepare();
      this.describeCursor();
    }
  }

  describeCursor(): void {
    const g = this.grid();
    const i = this.cursor();
    const k = this.t().cellKinds;
    const kind = i === this.start() ? k.start : i === this.end() ? k.end : g.walls[i] ? k.wall : g.weights[i] > 1 ? k.weight : k.empty;
    this.cursorText.set(this.t().cell(Math.floor(i / g.cols), i % g.cols, kind));
  }

  private cellAt(event: PointerEvent): number {
    const el = document.elementFromPoint(event.clientX, event.clientY);
    const attr = el instanceof HTMLElement ? el.dataset['i'] : undefined;
    return attr === undefined ? -1 : Number(attr);
  }
}
