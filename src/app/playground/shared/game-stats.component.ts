import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export interface StatItem {
  label: string;
  value: string | number;
}

/** Placar: lista de rótulos e valores (pontuação, tempo, recorde…) */
@Component({
  selector: 'app-game-stats',
  template: `
    <dl class="gs">
      @for (item of items(); track item.label) {
        <div class="gs-item">
          <dt>{{ item.label }}</dt>
          <dd>{{ item.value }}</dd>
        </div>
      }
    </dl>
  `,
  styles: `
    .gs {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(92px, 1fr));
      gap: 8px;
      margin: 0;
    }
    .gs-item {
      padding: 10px 12px;
      border-radius: 12px;
      background: var(--surface-2);
      border: 1px solid var(--border);
    }
    .gs dt {
      font: 500 0.7rem var(--font-mono);
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--text-soft);
    }
    .gs dd {
      margin: 2px 0 0;
      font-size: 1.2rem;
      font-weight: 750;
      color: var(--heading);
      font-variant-numeric: tabular-nums;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameStatsComponent {
  readonly items = input.required<StatItem[]>();
}
