import { ChangeDetectionStrategy, Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { Direction, keyToDirection } from '../../core/direction';
import { Rng, mathRng } from '../../core/random';
import { RecordsService } from '../../core/records.service';
import { GamePageComponent } from '../../shared/game-page.component';
import { GameStatsComponent, StatItem } from '../../shared/game-stats.component';
import { localized, playgroundText } from '../../shared/playground-text';
import { ResultDialogComponent } from '../../shared/result-dialog.component';
import { SwipeDirective } from '../../shared/swipe.directive';
import { MERGE_CONTENT, MERGE_TEXT } from './number-merge.content';
import { MergeState, SIZE, maxTile, move, newGame, toGrid } from './number-merge.logic';
import { SNIPPETS } from './number-merge.snippets';

const GAME = 'number-merge';

/** Cores das peças 2, 4, 8 … 2048 e acima */
const TILE_COLORS: readonly [string, string][] = [
  ['#ede9fe', '#312e81'],
  ['#ddd6fe', '#312e81'],
  ['#c4b5fd', '#1e1b4b'],
  ['#a78bfa', '#1e1b4b'],
  ['#7c3aed', '#ffffff'],
  ['#6d28d9', '#ffffff'],
  ['#0369a1', '#ffffff'],
  ['#0e7490', '#ffffff'],
  ['#047857', '#ffffff'],
  ['#b45309', '#ffffff'],
  ['#be123c', '#ffffff'],
  ['#111827', '#ffffff'],
];
const SLOT = 'classic';

@Component({
  selector: 'app-number-merge',
  imports: [GamePageComponent, GameStatsComponent, ResultDialogComponent, SwipeDirective],
  templateUrl: './number-merge.component.html',
  styleUrl: './number-merge.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NumberMergeComponent implements OnDestroy {
  private readonly records = inject(RecordsService);
  /** Substituível em testes */
  rng: Rng = mathRng;

  readonly content = MERGE_CONTENT;
  readonly snippets = SNIPPETS;
  readonly t = localized(MERGE_TEXT);
  readonly pg = playgroundText();
  readonly cells = Array.from({ length: SIZE * SIZE }, (_, i) => i);

  readonly state = signal<MergeState>(newGame(this.rng));
  readonly previous = signal<MergeState | null>(null);
  readonly best = signal(this.records.best(GAME, SLOT)?.value ?? 0);
  readonly newRecord = signal(false);
  /** Modal: 'reached' (2048, pode continuar) ou 'over' */
  readonly dialog = signal<'reached' | 'over' | null>(null);
  readonly bumped = signal(false);
  private announcedReach = false;
  private consumedTimer: ReturnType<typeof setTimeout> | null = null;

  readonly stats = computed<StatItem[]>(() => {
    const pg = this.pg();
    const state = this.state();
    return [
      { label: pg.stats.score, value: state.score },
      { label: pg.stats.best, value: Math.max(this.best(), state.score) },
      { label: this.t().maxTile, value: maxTile(state.tiles) },
    ];
  });

  /** Descrição textual do tabuleiro para leitores de tela */
  readonly description = computed(() => {
    const t = this.t();
    return toGrid(this.state().tiles)
      .map((row, r) => t.row(r + 1, row.map((v) => (v ? String(v) : t.empty)).join(', ')))
      .join(' ');
  });

  readonly status = computed(() => this.t().status(this.state().score, maxTile(this.state().tiles)));

  /** Peças absorvidas (ainda deslizando) + peças atuais */
  readonly renderTiles = computed(() => {
    const state = this.state();
    return [...state.consumed.map((t) => ({ ...t, consumed: true })), ...state.tiles.map((t) => ({ ...t, consumed: false }))];
  });

  readonly dialogMessage = computed(() => {
    const t = this.t();
    const state = this.state();
    return this.dialog() === 'reached' ? t.reachedMessage : t.overMessage(state.score, maxTile(state.tiles));
  });

  tileStyle({ value, row, col }: { value: number; row: number; col: number }): Record<string, string> {
    // Paleta própria; cada par fundo/texto tem contraste ≥ 4,5:1
    const [background, color] = TILE_COLORS[Math.min(Math.log2(value) - 1, TILE_COLORS.length - 1)];
    return {
      '--r': String(row),
      '--c': String(col),
      background,
      color,
    };
  }

  onKeydown(event: KeyboardEvent): void {
    if ((event.key === 'z' && (event.ctrlKey || event.metaKey)) || event.key === 'u' || event.key === 'U') {
      event.preventDefault();
      this.undo();
      return;
    }
    const direction = keyToDirection(event.key);
    if (!direction) return;
    event.preventDefault();
    this.play(direction);
  }

  play(direction: Direction): void {
    const before = this.state();
    const { state, moved } = move(before, direction, this.rng);
    if (!moved) {
      this.bumped.set(true);
      setTimeout(() => this.bumped.set(false), 200);
      return;
    }
    this.previous.set(before);
    this.state.set(state);
    this.scheduleConsumedCleanup();

    if (state.score > this.best() && this.records.submit(GAME, SLOT, state.score, 'max')) {
      this.best.set(state.score);
      this.newRecord.set(true);
    }
    if (state.reached && !this.announcedReach) {
      this.announcedReach = true;
      this.dialog.set('reached');
    }
    if (state.over) {
      this.records.recordGame(GAME, state.reached, SLOT);
      this.dialog.set('over');
    }
  }

  undo(): void {
    const previous = this.previous();
    if (!previous || this.state().over) return;
    this.state.set({ ...previous, consumed: [] });
    this.previous.set(null);
  }

  restart(): void {
    this.state.set(newGame(this.rng));
    this.previous.set(null);
    this.dialog.set(null);
    this.newRecord.set(false);
    this.announcedReach = false;
  }

  ngOnDestroy(): void {
    if (this.consumedTimer !== null) clearTimeout(this.consumedTimer);
  }

  /** Remove as peças absorvidas depois que a animação de deslizar termina */
  private scheduleConsumedCleanup(): void {
    if (this.consumedTimer !== null) clearTimeout(this.consumedTimer);
    this.consumedTimer = setTimeout(() => {
      this.consumedTimer = null;
      this.state.update((s) => (s.consumed.length ? { ...s, consumed: [] } : s));
    }, 140);
  }
}
