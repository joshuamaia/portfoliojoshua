import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowDown, faArrowLeft, faArrowRight, faArrowUp } from '@fortawesome/free-solid-svg-icons';
import { Direction } from '../core/direction';
import { playgroundText } from './playground-text';

/**
 * Botões direcionais para toque (também utilizáveis com mouse e teclado).
 * O conteúdo projetado ocupa o centro (ex.: girar peça, pausar).
 */
@Component({
  selector: 'app-direction-pad',
  imports: [FontAwesomeModule],
  template: `
    @let pad = pg().pad;
    <div class="dp" role="group" [attr.aria-label]="label() || pad.label">
      <button type="button" class="dp-btn dp-up" [attr.aria-label]="labels()['up'] ?? pad.up" (click)="move.emit('up')">
        <fa-icon [icon]="icons.up"></fa-icon>
      </button>
      <button type="button" class="dp-btn dp-left" [attr.aria-label]="labels()['left'] ?? pad.left" (click)="move.emit('left')">
        <fa-icon [icon]="icons.left"></fa-icon>
      </button>
      <div class="dp-center"><ng-content></ng-content></div>
      <button type="button" class="dp-btn dp-right" [attr.aria-label]="labels()['right'] ?? pad.right" (click)="move.emit('right')">
        <fa-icon [icon]="icons.right"></fa-icon>
      </button>
      <button type="button" class="dp-btn dp-down" [attr.aria-label]="labels()['down'] ?? pad.down" (click)="move.emit('down')">
        <fa-icon [icon]="icons.down"></fa-icon>
      </button>
    </div>
  `,
  styles: `
    .dp {
      display: grid;
      grid-template-columns: repeat(3, 56px);
      grid-template-rows: repeat(3, 56px);
      gap: 6px;
      justify-content: center;
      touch-action: manipulation;
      user-select: none;
    }
    .dp-btn {
      display: grid;
      place-items: center;
      border: 1px solid var(--border-strong);
      border-radius: 14px;
      background: var(--surface);
      color: var(--heading);
      font-size: 1.1rem;
      cursor: pointer;
      box-shadow: var(--shadow-sm);
    }
    .dp-btn:active {
      background: var(--accent-soft);
      color: var(--accent);
    }
    .dp-btn:focus-visible {
      outline: 3px solid var(--accent);
      outline-offset: 2px;
    }
    .dp-up {
      grid-area: 1 / 2;
    }
    .dp-left {
      grid-area: 2 / 1;
    }
    .dp-center {
      grid-area: 2 / 2;
      display: grid;
      place-items: center;
    }
    .dp-right {
      grid-area: 2 / 3;
    }
    .dp-down {
      grid-area: 3 / 2;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DirectionPadComponent {
  readonly pg = playgroundText();
  readonly label = input('');
  /** Rótulos acessíveis específicos do jogo (ex.: "Girar" no lugar de "Para cima") */
  readonly labels = input<Partial<Record<Direction, string>>>({});
  readonly move = output<Direction>();
  readonly icons = { up: faArrowUp, down: faArrowDown, left: faArrowLeft, right: faArrowRight };
}
