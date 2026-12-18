import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CodeRef } from '../../shared/lab-code.component';
import { LabPageComponent } from '../../shared/lab-page.component';
import { LabStorageService, isOneOf } from '../../shared/lab-storage.service';
import { labText } from '../../shared/lab-text';
import { SNIPPETS } from './algorithm-lab.snippets';
import { ALGORITHM_GUIDE, ALGORITHM_TEXT } from './algorithm.content';
import { GraphPanelComponent } from './graph-panel.component';
import { SearchPanelComponent } from './search-panel.component';
import { SortingPanelComponent } from './sorting-panel.component';

const TABS = ['sorting', 'search', 'graphs'] as const;
type Tab = (typeof TABS)[number];

@Component({
  selector: 'app-algorithm-lab',
  imports: [LabPageComponent, SortingPanelComponent, SearchPanelComponent, GraphPanelComponent],
  template: `
    @let t = this.t();
    <app-lab-page lab="algorithms" [guide]="guide" [code]="code" [snippets]="snippets">
      <div class="lab-tabs" role="tablist" [attr.aria-label]="t.tabsLabel" (keydown)="onTabKey($event)">
        @for (tb of tabs; track tb) {
          <button
            type="button"
            role="tab"
            class="btn-x btn-ghost-x"
            [id]="'al-tab-' + tb"
            [class.lab-on]="tab() === tb"
            [attr.aria-selected]="tab() === tb"
            [attr.aria-controls]="'al-panel'"
            [attr.tabindex]="tab() === tb ? 0 : -1"
            (click)="select(tb)"
          >
            {{ t.tabs[tb] }}
          </button>
        }
      </div>
      <div id="al-panel" role="tabpanel" [attr.aria-labelledby]="'al-tab-' + tab()">
        @switch (tab()) {
          @case ('sorting') {
            <app-sorting-panel></app-sorting-panel>
          }
          @case ('search') {
            <app-search-panel></app-search-panel>
          }
          @case ('graphs') {
            <app-graph-panel></app-graph-panel>
          }
        }
      </div>
    </app-lab-page>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlgorithmLabComponent {
  private readonly storage = inject(LabStorageService);
  readonly t = labText(ALGORITHM_TEXT);
  readonly guide = ALGORITHM_GUIDE;
  readonly snippets = SNIPPETS;
  readonly tabs = TABS;
  readonly tab = signal<Tab>(this.storage.read('algorithms', 'tab', isOneOf(TABS), 'sorting'));
  readonly code: CodeRef[] = [
    { id: 'sort-ops', title: { pt: 'Operações instrumentadas', en: 'Instrumented operations' } },
    { id: 'bubble', title: { pt: 'Bubble Sort', en: 'Bubble Sort' } },
    { id: 'merge', title: { pt: 'Merge Sort', en: 'Merge Sort' } },
    { id: 'quick', title: { pt: 'Quick Sort', en: 'Quick Sort' } },
    { id: 'sort-replay', title: { pt: 'Reprodução dos passos', en: 'Replaying the steps' } },
    { id: 'linear-search', title: { pt: 'Busca linear', en: 'Linear search' } },
    { id: 'binary-search', title: { pt: 'Busca binária', en: 'Binary search' } },
    { id: 'bfs', title: { pt: 'BFS', en: 'BFS' } },
    { id: 'dfs', title: { pt: 'DFS', en: 'DFS' } },
    { id: 'dijkstra-astar', title: { pt: 'Dijkstra e A*', en: 'Dijkstra and A*' } },
    { id: 'maze', title: { pt: 'Geração de labirinto', en: 'Maze generation' } },
    { id: 'grid-edit', title: { pt: 'Edição da grade', en: 'Grid editing' } },
    { id: 'step-player', title: { pt: 'Reprodutor de passos', en: 'Step player' } },
  ];

  select(tab: Tab): void {
    this.tab.set(tab);
    this.storage.write('algorithms', 'tab', tab);
  }

  /** Setas, Home e End movem entre as abas (padrão WAI-ARIA de tabs) */
  onTabKey(event: KeyboardEvent): void {
    const i = TABS.indexOf(this.tab());
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const tab = TABS[(next + TABS.length) % TABS.length];
    this.select(tab);
    (event.currentTarget as HTMLElement).querySelector<HTMLElement>(`#al-tab-${tab}`)?.focus();
  }
}
