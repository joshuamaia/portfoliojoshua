import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faBomb, faFlag } from '@fortawesome/free-solid-svg-icons';
import { Rng, mathRng } from '../../core/random';
import { RecordsService } from '../../core/records.service';
import { Stopwatch, formatTime } from '../../core/stopwatch';
import { LEVELS, Level } from '../../playground-strings';
import { GamePageComponent } from '../../shared/game-page.component';
import { GameStatsComponent, StatItem } from '../../shared/game-stats.component';
import { OptionPickerComponent, PickerOption } from '../../shared/option-picker.component';
import { localized, playgroundText } from '../../shared/playground-text';
import { ResultDialogComponent } from '../../shared/result-dialog.component';
import { MINES_CONTENT, MINES_TEXT } from './minesweeper.content';
import { CONFIGS, MinesState, createBoard, minesLeft, reveal, toggleFlag } from './minesweeper.logic';
import { SNIPPETS } from './minesweeper.snippets';

const GAME = 'minesweeper';
type TapMode = 'reveal' | 'flag';

@Component({
  selector: 'app-minesweeper',
  imports: [FontAwesomeModule, GamePageComponent, OptionPickerComponent, GameStatsComponent, ResultDialogComponent],
  templateUrl: './minesweeper.component.html',
  styleUrl: './minesweeper.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MinesweeperComponent implements OnDestroy {
  private readonly records = inject(RecordsService);
  /** Substituível em testes */
  rng: Rng = mathRng;

  readonly content = MINES_CONTENT;
  readonly snippets = SNIPPETS;
  readonly t = localized(MINES_TEXT);
  readonly pg = playgroundText();
  readonly icons = { flag: faFlag, mine: faBomb };

  readonly level = signal<Level>(this.records.preference(GAME, 'level', LEVELS, 'easy'));
  readonly state = signal<MinesState>(this.fresh(this.level()));
  readonly mode = signal<TapMode>('reveal');
  readonly focusIndex = signal(0);
  readonly watch = new Stopwatch();
  readonly best = signal(this.records.best(GAME, this.level())?.value ?? null);
  readonly newRecord = signal(false);
  readonly showResult = signal(false);
  private readonly grid = viewChild.required<ElementRef<HTMLElement>>('grid');

  readonly levelOptions = computed<PickerOption<Level>[]>(() =>
    LEVELS.map((value) => ({ value, label: this.pg().levels[value] })),
  );
  readonly modeOptions = computed<PickerOption<TapMode>[]>(() => [
    { value: 'reveal', label: this.t().modes.reveal },
    { value: 'flag', label: this.t().modes.flag },
  ]);

  readonly stats = computed<StatItem[]>(() => {
    const best = this.best();
    return [
      { label: this.t().minesLeft, value: minesLeft(this.state()) },
      { label: this.pg().stats.time, value: formatTime(this.watch.elapsed()) },
      { label: this.pg().stats.best, value: best === null ? '—' : formatTime(best) },
    ];
  });

  readonly status = computed(() => {
    const t = this.t();
    const state = this.state();
    switch (state.status) {
      case 'ready':
        return t.ready;
      case 'won':
        return t.won;
      case 'lost':
        return t.lost;
      default:
        return t.playing(minesLeft(state));
    }
  });

  readonly resultMessage = computed(() =>
    this.state().status === 'won' ? this.t().winMessage(formatTime(this.watch.elapsed())) : this.t().loseMessage,
  );

  cellLabel(index: number): string {
    const t = this.t();
    const state = this.state();
    const cell = state.cells[index];
    let description = t.hidden;
    if (cell.flagged && !(cell.revealed && cell.mine)) description = t.flagged;
    else if (cell.revealed) description = cell.mine ? t.mine : cell.adjacent ? t.around(cell.adjacent) : t.empty;
    return t.cell(Math.floor(index / state.cols) + 1, (index % state.cols) + 1, description);
  }

  onCell(index: number): void {
    this.focusIndex.set(index);
    if (this.mode() === 'flag') this.flag(index);
    else this.apply(reveal(this.state(), index, this.rng));
  }

  onContextMenu(event: MouseEvent, index: number): void {
    event.preventDefault();
    this.focusIndex.set(index);
    this.flag(index);
  }

  onKeydown(event: KeyboardEvent): void {
    const { cols, rows } = this.state();
    const index = this.focusIndex();
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols };
    if (event.key in steps) {
      event.preventDefault();
      const row = Math.floor(index / cols);
      const col = index % cols;
      const next =
        event.key === 'ArrowLeft' ? row * cols + Math.max(0, col - 1)
        : event.key === 'ArrowRight' ? row * cols + Math.min(cols - 1, col + 1)
        : event.key === 'ArrowUp' ? Math.max(0, row - 1) * cols + col
        : Math.min(rows - 1, row + 1) * cols + col;
      this.focusCell(next);
    } else if (event.key === 'f' || event.key === 'F') {
      event.preventDefault();
      this.flag(index);
    }
  }

  setLevel(level: Level): void {
    this.level.set(level);
    this.records.savePreference(GAME, 'level', level);
    this.restart();
  }

  restart(): void {
    this.watch.reset();
    this.showResult.set(false);
    this.newRecord.set(false);
    this.best.set(this.records.best(GAME, this.level())?.value ?? null);
    this.state.set(this.fresh(this.level()));
    this.focusIndex.set(0);
  }

  ngOnDestroy(): void {
    this.watch.destroy();
  }

  private flag(index: number): void {
    this.state.set(toggleFlag(this.state(), index));
  }

  private focusCell(index: number): void {
    this.focusIndex.set(index);
    this.grid().nativeElement.querySelectorAll<HTMLButtonElement>('button')[index]?.focus();
  }

  private apply(next: MinesState): void {
    const previous = this.state().status;
    this.state.set(next);
    if (previous === 'ready' && next.status !== 'ready') this.watch.start();
    if (next.status === 'won' || next.status === 'lost') {
      if (previous === 'won' || previous === 'lost') return;
      this.watch.pause();
      const won = next.status === 'won';
      this.records.recordGame(GAME, won, this.level());
      if (won && this.records.submit(GAME, this.level(), this.watch.read(), 'min')) {
        this.newRecord.set(true);
        this.best.set(this.watch.read());
      }
      setTimeout(() => this.showResult.set(true), 500);
    }
  }

  private fresh(level: Level): MinesState {
    const { rows, cols, mines } = CONFIGS[level];
    return createBoard(rows, cols, mines);
  }
}
