import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, computed, inject, signal, viewChild } from '@angular/core';
import { RecordsService } from '../../core/records.service';
import { Stopwatch, formatTime } from '../../core/stopwatch';
import { LEVELS, Level } from '../../playground-strings';
import { GamePageComponent } from '../../shared/game-page.component';
import { GameStatsComponent, StatItem } from '../../shared/game-stats.component';
import { OptionPickerComponent, PickerOption } from '../../shared/option-picker.component';
import { localized, playgroundText } from '../../shared/playground-text';
import { ResultDialogComponent } from '../../shared/result-dialog.component';
import { SUDOKU_CONTENT, SUDOKU_TEXT } from './sudoku.content';
import { SudokuGenerator } from './sudoku.generator';
import { box, col, row } from './sudoku.logic';
import {
  PlayState,
  conflictCells,
  enterDigit,
  erase,
  hint,
  isGiven,
  recordTime,
  remaining,
  restartPlay,
  revealSolution,
  startPlay,
  toggleNote,
} from './sudoku.play';
import { SNIPPETS } from './sudoku.snippets';

const GAME = 'sudoku';

@Component({
  selector: 'app-sudoku',
  imports: [GamePageComponent, OptionPickerComponent, GameStatsComponent, ResultDialogComponent],
  templateUrl: './sudoku.component.html',
  styleUrl: './sudoku.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SudokuComponent implements OnDestroy {
  private readonly records = inject(RecordsService);
  private readonly generator = new SudokuGenerator();

  readonly content = SUDOKU_CONTENT;
  readonly snippets = SNIPPETS;
  readonly t = localized(SUDOKU_TEXT);
  readonly pg = playgroundText();
  readonly digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  readonly cells = Array.from({ length: 81 }, (_, i) => i);

  readonly level = signal<Level>(this.records.preference(GAME, 'level', LEVELS, 'easy'));
  readonly play = signal<PlayState | null>(null);
  readonly loading = signal(true);
  readonly selected = signal<number>(0);
  readonly notesMode = signal(false);
  readonly watch = new Stopwatch();
  readonly best = signal(this.records.best(GAME, this.level())?.value ?? null);
  readonly newRecord = signal(false);
  readonly showResult = signal(false);
  private readonly grid = viewChild<ElementRef<HTMLElement>>('grid');

  readonly levelOptions = computed<PickerOption<Level>[]>(() =>
    LEVELS.map((value) => ({ value, label: this.pg().levels[value] })),
  );

  readonly conflicts = computed(() => {
    const play = this.play();
    return play ? conflictCells(play) : new Set<number>();
  });

  readonly left = computed(() => {
    const play = this.play();
    return play ? remaining(play) : Array(10).fill(9);
  });

  /** Valor da casa selecionada (para destacar números iguais) */
  readonly selectedValue = computed(() => this.play()?.values[this.selected()] ?? 0);

  readonly stats = computed<StatItem[]>(() => {
    const t = this.t();
    const play = this.play();
    const best = this.best();
    return [
      { label: this.pg().stats.time, value: formatTime(this.watch.elapsed()) },
      { label: t.errors, value: play?.errors ?? 0 },
      { label: t.hints, value: play?.hints ?? 0 },
      { label: this.pg().stats.best, value: best === null ? '—' : formatTime(best) },
    ];
  });

  readonly status = computed(() => {
    const t = this.t();
    const play = this.play();
    if (this.loading() || !play) return t.generating;
    if (play.won) return t.won;
    if (play.revealed) return t.revealed;
    return t.playing;
  });

  readonly resultMessage = computed(() => {
    const play = this.play();
    return play ? this.t().winMessage(formatTime(this.watch.elapsed()), play.errors, play.hints) : '';
  });

  constructor() {
    this.newPuzzle();
  }

  isGiven(index: number): boolean {
    const play = this.play();
    return !!play && isGiven(play, index);
  }

  isRelated(index: number): boolean {
    const s = this.selected();
    return index !== s && (row(index) === row(s) || col(index) === col(s) || box(index) === box(s));
  }

  isWrong(index: number): boolean {
    const play = this.play();
    return !!play && !isGiven(play, index) && play.values[index] !== 0 && play.values[index] !== play.puzzle.solution[index];
  }

  hasNote(index: number, digit: number): boolean {
    return ((this.play()?.notes[index] ?? 0) & (1 << (digit - 1))) !== 0;
  }

  cellLabel(index: number): string {
    const t = this.t();
    const play = this.play();
    if (!play) return '';
    const value = play.values[index];
    let state: string;
    if (value) state = isGiven(play, index) ? t.given(value) : t.value(value);
    else if (play.notes[index]) state = t.notesOf(this.digits.filter((d) => this.hasNote(index, d)).join(', '));
    else state = t.empty;
    if (this.conflicts().has(index)) state += t.conflict;
    else if (this.isWrong(index)) state += t.wrong;
    return t.cell(row(index) + 1, col(index) + 1, state);
  }

  select(index: number): void {
    this.selected.set(index);
  }

  input(digit: number): void {
    const play = this.play();
    if (!play) return;
    const index = this.selected();
    this.apply(this.notesMode() ? toggleNote(play, index, digit) : enterDigit(play, index, digit));
  }

  clear(): void {
    const play = this.play();
    if (play) this.apply(erase(play, this.selected()));
  }

  askHint(): void {
    const play = this.play();
    if (!play) return;
    const result = hint(play, this.selected());
    if (result.index !== null) this.selected.set(result.index);
    this.apply(result.state);
  }

  showSolution(): void {
    const play = this.play();
    if (!play || play.won) return;
    this.watch.pause();
    this.play.set(revealSolution(play));
  }

  restart(): void {
    const play = this.play();
    if (!play) return;
    this.watch.reset();
    this.showResult.set(false);
    this.newRecord.set(false);
    this.play.set(restartPlay(play));
    this.watch.start();
  }

  setLevel(level: Level): void {
    this.level.set(level);
    this.records.savePreference(GAME, 'level', level);
    this.newPuzzle();
  }

  async newPuzzle(): Promise<void> {
    this.loading.set(true);
    this.watch.reset();
    this.showResult.set(false);
    this.newRecord.set(false);
    this.best.set(this.records.best(GAME, this.level())?.value ?? null);
    const puzzle = await this.generator.generate(this.level());
    this.play.set(startPlay(puzzle));
    this.selected.set(puzzle.puzzle.indexOf(0));
    this.loading.set(false);
    this.watch.start();
  }

  onKeydown(event: KeyboardEvent): void {
    const index = this.selected();
    const moves: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (event.key in moves) {
      event.preventDefault();
      const [dr, dc] = moves[event.key];
      const next = ((row(index) + dr + 9) % 9) * 9 + ((col(index) + dc + 9) % 9);
      this.selected.set(next);
      this.grid()?.nativeElement.querySelectorAll<HTMLButtonElement>('.sd-cell')[next]?.focus();
    } else if (/^[1-9]$/.test(event.key)) {
      event.preventDefault();
      this.input(Number(event.key));
    } else if (['Backspace', 'Delete', '0'].includes(event.key)) {
      event.preventDefault();
      this.clear();
    } else if (event.key === 'n' || event.key === 'N') {
      event.preventDefault();
      this.notesMode.update((v) => !v);
    } else if (event.key === 'h' || event.key === 'H') {
      event.preventDefault();
      this.askHint();
    }
  }

  ngOnDestroy(): void {
    this.generator.destroy();
    this.watch.destroy();
  }

  private apply(next: PlayState): void {
    const before = this.play();
    this.play.set(next);
    if (next.won && !before?.won) {
      this.watch.pause();
      this.records.recordGame(GAME, true, this.level());
      const time = recordTime(this.watch.read(), next.hints);
      if (this.records.submit(GAME, this.level(), time, 'min')) {
        this.newRecord.set(true);
        this.best.set(time);
      }
      this.showResult.set(true);
    }
  }
}
