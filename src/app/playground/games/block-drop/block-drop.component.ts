import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { Direction } from '../../core/direction';
import { Rng, mathRng } from '../../core/random';
import { RecordsService } from '../../core/records.service';
import { DirectionPadComponent } from '../../shared/direction-pad.component';
import { GamePageComponent } from '../../shared/game-page.component';
import { GameStatsComponent, StatItem } from '../../shared/game-stats.component';
import { LoopGame } from '../../shared/loop-game';
import { localized, playgroundText } from '../../shared/playground-text';
import { ResultDialogComponent } from '../../shared/result-dialog.component';
import { SwipeDirective } from '../../shared/swipe.directive';
import { BLOCK_CONTENT, BLOCK_TEXT } from './block-drop.content';
import {
  BlockState,
  COLS,
  PREVIEW,
  PieceType,
  ROWS,
  createGame,
  gravityMs,
  hardDrop,
  hold,
  move,
  rotate,
  shapeOf,
  softDrop,
  tick,
} from './block-drop.logic';
import { CELL, PIECE_COLORS, drawBoard } from './block-drop.renderer';
import { SNIPPETS } from './block-drop.snippets';

const GAME = 'block-drop';
const SLOT = 'marathon';

@Component({
  selector: 'app-block-drop',
  imports: [GamePageComponent, GameStatsComponent, ResultDialogComponent, DirectionPadComponent, SwipeDirective],
  templateUrl: './block-drop.component.html',
  styleUrl: './block-drop.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlockDropComponent extends LoopGame implements AfterViewInit {
  private readonly records = inject(RecordsService);
  /** Substituível em testes */
  rng: Rng = mathRng;

  readonly content = BLOCK_CONTENT;
  readonly snippets = SNIPPETS;
  readonly t = localized(BLOCK_TEXT);
  readonly pg = playgroundText();
  readonly width = COLS * CELL;
  readonly height = ROWS * CELL;
  readonly colors = PIECE_COLORS;

  readonly state = signal<BlockState>(createGame(this.rng));
  readonly best = signal(this.records.best(GAME, SLOT)?.value ?? 0);
  readonly newRecord = signal(false);
  readonly showResult = signal(false);
  /** Mensagem curta para leitores de tela (linhas eliminadas) */
  readonly flash = signal('');

  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  protected readonly board = viewChild.required<ElementRef<HTMLElement>>('board');

  readonly next = computed(() => this.state().queue.slice(0, PREVIEW));
  readonly nextLabel = computed(() => `${this.t().next}: ${this.next().map((type) => this.pieceName(type)).join(', ')}`);

  readonly stats = computed<StatItem[]>(() => {
    const pg = this.pg();
    const s = this.state();
    return [
      { label: pg.stats.score, value: s.score },
      { label: pg.stats.best, value: this.best() },
      { label: pg.stats.level, value: s.level },
      { label: this.t().lines, value: s.lines },
    ];
  });

  readonly status = computed(() => {
    const t = this.t();
    if (this.flash()) return this.flash();
    switch (this.phase()) {
      case 'ready':
        return t.ready;
      case 'paused':
        return this.pg().pausedHint;
      case 'over':
        return t.over;
      default:
        return t.running;
    }
  });

  readonly padLabels = computed(() => ({ up: this.t().rotate, down: this.t().softDrop }));

  ngAfterViewInit(): void {
    this.render();
  }

  /** Mini grade 4×2 para pré-visualização (próximas e reserva) */
  preview(type: PieceType): boolean[][] {
    const shape = shapeOf(type, 0).filter((row) => row.some(Boolean));
    return shape.map((row) => row.map(Boolean));
  }

  pieceName(type: PieceType | null): string {
    return type ? this.t().pieceNames[type] : this.t().emptyHold;
  }

  onKeydown(event: KeyboardEvent): void {
    const actions: Record<string, () => void> = {
      ArrowLeft: () => this.act((s) => move(s, -1)),
      ArrowRight: () => this.act((s) => move(s, 1)),
      ArrowDown: () => this.act((s) => softDrop(s, this.rng)),
      ArrowUp: () => this.act((s) => rotate(s, 1)),
      x: () => this.act((s) => rotate(s, 1)),
      X: () => this.act((s) => rotate(s, 1)),
      z: () => this.act((s) => rotate(s, -1)),
      Z: () => this.act((s) => rotate(s, -1)),
      ' ': () => this.act((s) => hardDrop(s, this.rng)),
      c: () => this.act((s) => hold(s, this.rng)),
      C: () => this.act((s) => hold(s, this.rng)),
      Shift: () => this.act((s) => hold(s, this.rng)),
      p: () => this.togglePause(),
      P: () => this.togglePause(),
      Escape: () => this.pause(),
      Enter: () => (this.phase() === 'over' ? this.restart() : this.phase() !== 'running' && this.start()),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  }

  onPad(direction: Direction): void {
    if (direction === 'left') this.act((s) => move(s, -1));
    else if (direction === 'right') this.act((s) => move(s, 1));
    else if (direction === 'up') this.act((s) => rotate(s, 1));
    else this.act((s) => softDrop(s, this.rng));
  }

  onSwipe(direction: Direction): void {
    if (direction === 'down') this.act((s) => hardDrop(s, this.rng));
    else if (direction === 'up') this.act((s) => hold(s, this.rng));
    else this.onPad(direction);
  }

  rotateTap(): void {
    this.act((s) => rotate(s, 1));
  }

  hardDropButton(): void {
    this.act((s) => hardDrop(s, this.rng));
  }

  holdButton(): void {
    this.act((s) => hold(s, this.rng));
  }

  /** Aplica uma ação do jogador; a primeira ação também inicia a partida */
  private act(action: (state: BlockState) => BlockState): void {
    if (this.phase() === 'over') return;
    if (this.phase() !== 'running') {
      this.start();
      return;
    }
    this.apply(action(this.state()));
    this.loop.markDirty();
  }

  protected interval(): number {
    return gravityMs(this.state().level);
  }

  protected resetState(): void {
    this.showResult.set(false);
    this.newRecord.set(false);
    this.flash.set('');
    this.best.set(this.records.best(GAME, SLOT)?.value ?? 0);
    this.state.set(createGame(this.rng));
  }

  protected update(): void {
    this.apply(tick(this.state(), this.rng));
  }

  protected render(): void {
    const canvas = this.canvas()?.nativeElement;
    if (canvas) drawBoard(canvas, this.state(), this.a11y.highContrast());
  }

  private apply(next: BlockState): void {
    const cleared = next.lines - this.state().lines;
    this.state.set(next);
    if (cleared > 0) this.flash.set(this.t().cleared(cleared));
    else if (this.flash()) this.flash.set('');
    if (next.over) this.finish();
  }

  private finish(): void {
    this.end();
    const state = this.state();
    this.records.recordGame(GAME, false, SLOT);
    if (state.score > 0 && this.records.submit(GAME, SLOT, state.score, 'max')) {
      this.newRecord.set(true);
      this.best.set(state.score);
    }
    this.showResult.set(true);
  }
}
