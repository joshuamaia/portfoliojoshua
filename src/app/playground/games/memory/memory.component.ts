import { ChangeDetectionStrategy, Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCode } from '@fortawesome/free-solid-svg-icons';
import { A11yPreferencesService } from '../../../a11y/a11y-preferences.service';
import { I18nService } from '../../../i18n/i18n.service';
import { Rng, mathRng } from '../../core/random';
import { RecordsService } from '../../core/records.service';
import { Stopwatch, formatTime } from '../../core/stopwatch';
import { LEVELS, Level } from '../../playground-strings';
import { GamePageComponent } from '../../shared/game-page.component';
import { GameStatsComponent, StatItem } from '../../shared/game-stats.component';
import { OptionPickerComponent, PickerOption } from '../../shared/option-picker.component';
import { localized, playgroundText } from '../../shared/playground-text';
import { ResultDialogComponent } from '../../shared/result-dialog.component';
import { MEMORY_CONTENT, MEMORY_TEXT, SYMBOLS } from './memory.content';
import { BOARDS, MemoryState, deal, flip, hideMismatch, isComplete, isLocked, score } from './memory.logic';
import { SNIPPETS } from './memory.snippets';

const GAME = 'memory';

type Announcement =
  | { type: 'start' }
  | { type: 'first' | 'match'; symbol: number }
  | { type: 'mismatch'; a: number; b: number }
  | { type: 'done' };

@Component({
  selector: 'app-memory',
  imports: [FontAwesomeModule, GamePageComponent, OptionPickerComponent, GameStatsComponent, ResultDialogComponent],
  templateUrl: './memory.component.html',
  styleUrl: './memory.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemoryComponent implements OnDestroy {
  private readonly records = inject(RecordsService);
  private readonly a11y = inject(A11yPreferencesService);
  readonly i18n = inject(I18nService);
  /** Substituível em testes */
  rng: Rng = mathRng;

  readonly content = MEMORY_CONTENT;
  readonly snippets = SNIPPETS;
  readonly symbols = SYMBOLS;
  readonly faCode = faCode;
  readonly t = localized(MEMORY_TEXT);
  readonly pg = playgroundText();

  readonly level = signal<Level>(this.records.preference(GAME, 'level', LEVELS, 'easy'));
  readonly state = signal<MemoryState>(deal(BOARDS[this.level()].pairs, this.rng, SYMBOLS.length));
  readonly watch = new Stopwatch();
  readonly best = signal(this.records.best(GAME, this.level())?.value ?? null);
  readonly finalScore = signal<number | null>(null);
  readonly newRecord = signal(false);
  readonly showResult = signal(false);
  private readonly announcement = signal<Announcement>({ type: 'start' });

  /** Descarta callbacks agendados de partidas anteriores */
  private generation = 0;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;

  readonly columns = computed(() => BOARDS[this.level()].columns);
  readonly locked = computed(() => isLocked(this.state()));

  readonly levelOptions = computed<PickerOption<Level>[]>(() =>
    LEVELS.map((value) => ({ value, label: `${this.pg().levels[value]} (${BOARDS[value].pairs})` })),
  );

  readonly stats = computed<StatItem[]>(() => {
    const pg = this.pg();
    const state = this.state();
    const best = this.best();
    return [
      { label: this.t().pairs, value: `${state.pairs}/${BOARDS[this.level()].pairs}` },
      { label: pg.stats.attempts, value: state.attempts },
      { label: pg.stats.time, value: formatTime(this.watch.elapsed()) },
      { label: pg.stats.best, value: best ?? '—' },
    ];
  });

  readonly message = computed(() => {
    const t = this.t();
    const a = this.announcement();
    switch (a.type) {
      case 'start':
        return t.start;
      case 'first':
        return t.first(this.symbolName(a.symbol));
      case 'match':
        return t.match(this.symbolName(a.symbol));
      case 'mismatch':
        return t.mismatch(this.symbolName(a.a), this.symbolName(a.b));
      case 'done':
        return t.done;
    }
  });

  readonly resultMessage = computed(() =>
    this.t().winMessage(this.state().attempts, formatTime(this.watch.elapsed()), this.finalScore() ?? 0),
  );

  symbolName(symbol: number): string {
    return this.i18n.t(SYMBOLS[symbol].name);
  }

  cardLabel(index: number): string {
    const card = this.state().cards[index];
    const visible = card.faceUp || card.matched;
    return this.t().card(index + 1, visible ? this.symbolName(card.symbol) : null, card.matched);
  }

  onCard(index: number): void {
    const before = this.state();
    const { state, result } = flip(before, index);
    if (result === 'ignored') return;
    if (!this.watch.running) this.watch.start();
    this.state.set(state);

    const symbol = state.cards[index].symbol;
    if (result === 'first') this.announcement.set({ type: 'first', symbol });
    else if (result === 'match') {
      this.announcement.set({ type: 'match', symbol });
      if (isComplete(state)) this.finish();
    } else if (result === 'mismatch') {
      this.announcement.set({ type: 'mismatch', a: state.cards[state.open[0]].symbol, b: symbol });
      const generation = this.generation;
      this.hideTimer = setTimeout(() => {
        if (generation !== this.generation) return;
        this.hideTimer = null;
        this.state.update(hideMismatch);
      }, this.a11y.reduceMotion() ? 700 : 1000);
    }
  }

  setLevel(level: Level): void {
    this.level.set(level);
    this.records.savePreference(GAME, 'level', level);
    this.restart();
  }

  restart(): void {
    this.generation++;
    if (this.hideTimer !== null) clearTimeout(this.hideTimer);
    this.hideTimer = null;
    this.watch.reset();
    this.showResult.set(false);
    this.finalScore.set(null);
    this.newRecord.set(false);
    this.best.set(this.records.best(GAME, this.level())?.value ?? null);
    this.state.set(deal(BOARDS[this.level()].pairs, this.rng, SYMBOLS.length));
    this.announcement.set({ type: 'start' });
  }

  ngOnDestroy(): void {
    this.generation++;
    if (this.hideTimer !== null) clearTimeout(this.hideTimer);
    this.watch.destroy();
  }

  private finish(): void {
    this.watch.pause();
    const state = this.state();
    const points = score(state.pairs, state.attempts, this.watch.read());
    this.finalScore.set(points);
    this.announcement.set({ type: 'done' });
    this.records.recordGame(GAME, true, this.level());
    const isRecord = this.records.submit(GAME, this.level(), points, 'max');
    this.newRecord.set(isRecord);
    if (isRecord) this.best.set(points);
    const generation = this.generation;
    setTimeout(() => generation === this.generation && this.showResult.set(true), this.a11y.reduceMotion() ? 100 : 600);
  }
}
