import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { labText } from '../../shared/lab-text';
import { ALGORITHM_INFO, ALGORITHM_TEXT, AlgorithmId } from './algorithm.content';

/** Complexidade, explicação e pseudocódigo do algoritmo selecionado */
@Component({
  selector: 'app-algo-info',
  template: `
    @let t = this.t();
    @let a = info();
    <h3 class="lab-h">{{ t.complexity }} · {{ i18n.t(a.name) }}</h3>
    <dl class="lab-stats">
      <div><dt>{{ t.best }}</dt><dd>{{ a.best }}</dd></div>
      <div><dt>{{ t.average }}</dt><dd>{{ a.average }}</dd></div>
      <div><dt>{{ t.worst }}</dt><dd>{{ a.worst }}</dd></div>
      <div><dt>{{ t.space }}</dt><dd>{{ a.space }}</dd></div>
      @if (a.stable !== undefined) {
        <div><dt>{{ t.stable }}</dt><dd>{{ a.stable ? t.yes : t.no }}</dd></div>
      }
    </dl>
    <h3 class="lab-h">{{ t.explanation }}</h3>
    <p class="ai-text">{{ i18n.t(a.explanation) }}</p>
    <h3 class="lab-h">{{ t.pseudocode }}</h3>
    <pre class="lab-code" tabindex="0" [attr.aria-label]="t.pseudocode">{{ i18n.t(a.pseudocode) }}</pre>
  `,
  styles: `
    :host{display:grid;gap:10px}
    .ai-text{margin:0;font-size:.9rem;line-height:1.55}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlgoInfoComponent {
  readonly i18n = inject(I18nService);
  readonly t = labText(ALGORITHM_TEXT);
  readonly algorithm = input.required<AlgorithmId>();
  readonly info = computed(() => ALGORITHM_INFO[this.algorithm()]);
}
