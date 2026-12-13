import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { A11yPreferencesService } from '../../../a11y/a11y-preferences.service';
import { RecordsService } from '../../core/records.service';
import { Rng, mathRng } from '../../core/random';
import { LEVELS, Level } from '../../playground-strings';
import { GamePageComponent } from '../../shared/game-page.component';
import { GameStatsComponent, StatItem } from '../../shared/game-stats.component';
import { OptionPickerComponent, PickerOption } from '../../shared/option-picker.component';
import { localized, playgroundText } from '../../shared/playground-text';
import { ResultDialogComponent, ResultKind } from '../../shared/result-dialog.component';
import { TTT_CONTENT, TTT_TEXT } from './tic-tac-toe.content';
import { GameState, Mode, Player, Score, addResult, chooseMove, isOver, newGame, other, play } from './tic-tac-toe.logic';
import { SNIPPETS } from './tic-tac-toe.snippets';

const GAME = 'tic-tac-toe';
const MODES: readonly Mode[] = ['cpu', 'pvp'];
const HUMAN: Player = 'X';
const CPU: Player = 'O';

const isScore = (v: unknown): v is Score =>
  typeof v === 'object' && v !== null && ['X', 'O', 'draws'].every((k) => Number.isInteger((v as Record<string, unknown>)[k]));

@Component({
  selector: 'app-tic-tac-toe',
  imports: [GamePageComponent, OptionPickerComponent, GameStatsComponent, ResultDialogComponent],
  templateUrl: './tic-tac-toe.component.html',
  styleUrl: './tic-tac-toe.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TicTacToeComponent implements OnDestroy {
  private readonly records = inject(RecordsService);
  private readonly a11y = inject(A11yPreferencesService);
  /** Substituível em testes */
  rng: Rng = mathRng;

  readonly content = TTT_CONTENT;
  readonly snippets = SNIPPETS;
  readonly t = localized(TTT_TEXT);
  readonly pg = playgroundText();

  readonly mode = signal<Mode>(this.records.preference(GAME, 'mode', MODES, 'cpu'));
  readonly level = signal<Level>(this.records.preference(GAME, 'level', LEVELS, 'hard'));
  readonly state = signal<GameState>(newGame('X'));
  readonly score = signal<Score>(this.loadScore(this.mode()));
  readonly thinking = signal(false);
  readonly focusIndex = signal(4);
  /** Partida encerrada exibida no modal (os textos seguem o idioma atual) */
  readonly finished = signal<GameState | null>(null);

  private firstPlayer: Player = 'X';
  private cpuTimer: ReturnType<typeof setTimeout> | null = null;
  private resultTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly cells = viewChildren<ElementRef<HTMLButtonElement>>('cell');

  readonly modeOptions = computed<PickerOption<Mode>[]>(() =>
    MODES.map((value) => ({ value, label: this.t().modes[value] })),
  );
  readonly levelOptions = computed<PickerOption<Level>[]>(() =>
    LEVELS.map((value) => ({ value, label: this.pg().levels[value] })),
  );

  readonly status = computed(() => {
    const t = this.t();
    const state = this.state();
    if (state.winner) {
      if (this.mode() === 'pvp') return t.wins(state.winner.player);
      return state.winner.player === HUMAN ? t.youWin : t.cpuWins;
    }
    if (state.draw) return t.draw;
    if (this.thinking()) return t.thinking;
    return this.mode() === 'cpu' ? t.yourTurn : t.turn(state.turn);
  });

  readonly scoreItems = computed<StatItem[]>(() => {
    const t = this.t();
    const score = this.score();
    const cpu = this.mode() === 'cpu';
    return [
      { label: cpu ? t.you : t.player('X'), value: score.X },
      { label: cpu ? t.computer : t.player('O'), value: score.O },
      { label: t.draws, value: score.draws },
    ];
  });

  readonly result = computed<{ kind: ResultKind; heading: string; message: string } | null>(() => {
    const state = this.finished();
    if (!state) return null;
    const t = this.t();
    if (state.draw || !state.winner) return { kind: 'draw', heading: t.draw, message: t.drawMessage };
    const winner = state.winner.player;
    if (this.mode() === 'pvp') return { kind: 'win', heading: t.wins(winner), message: t.pvpMessage(winner) };
    return winner === HUMAN
      ? { kind: 'win', heading: t.youWin, message: t.winMessageCpu }
      : { kind: 'lose', heading: t.cpuWins, message: t.loseMessage };
  });

  readonly winCells = computed(() => new Set(this.state().winner?.line ?? []));

  cellLabel(index: number): string {
    return this.t().cell(Math.floor(index / 3) + 1, (index % 3) + 1, this.state().board[index]);
  }

  canPlay(index: number): boolean {
    const state = this.state();
    if (isOver(state) || this.thinking() || state.board[index] !== null) return false;
    return this.mode() === 'pvp' || state.turn === HUMAN;
  }

  onCell(index: number): void {
    if (!this.canPlay(index)) return;
    this.apply(play(this.state(), index));
  }

  setMode(mode: Mode): void {
    this.mode.set(mode);
    this.records.savePreference(GAME, 'mode', mode);
    this.score.set(this.loadScore(mode));
    this.firstPlayer = 'X';
    this.restart();
  }

  setLevel(level: Level): void {
    this.level.set(level);
    this.records.savePreference(GAME, 'level', level);
    this.restart();
  }

  /** Nova partida: quem começa alterna a cada partida */
  restart(alternate = false): void {
    this.clearTimers();
    this.finished.set(null);
    if (alternate) this.firstPlayer = other(this.firstPlayer);
    this.state.set(newGame(this.firstPlayer));
    this.focusIndex.set(4);
    this.scheduleCpu();
  }

  resetScore(): void {
    this.score.set({ X: 0, O: 0, draws: 0 });
    this.records.save(GAME, `score:${this.mode()}`, this.score());
  }

  onKeydown(event: KeyboardEvent): void {
    const index = this.focusIndex();
    const moves: Record<string, number> = { ArrowUp: -3, ArrowDown: 3, ArrowLeft: -1, ArrowRight: 1 };
    if (event.key in moves) {
      event.preventDefault();
      const delta = moves[event.key];
      const row = Math.floor(index / 3);
      let next = index + delta;
      if (Math.abs(delta) === 1) next = row * 3 + ((index % 3) + delta + 3) % 3; // circula na linha
      else next = (next + 9) % 9; // circula na coluna
      this.focusCell(next);
    } else if (/^[1-9]$/.test(event.key)) {
      event.preventDefault();
      const target = Number(event.key) - 1;
      this.focusCell(target);
      this.onCell(target);
    }
  }

  ngOnDestroy(): void {
    this.clearTimers();
  }

  private focusCell(index: number): void {
    this.focusIndex.set(index);
    this.cells()[index]?.nativeElement.focus();
  }

  private apply(next: GameState): void {
    this.state.set(next);
    if (isOver(next)) this.finish(next);
    else this.scheduleCpu();
  }

  private scheduleCpu(): void {
    const state = this.state();
    if (this.mode() !== 'cpu' || isOver(state) || state.turn !== CPU) return;
    this.thinking.set(true);
    this.cpuTimer = setTimeout(() => {
      this.cpuTimer = null;
      this.thinking.set(false);
      const current = this.state();
      this.apply(play(current, chooseMove(current.board, CPU, this.level(), this.rng)));
    }, this.a11y.reduceMotion() ? 150 : 450);
  }

  private finish(state: GameState): void {
    this.score.update((score) => addResult(score, state));
    this.records.save(GAME, `score:${this.mode()}`, this.score());
    this.records.recordGame(GAME, this.mode() === 'cpu' && state.winner?.player === HUMAN);
    // Pequena pausa para a combinação vencedora ficar visível antes do modal
    this.resultTimer = setTimeout(() => this.finished.set(state), this.a11y.reduceMotion() ? 200 : 900);
  }

  private loadScore(mode: Mode): Score {
    return this.records.load(GAME, `score:${mode}`, isScore, { X: 0, O: 0, draws: 0 });
  }

  private clearTimers(): void {
    if (this.cpuTimer !== null) clearTimeout(this.cpuTimer);
    if (this.resultTimer !== null) clearTimeout(this.resultTimer);
    this.cpuTimer = this.resultTimer = null;
    this.thinking.set(false);
  }
}
