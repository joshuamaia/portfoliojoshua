import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { Direction, keyToDirection } from '../../core/direction';
import { Rng, mathRng } from '../../core/random';
import { RecordsService } from '../../core/records.service';
import { LEVELS, Level } from '../../playground-strings';
import { DirectionPadComponent } from '../../shared/direction-pad.component';
import { GamePageComponent } from '../../shared/game-page.component';
import { GameStatsComponent, StatItem } from '../../shared/game-stats.component';
import { LoopGame } from '../../shared/loop-game';
import { OptionPickerComponent, PickerOption } from '../../shared/option-picker.component';
import { localized, playgroundText } from '../../shared/playground-text';
import { ResultDialogComponent } from '../../shared/result-dialog.component';
import { SwipeDirective } from '../../shared/swipe.directive';
import { SNAKE_CONTENT, SNAKE_TEXT } from './snake.content';
import { SPEED, SnakeState, createGame, queueDirection, step, tickInterval } from './snake.logic';
import { CELL, drawSnake } from './snake.renderer';
import { SNIPPETS } from './snake.snippets';

const GAME = 'snake';
const COLS = 20;
const ROWS = 20;

@Component({
  selector: 'app-snake',
  imports: [GamePageComponent, OptionPickerComponent, GameStatsComponent, ResultDialogComponent, DirectionPadComponent, SwipeDirective],
  templateUrl: './snake.component.html',
  styleUrl: './snake.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SnakeComponent extends LoopGame implements AfterViewInit {
  private readonly records = inject(RecordsService);
  /** Substituível em testes */
  rng: Rng = mathRng;

  readonly content = SNAKE_CONTENT;
  readonly snippets = SNIPPETS;
  readonly t = localized(SNAKE_TEXT);
  readonly pg = playgroundText();
  readonly width = COLS * CELL;
  readonly height = ROWS * CELL;

  readonly level = signal<Level>(this.records.preference(GAME, 'level', LEVELS, 'medium'));
  readonly state = signal<SnakeState>(createGame(COLS, ROWS, this.rng));
  readonly best = signal(this.records.best(GAME, this.level())?.value ?? 0);
  readonly newRecord = signal(false);
  readonly showResult = signal(false);

  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  protected readonly board = viewChild.required<ElementRef<HTMLElement>>('board');

  readonly levelOptions = computed<PickerOption<Level>[]>(() =>
    LEVELS.map((value) => ({ value, label: this.pg().levels[value] })),
  );

  readonly stats = computed<StatItem[]>(() => {
    const pg = this.pg();
    const state = this.state();
    const speed = SPEED[this.level()];
    const percent = Math.round(((speed.start - tickInterval(this.level(), state.eaten)) / (speed.start - speed.min)) * 100);
    return [
      { label: pg.stats.score, value: state.score },
      { label: pg.stats.best, value: this.best() },
      { label: this.t().length, value: state.snake.length },
      { label: this.t().speed, value: `${percent}%` },
    ];
  });

  readonly status = computed(() => {
    const t = this.t();
    switch (this.phase()) {
      case 'ready':
        return t.ready;
      case 'paused':
        return this.pg().pausedHint;
      case 'over':
        return this.state().won ? t.won : t.over;
      default:
        return t.running;
    }
  });

  ngAfterViewInit(): void {
    this.render();
  }

  setLevel(level: Level): void {
    this.level.set(level);
    this.records.savePreference(GAME, 'level', level);
    this.reset();
  }

  turn(direction: Direction): void {
    if (this.phase() === 'over') return;
    this.state.update((s) => queueDirection(s, direction));
    if (this.phase() !== 'running') this.start();
  }

  onKeydown(event: KeyboardEvent): void {
    const direction = keyToDirection(event.key);
    if (direction) {
      event.preventDefault();
      this.turn(direction);
    } else if (event.key === ' ' || event.key === 'p' || event.key === 'P') {
      event.preventDefault();
      this.togglePause();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (this.phase() === 'over') this.restart();
      else if (this.phase() !== 'running') this.start();
    }
  }

  protected interval(): number {
    return tickInterval(this.level(), this.state().eaten);
  }

  protected resetState(): void {
    this.showResult.set(false);
    this.newRecord.set(false);
    this.best.set(this.records.best(GAME, this.level())?.value ?? 0);
    this.state.set(createGame(COLS, ROWS, this.rng));
  }

  protected update(): void {
    const next = step(this.state(), this.rng, SPEED[this.level()].points);
    this.state.set(next);
    if (!next.alive || next.won) this.finish();
  }

  protected render(): void {
    const canvas = this.canvas()?.nativeElement;
    if (canvas) drawSnake(canvas, this.state());
  }

  private finish(): void {
    this.end();
    const state = this.state();
    this.records.recordGame(GAME, state.won, this.level());
    if (state.score > 0 && this.records.submit(GAME, this.level(), state.score, 'max')) {
      this.newRecord.set(true);
      this.best.set(state.score);
    }
    this.showResult.set(true);
  }
}
