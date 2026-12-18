import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { labText } from '../../shared/lab-text';
import { StepControlsComponent } from '../../shared/step-controls.component';
import { StepPlayer } from '../../shared/step-player';
import { AlgoInfoComponent } from './algo-info.component';
import { ALGORITHM_INFO, ALGORITHM_TEXT } from './algorithm.content';
import { formatMs } from './format';
import { DATASETS, Dataset, SORT_ALGORITHMS, SortAlgorithm, SortRun, makeData, runSort, timeSort } from './sorting';

interface SortFrame {
  values: number[];
  sorted: Uint8Array;
  compare: readonly number[];
  move: readonly number[];
  pivot: number;
  comparisons: number;
  moves: number;
}

@Component({
  selector: 'app-sorting-panel',
  imports: [StepControlsComponent, AlgoInfoComponent],
  templateUrl: './sorting-panel.component.html',
  styleUrl: './sorting-panel.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SortingPanelComponent {
  readonly i18n = inject(I18nService);
  readonly t = labText(ALGORITHM_TEXT);
  readonly algorithms = SORT_ALGORITHMS;
  readonly datasets = DATASETS;
  readonly info = ALGORITHM_INFO;
  readonly formatMs = formatMs;

  readonly algorithm = signal<SortAlgorithm>('bubble');
  readonly size = signal(30);
  readonly dataset = signal<Dataset>('random');
  readonly data = signal<number[]>([]);
  readonly run = signal<SortRun | null>(null);
  readonly timing = signal<{ ms: number; runs: number } | null>(null);
  readonly frame = signal<SortFrame>(this.emptyFrame([]));
  readonly status = signal('');
  readonly player = new StepPlayer((i) => this.apply(i), inject(DestroyRef), () => this.announce());
  readonly max = computed(() => Math.max(1, ...this.frame().values));
  /** Descrição em texto do último passo (a cor das barras não é a única pista) */
  readonly stepText = computed(() => {
    const i = this.player.index();
    const run = this.run();
    if (!run || i === 0) return '';
    const s = run.steps[i - 1];
    const v = this.frame().values;
    const t = this.t();
    switch (s.t) {
      case 'compare':
        return t.stepCompare(s.i, s.j, v[s.i], v[s.j]);
      case 'swap':
        return t.stepSwap(s.i, s.j);
      case 'write':
        return t.stepWrite(s.i, s.v);
      case 'pivot':
        return t.stepPivot(s.i, v[s.i]);
      case 'sorted':
        return t.stepSorted(s.i);
    }
  });

  constructor() {
    this.randomize();
  }

  randomize(): void {
    this.data.set(makeData(this.dataset(), this.size(), Math.random));
    this.prepare();
  }

  setAlgorithm(a: SortAlgorithm): void {
    this.algorithm.set(a);
    this.prepare();
  }

  setSize(n: number): void {
    this.size.set(Math.min(100, Math.max(5, Math.round(n) || 5)));
    this.randomize();
  }

  setDataset(d: Dataset): void {
    this.dataset.set(d);
    this.randomize();
  }

  /** Executa o algoritmo de verdade (registrando os passos) e mede o tempo sem animação */
  prepare(): void {
    const run = runSort(this.algorithm(), this.data());
    this.run.set(run);
    this.timing.set(timeSort(this.algorithm(), this.data()));
    this.frame.set(this.emptyFrame(this.data()));
    this.status.set('');
    this.player.load(run.steps.length);
  }

  private emptyFrame(values: number[]): SortFrame {
    return { values: values.slice(), sorted: new Uint8Array(values.length), compare: [], move: [], pivot: -1, comparisons: 0, moves: 0 };
  }

  // #region snippet:sort-replay
  /** Reproduz o passo i sobre o estado visual (a ordenação em si já aconteceu em runSort) */
  private apply(i: number): void {
    const step = this.run()!.steps[i];
    const f = this.frame();
    const next: SortFrame = { ...f, compare: [], move: [] };
    switch (step.t) {
      case 'compare':
        next.compare = [step.i, step.j];
        next.comparisons++;
        break;
      case 'swap': {
        const values = f.values.slice();
        [values[step.i], values[step.j]] = [values[step.j], values[step.i]];
        next.values = values;
        next.move = [step.i, step.j];
        next.moves++;
        if (f.pivot === step.i) next.pivot = step.j;
        else if (f.pivot === step.j) next.pivot = step.i;
        break;
      }
      case 'write': {
        const values = f.values.slice();
        values[step.i] = step.v;
        next.values = values;
        next.move = [step.i];
        next.moves++;
        break;
      }
      case 'pivot':
        next.pivot = step.i;
        break;
      case 'sorted': {
        const sorted = f.sorted.slice();
        sorted[step.i] = 1;
        next.sorted = sorted;
        if (f.pivot === step.i) next.pivot = -1;
        break;
      }
    }
    this.frame.set(next);
  }
  // #endregion

  private announce(): void {
    const f = this.frame();
    this.frame.set({ ...f, compare: [], move: [], pivot: -1 });
    this.status.set(this.t().sortDone(f.comparisons, f.moves));
  }

  barClass(i: number): string {
    const f = this.frame();
    if (f.move.includes(i)) return 'sp-bar sp-move';
    if (f.compare.includes(i)) return 'sp-bar sp-compare';
    if (f.pivot === i) return 'sp-bar sp-pivot';
    if (f.sorted[i]) return 'sp-bar sp-sorted';
    return 'sp-bar';
  }
}
