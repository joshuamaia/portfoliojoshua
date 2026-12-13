import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { A11yPreferencesService } from '../../../a11y/a11y-preferences.service';
import { mathRng } from '../../core/random';
import { RecordsService } from '../../core/records.service';
import { Stopwatch, formatTime } from '../../core/stopwatch';
import { GamePageComponent } from '../../shared/game-page.component';
import { GameStatsComponent, StatItem } from '../../shared/game-stats.component';
import { localized, playgroundText } from '../../shared/playground-text';
import { ResultDialogComponent } from '../../shared/result-dialog.component';
import { CUBE_CONTENT, CUBE_TEXT } from './cube.content';
import {
  CubeState,
  FACES,
  Face,
  Layer,
  Move,
  SLICES,
  Turns,
  applyMove,
  applyMoves,
  facelets,
  formatMove,
  inverse,
  inverseSequence,
  isSolved,
  scramble,
  simplify,
  solvedCube,
  solvedFaces,
} from './cube.logic';
import type { CubeRenderer } from './cube.renderer';
import { SNIPPETS } from './cube.snippets';

const GAME = 'cube';
const SLOT = '3x3';

type Phase = 'idle' | 'scrambled' | 'solving' | 'solved' | 'demo' | 'demo-done';
type View = 'loading' | 'ready' | 'no-webgl' | 'error';

/** Detecta WebGL sem baixar o Three.js */
export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

@Component({
  selector: 'app-cube',
  imports: [GamePageComponent, GameStatsComponent, ResultDialogComponent],
  templateUrl: './cube.component.html',
  styleUrl: './cube.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CubeComponent implements OnDestroy {
  private readonly records = inject(RecordsService);
  private readonly a11y = inject(A11yPreferencesService);
  private readonly host = viewChild<ElementRef<HTMLElement>>('host');
  private renderer: CubeRenderer | null = null;
  /** Invalida demonstrações em andamento quando o cubo é reiniciado ou embaralhado */
  private generation = 0;
  private destroyed = false;

  readonly content = CUBE_CONTENT;
  readonly snippets = SNIPPETS;
  readonly t = localized(CUBE_TEXT);
  readonly pg = playgroundText();
  readonly faces = FACES;
  readonly slices = SLICES;
  readonly turns: Turns[] = [1, -1, 2];
  readonly netOrder: Face[] = ['U', 'L', 'F', 'R', 'B', 'D'];
  readonly nine = [0, 1, 2, 3, 4, 5, 6, 7, 8];

  readonly cube = signal<CubeState>(solvedCube());
  readonly phase = signal<Phase>('idle');
  readonly view = signal<View>('loading');
  readonly undoStack = signal<Move[]>([]);
  readonly redoStack = signal<Move[]>([]);
  /** Todos os movimentos aplicados desde o cubo resolvido (embaralhamento + jogadas) */
  readonly trail = signal<Move[]>([]);
  readonly scrambleMoves = signal<Move[]>([]);
  readonly lastMove = signal<string | null>(null);
  readonly assisted = signal(false);
  readonly watch = new Stopwatch();
  readonly best = signal(this.records.best(GAME, SLOT)?.value ?? null);
  readonly newRecord = signal(false);
  readonly showResult = signal(false);

  readonly stickers = computed(() => facelets(this.cube()));
  readonly solvedCount = computed(() => solvedFaces(this.cube()));
  readonly demoRunning = computed(() => this.phase() === 'demo');
  readonly canDemo = computed(() => !this.demoRunning() && simplify(this.trail()).length > 0);
  readonly scrambleText = computed(() => this.scrambleMoves().map(formatMove).join(' '));

  readonly stats = computed<StatItem[]>(() => {
    const pg = this.pg();
    const best = this.best();
    return [
      { label: pg.stats.time, value: formatTime(this.watch.elapsed()) },
      { label: this.t().moves, value: this.undoStack().length },
      { label: pg.stats.best, value: best === null ? '—' : formatTime(best) },
    ];
  });

  readonly status = computed(() => {
    const t = this.t();
    switch (this.phase()) {
      case 'scrambled':
        return t.scrambled;
      case 'solving':
        return t.solving;
      case 'solved':
        return t.solved;
      case 'demo':
        return t.demo;
      case 'demo-done':
        return t.demoDone;
      default:
        return t.idle;
    }
  });

  /** Resumo para leitores de tela: último movimento e faces resolvidas */
  readonly summary = computed(() => {
    const t = this.t();
    const last = this.lastMove();
    return (last ? t.lastMove(last) + '. ' : '') + t.faces(this.solvedCount());
  });

  readonly resultMessage = computed(() => this.t().winMessage(formatTime(this.watch.elapsed()), this.undoStack().length));

  constructor() {
    afterNextRender(() => this.initRenderer());
  }

  sticker(face: Face, index: number): string {
    return this.stickers()[FACES.indexOf(face) * 9 + index];
  }

  moveText(face: Layer, turns: Turns): string {
    return formatMove({ face, turns });
  }

  moveTitle(face: Layer, turns: Turns): string {
    return this.t().moveLabel(this.t().faceNames[face], turns);
  }

  /** Movimento do jogador (botão, teclado ou arrasto) */
  turn(move: Move): void {
    if (this.demoRunning()) return;
    this.undoStack.update((stack) => [...stack, move]);
    this.redoStack.set([]);
    this.play(move);
  }

  undo(): void {
    const stack = this.undoStack();
    if (!stack.length || this.demoRunning()) return;
    const move = stack[stack.length - 1];
    this.undoStack.set(stack.slice(0, -1));
    this.redoStack.update((redo) => [...redo, move]);
    this.play(inverse(move));
  }

  redo(): void {
    const redo = this.redoStack();
    if (!redo.length || this.demoRunning()) return;
    const move = redo[redo.length - 1];
    this.redoStack.set(redo.slice(0, -1));
    this.undoStack.update((stack) => [...stack, move]);
    this.play(move);
  }

  newScramble(): void {
    this.clear();
    const moves = scramble(mathRng);
    this.scrambleMoves.set(moves);
    this.trail.set(moves);
    this.cube.set(applyMoves(solvedCube(), moves));
    // A visualização anima o embaralhamento rapidamente; o estado lógico já está pronto
    moves.forEach((move) => this.renderer?.animate(move, 4));
    this.phase.set('scrambled');
  }

  reset(): void {
    this.clear();
    this.phase.set('idle');
  }

  resetView(): void {
    this.renderer?.resetView();
  }

  /** Demonstração didática: reproduz o inverso dos movimentos feitos desde o cubo resolvido */
  async demo(): Promise<void> {
    if (!this.canDemo()) return;
    const sequence = inverseSequence(this.trail());
    const generation = ++this.generation;
    this.assisted.set(true);
    this.watch.pause();
    this.phase.set('demo');
    for (const move of sequence) {
      this.cube.update((cube) => applyMove(cube, move));
      this.lastMove.set(formatMove(move));
      await (this.renderer ? this.renderer.animate(move, 0.8) : this.wait(this.a11y.reduceMotion() ? 0 : 250));
      if (generation !== this.generation) return;
    }
    this.trail.set([]);
    this.undoStack.set([]);
    this.redoStack.set([]);
    this.phase.set('demo-done');
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.altKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (event.ctrlKey) {
      if (key === 'z' && !event.shiftKey) this.undo();
      else if (key === 'y' || (key === 'z' && event.shiftKey)) this.redo();
      else return;
      event.preventDefault();
      return;
    }
    const face = key.toUpperCase() as Layer;
    if (key.length === 1 && (FACES.includes(face as Face) || SLICES.includes(face as (typeof SLICES)[number]))) {
      event.preventDefault();
      this.turn({ face, turns: event.shiftKey ? -1 : 1 });
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.generation++;
    this.watch.destroy();
    this.renderer?.dispose();
    this.renderer = null;
  }

  private play(move: Move): void {
    this.cube.update((cube) => applyMove(cube, move));
    this.trail.update((trail) => [...trail, move]);
    this.lastMove.set(formatMove(move));
    const animation = this.renderer?.animate(move) ?? Promise.resolve();

    if (this.phase() === 'scrambled') {
      this.phase.set('solving');
      this.watch.start();
    } else if (this.phase() === 'solved' || this.phase() === 'demo-done') {
      this.phase.set('idle');
    }

    if (isSolved(this.cube())) {
      this.trail.set([]);
      if (this.phase() === 'solving') this.finish(animation);
    }
  }

  private finish(animation: Promise<void>): void {
    this.watch.pause();
    this.phase.set('solved');
    this.records.recordGame(GAME, true, SLOT);
    if (!this.assisted() && this.records.submit(GAME, SLOT, this.watch.read(), 'min')) {
      this.newRecord.set(true);
      this.best.set(this.watch.read());
    }
    const generation = this.generation;
    // O diálogo aparece depois que a última camada termina de girar
    animation.then(() => {
      if (generation === this.generation && !this.destroyed) this.showResult.set(true);
    });
  }

  private clear(): void {
    this.generation++;
    this.watch.reset();
    this.cube.set(solvedCube());
    this.renderer?.reset(this.cube());
    this.undoStack.set([]);
    this.redoStack.set([]);
    this.trail.set([]);
    this.scrambleMoves.set([]);
    this.lastMove.set(null);
    this.assisted.set(false);
    this.newRecord.set(false);
    this.showResult.set(false);
  }

  private wait(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async initRenderer(): Promise<void> {
    const host = this.host()?.nativeElement;
    if (!host || !hasWebGL()) {
      this.view.set('no-webgl');
      return;
    }
    try {
      // Three.js só é baixado aqui (chunk separado)
      const { CubeRenderer } = await import('./cube.renderer');
      if (this.destroyed) return;
      this.renderer = new CubeRenderer(host, this.cube(), {
        onMove: (move) => this.turn(move),
        duration: () => (this.a11y.reduceMotion() ? 0 : 200),
      });
      this.view.set('ready');
    } catch {
      this.view.set('error');
    }
  }
}
