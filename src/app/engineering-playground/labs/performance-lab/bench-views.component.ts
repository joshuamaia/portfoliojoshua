import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { visibleRange } from './perf.core';

/** Componentes Angular montados na área de teste pelos experimentos de interface */
export interface Row {
  id: number;
  name: string;
  value: number;
}

export const ROW_HEIGHT = 28;
export const VIEWPORT = 280;

@Component({
  selector: 'app-bench-full-list',
  template: `@for (r of rows(); track r.id) {<div class="bv-row"><span>{{ r.id }}</span><span>{{ r.name }}</span><span>{{ r.value }}</span></div>}`,
  styles: `:host{display:block}.bv-row{display:flex;justify-content:space-between;gap:8px;height:28px;padding:0 8px;font:13px/28px var(--font-mono)}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FullListComponent {
  readonly rows = signal<Row[]>([]);
}

// #region snippet:virtual-scroll
/** Virtual Scroll: um espaçador mantém a altura total, e só as linhas visíveis existem no DOM */
@Component({
  selector: 'app-bench-virtual-list',
  template: `
    <div [style.height.px]="rows().length * rowHeight">
      <div [style.transform]="'translateY(' + range().from * rowHeight + 'px)'">
        @for (r of visible(); track r.id) {<div class="bv-row"><span>{{ r.id }}</span><span>{{ r.name }}</span><span>{{ r.value }}</span></div>}
      </div>
    </div>
  `,
  styles: `:host{display:block}.bv-row{display:flex;justify-content:space-between;gap:8px;height:28px;padding:0 8px;font:13px/28px var(--font-mono)}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VirtualListComponent {
  readonly rowHeight = ROW_HEIGHT;
  readonly rows = signal<Row[]>([]);
  readonly scrollTop = signal(0);
  readonly range = computed(() => visibleRange(this.scrollTop(), VIEWPORT, ROW_HEIGHT, this.rows().length));
  readonly visible = computed(() => this.rows().slice(this.range().from, this.range().to));
}
// #endregion

// #region snippet:track
@Component({
  selector: 'app-bench-track-identity',
  template: `@for (r of rows(); track r) {<div class="bv-row"><span>{{ r.id }}</span><span>{{ r.name }}</span><span>{{ r.value }}</span></div>}`,
  styles: `:host{display:block}.bv-row{display:flex;justify-content:space-between;gap:8px;height:28px;padding:0 8px;font:13px/28px var(--font-mono)}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
/** Acompanha pelo objeto: se a API devolve objetos novos, tudo é recriado */
export class TrackObjectComponent {
  readonly rows = signal<Row[]>([]);
}

@Component({
  selector: 'app-bench-track-id',
  template: `@for (r of rows(); track r.id) {<div class="bv-row"><span>{{ r.id }}</span><span>{{ r.name }}</span><span>{{ r.value }}</span></div>}`,
  styles: `:host{display:block}.bv-row{display:flex;justify-content:space-between;gap:8px;height:28px;padding:0 8px;font:13px/28px var(--font-mono)}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
/** Acompanha pelo id: os elementos existentes são reaproveitados */
export class TrackIdComponent {
  readonly rows = signal<Row[]>([]);
}
// #endregion

/** Quantas vezes o template dos filhos foi avaliado */
export const checks = { count: 0 };

const work = (seed: number): number => {
  checks.count++;
  let x = seed;
  for (let i = 0; i < 40; i++) x = (x * 31 + 7) % 9973;
  return x;
};

// #region snippet:change-detection
@Component({
  selector: 'app-bench-eager-child',
  template: `<span>{{ compute() }}</span>`,
  changeDetection: ChangeDetectionStrategy.Eager, // verificado em todo ciclo
})
export class EagerChildComponent {
  compute(): number {
    return work(1);
  }
}

@Component({
  selector: 'app-bench-onpush-child',
  template: `<span>{{ compute() }}</span>`,
  changeDetection: ChangeDetectionStrategy.OnPush, // só quando uma entrada ou signal muda
})
export class OnPushChildComponent {
  compute(): number {
    return work(1);
  }
}
// #endregion

@Component({
  selector: 'app-bench-eager-parent',
  imports: [EagerChildComponent],
  template: `<b>{{ tick() }}</b>@for (i of items(); track i) {<app-bench-eager-child></app-bench-eager-child>}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EagerParentComponent {
  readonly items = signal<number[]>([]);
  readonly tick = signal(0);
}

@Component({
  selector: 'app-bench-onpush-parent',
  imports: [OnPushChildComponent],
  template: `<b>{{ tick() }}</b>@for (i of items(); track i) {<app-bench-onpush-child></app-bench-onpush-child>}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OnPushParentComponent {
  readonly items = signal<number[]>([]);
  readonly tick = signal(0);
}
