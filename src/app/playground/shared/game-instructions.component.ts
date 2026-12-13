import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { I18nService } from '../../i18n/i18n.service';
import { GameInstructions } from '../game.model';
import { playgroundText } from './playground-text';

/** "Como jogar": passos e tabela de controles (teclado, mouse e toque) */
@Component({
  selector: 'app-game-instructions',
  template: `
    @let pg = this.pg();
    <details class="pg-details" open>
      <summary>{{ pg.howToPlay }}</summary>
      <div class="pg-details-body">
        <ol class="pg-steps">
          @for (step of instructions().steps; track $index) {
            <li>{{ i18n.t(step) }}</li>
          }
        </ol>
        <table class="pg-controls">
          <caption>{{ pg.controlsLabel }}</caption>
          <thead>
            <tr>
              <th scope="col">{{ pg.keyLabel }}</th>
              <th scope="col">{{ pg.actionLabel }}</th>
            </tr>
          </thead>
          <tbody>
            @for (control of instructions().controls; track $index) {
              <tr>
                <td>{{ i18n.t(control.keys) }}</td>
                <td>{{ i18n.t(control.action) }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </details>
  `,
  styles: `
    .pg-steps {
      display: grid;
      gap: 6px;
      margin: 0 0 18px;
      padding-left: 22px;
    }
    .pg-controls {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.92rem;
    }
    .pg-controls caption {
      caption-side: top;
      padding: 0 0 8px;
      font: 500 0.75rem var(--font-mono);
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-soft);
    }
    .pg-controls th,
    .pg-controls td {
      padding: 8px 10px;
      border-top: 1px solid var(--border);
      text-align: left;
      vertical-align: top;
    }
    .pg-controls th {
      color: var(--heading);
      font-weight: 650;
    }
    .pg-controls td:first-child {
      font-family: var(--font-mono);
      font-size: 0.85rem;
      color: var(--heading);
      width: 40%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameInstructionsComponent {
  readonly i18n = inject(I18nService);
  readonly pg = playgroundText();
  readonly instructions = input.required<GameInstructions>();
}
