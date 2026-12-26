import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { labText } from '../../shared/lab-text';
import { StepControlsComponent } from '../../shared/step-controls.component';
import { StepPlayer } from '../../shared/step-player';
import { AlgoInfoComponent } from './algo-info.component';
import { ALGORITHM_INFO, ALGORITHM_TEXT } from './algorithm.content';
import { formatMs } from './format';
import { SEARCH_ALGORITHMS, SearchAlgorithm, SearchRun, runSearch, timeSearch } from './search';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

interface SearchFrame {
  lo: number;
  hi: number;
  check: number;
  checked: Uint8Array;
  found: number | null;
  comparisons: number;
}

@Component({
  selector: 'app-search-panel',
  imports: [NumberValueDirective, StepControlsComponent, AlgoInfoComponent],
  templateUrl: './search-panel.component.html',
  styleUrl: './search-panel.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchPanelComponent {
  readonly i18n = inject(I18nService);
  readonly t = labText(ALGORITHM_TEXT);
  readonly algorithms = SEARCH_ALGORITHMS;
  readonly info = ALGORITHM_INFO;
  readonly formatMs = formatMs;

  readonly algorithm = signal<SearchAlgorithm>('linear');
  readonly size = signal(24);
  readonly raw = signal<number[]>([]);
  /** A busca binária trabalha sobre os mesmos valores ordenados */
  readonly values = computed(() => (this.algorithm() === 'binary' ? this.raw().slice().sort((a, b) => a - b) : this.raw()));
  readonly target = signal(0);
  readonly run = signal<SearchRun | null>(null);
  readonly timing = signal<{ ms: number; runs: number } | null>(null);
  readonly frame = signal<SearchFrame>(this.emptyFrame(0));
  readonly player = new StepPlayer((i) => this.apply(i), inject(DestroyRef));

  readonly result = computed(() => {
    const f = this.frame();
    if (f.found === null) return '';
    return f.found >= 0 ? this.t().found(f.found) : this.t().notFound;
  });

  constructor() {
    this.randomize();
  }

  /** Valores distintos de 1 a 99 (o alvo "ausente" nunca está no vetor) */
  randomize(): void {
    const pool = Array.from({ length: 99 }, (_, i) => i + 1);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    this.raw.set(pool.slice(0, this.size()));
    this.pickTarget(true);
  }

  pickTarget(present: boolean): void {
    const values = this.raw();
    if (present) this.target.set(values[Math.floor(Math.random() * values.length)]);
    else {
      const missing = Array.from({ length: 99 }, (_, i) => i + 1).filter((v) => !values.includes(v));
      this.target.set(missing[Math.floor(Math.random() * missing.length)] ?? 100);
    }
    this.prepare();
  }

  setTarget(v: number): void {
    if (!Number.isFinite(v)) return;
    this.target.set(Math.round(v));
    this.prepare();
  }

  setAlgorithm(a: SearchAlgorithm): void {
    this.algorithm.set(a);
    this.prepare();
  }

  setSize(n: number): void {
    this.size.set(Math.min(60, Math.max(5, Math.round(n) || 5)));
    this.randomize();
  }

  prepare(): void {
    const run = runSearch(this.algorithm(), this.values(), this.target());
    this.run.set(run);
    this.timing.set(timeSearch(this.algorithm(), this.values(), this.target()));
    this.frame.set(this.emptyFrame(this.values().length));
    this.player.load(run.steps.length);
  }

  private emptyFrame(n: number): SearchFrame {
    return { lo: 0, hi: n - 1, check: -1, checked: new Uint8Array(n), found: null, comparisons: 0 };
  }

  private apply(i: number): void {
    const step = this.run()!.steps[i];
    const f = this.frame();
    switch (step.t) {
      case 'range':
        this.frame.set({ ...f, lo: step.lo, hi: step.hi, check: -1 });
        break;
      case 'check': {
        const checked = f.checked.slice();
        checked[step.i] = 1;
        this.frame.set({ ...f, check: step.i, checked, comparisons: f.comparisons + 1 });
        break;
      }
      case 'done':
        this.frame.set({ ...f, check: -1, found: step.index });
        break;
    }
  }

  cellClass(i: number): string {
    const f = this.frame();
    if (f.found !== null && f.found === i) return 'sr-cell sr-found';
    if (f.check === i) return 'sr-cell sr-check';
    if (this.algorithm() === 'binary' && f.found === null && (i < f.lo || i > f.hi)) return 'sr-cell sr-out';
    if (f.checked[i]) return 'sr-cell sr-seen';
    return 'sr-cell';
  }
}
