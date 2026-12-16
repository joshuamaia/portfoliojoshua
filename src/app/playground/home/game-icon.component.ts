import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { GameId } from '../game.model';

/** Ilustrações próprias (SVG inline, sem recursos externos) de cada jogo */
@Component({
  selector: 'app-game-icon',
  template: `
    <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false">
      @switch (game()) {
        @case ('tic-tac-toe') {
          <path d="M24 8v48M40 8v48M8 24h48M8 40h48" class="gi-line" />
          <path d="M12 12l8 8M20 12l-8 8" class="gi-a" />
          <circle cx="32" cy="32" r="5" class="gi-b" />
          <path d="M44 44l8 8M52 44l-8 8" class="gi-a" />
        }
        @case ('memory') {
          <rect x="8" y="10" width="20" height="26" rx="4" class="gi-fill-a" />
          <rect x="36" y="10" width="20" height="26" rx="4" class="gi-card" />
          <rect x="8" y="40" width="20" height="16" rx="4" class="gi-card" />
          <rect x="36" y="40" width="20" height="16" rx="4" class="gi-fill-a" />
          <path d="M18 18l3 5h-6z" class="gi-on" />
          <path d="M46 44l3 5h-6z" class="gi-on" />
        }
        @case ('snake') {
          <path d="M10 46h18V22h16v20h10" class="gi-snake" />
          <circle cx="54" cy="42" r="2" class="gi-on-dark" />
          <circle cx="48" cy="14" r="5" class="gi-fill-b" />
        }
        @case ('number-merge') {
          <rect x="8" y="8" width="22" height="22" rx="5" class="gi-card" />
          <rect x="34" y="8" width="22" height="22" rx="5" class="gi-fill-b" />
          <rect x="8" y="34" width="22" height="22" rx="5" class="gi-fill-a" />
          <rect x="34" y="34" width="22" height="22" rx="5" class="gi-card" />
          <text x="45" y="24" class="gi-num">4</text>
          <text x="19" y="50" class="gi-num">8</text>
        }
        @case ('block-drop') {
          <path d="M8 56V40h16v-8h16v24z" class="gi-fill-a" />
          <path d="M40 56V40h16v16z" class="gi-fill-b" />
          <path d="M24 8h16v8h8v8H32v-8h-8z" class="gi-card" />
        }
        @case ('minesweeper') {
          <rect x="8" y="8" width="48" height="48" rx="6" class="gi-card" />
          <circle cx="30" cy="34" r="10" class="gi-fill-a" />
          <path d="M30 18v-4M30 54v-4M14 34h-4M50 34h-4M19 23l-3-3M41 45l3 3M41 23l3-3M19 45l-3 3" class="gi-a" />
          <path d="M44 12v14M44 12l9 4-9 4" class="gi-flag" />
        }
        @case ('sudoku') {
          <rect x="8" y="8" width="48" height="48" rx="4" class="gi-line" />
          <path d="M24 8v48M40 8v48M8 24h48M8 40h48" class="gi-thin" />
          <text x="16" y="21" class="gi-num">5</text>
          <text x="32" y="37" class="gi-num gi-num-a">3</text>
          <text x="48" y="53" class="gi-num">9</text>
        }
        @case ('cube') {
          <path d="M32 6l22 12v26L32 58 10 44V18z" class="gi-card" />
          <path d="M32 6l22 12-22 12-22-12z" class="gi-fill-a" />
          <path d="M32 30v28L10 44V18z" class="gi-fill-b" />
          <path d="M17.3 14l22 12M24.7 10l22 12M46.7 14l-22 12M39.3 10l-22 12M17.3 22.7v26M24.7 26.7v26M32 30l22-12M32 39.3l22-12M32 48.7l22-12M41.3 24.7v26M46.7 22v26" class="gi-thin" />
        }
        @case ('maze-chase') {
          <rect x=6 y=6 width=52 height=52 rx=6 class="gi-card" />
          <path d="M18 6v16M6 34h14M32 20v14h12M46 6v8M58 46H44v12M30 58V46" class="gi-line" />
          <path d="M12 52V40h12V28h14v-8h14" class="gi-path" />
          <circle cx="12" cy="52" r="4" class="gi-fill-a" />
          <rect x="47" y="15" width="10" height="10" rx="3" class="gi-fill-b" />
        }
        @case ('neural-flight') {
          <path d="M12 14L32 22M12 14L32 42M12 32L32 22M12 32L32 42M12 50L32 22M12 50L32 42M32 22L52 32M32 42L52 32" class="gi-thin" />
          <circle cx="12" cy="14" r="5" class="gi-card" />
          <circle cx="12" cy="32" r="5" class="gi-card" />
          <circle cx="12" cy="50" r="5" class="gi-card" />
          <circle cx="32" cy="22" r="5" class="gi-fill-b" />
          <circle cx="32" cy="42" r="5" class="gi-fill-b" />
          <path d="M44 26l14 6-14 6 4-6z" class="gi-fill-a" />
        }
        @case ('pixel-expedition') {
          <path d="M6 50h18v8H6zM34 50h24v8H34zM40 30h14v6H40z" class="gi-card" />
          <path d="M14 46c6-22 18-26 30-20" class="gi-path" />
          <rect x="9" y="34" width="10" height="12" rx="3" class="gi-fill-a" />
          <rect x="11" y="37" width="6" height="3" class="gi-on-dark" />
          <circle cx="47" cy="22" r="4" class="gi-fill-b" />
        }
        @case ('chess') {
          <path d="M8 8h12v12H8zM32 8h12v12H32zM20 20h12v12H20zM44 20h12v12H44zM8 32h12v12H8zM32 32h12v12H32zM20 44h12v12H20zM44 44h12v12H44z" class="gi-card" />
          <path d="M30 52h12M31.5 52l1.5-11h6l1.5 11M30 22h12v6H30z" class="gi-path" />
          <path d="M33 28h6v13h-6z" class="gi-fill-a" />
          <circle cx="18" cy="18" r="5" class="gi-fill-b" />
        }
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-grid;
      place-items: center;
      width: 64px;
      height: 64px;
      color: var(--accent);
    }
    svg {
      width: 100%;
      height: 100%;
      overflow: visible;
    }
    .gi-line,
    .gi-thin,
    .gi-a,
    .gi-b,
    .gi-snake,
    .gi-flag {
      fill: none;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .gi-line {
      stroke: var(--text-soft);
      stroke-width: 3;
    }
    .gi-thin {
      stroke: var(--border-strong);
      stroke-width: 1.5;
    }
    .gi-a {
      stroke: var(--accent);
      stroke-width: 4;
    }
    .gi-b {
      stroke: var(--accent-2);
      stroke-width: 4;
    }
    .gi-snake {
      stroke: var(--accent);
      stroke-width: 8;
    }
    .gi-path {
      fill: none;
      stroke: var(--accent);
      stroke-width: 3;
      stroke-dasharray: 4 4;
      stroke-linecap: round;
    }
    .gi-flag {
      stroke: var(--danger);
      stroke-width: 3;
    }
    .gi-card {
      fill: var(--surface-2);
      stroke: var(--border-strong);
      stroke-width: 2;
    }
    .gi-fill-a {
      fill: var(--accent);
    }
    .gi-fill-b {
      fill: var(--accent-2);
    }
    .gi-on {
      fill: var(--on-accent);
    }
    .gi-on-dark {
      fill: var(--surface);
    }
    .gi-num {
      font: 700 13px var(--font-mono);
      fill: var(--heading);
      text-anchor: middle;
    }
    .gi-num-a {
      fill: var(--accent);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameIconComponent {
  readonly game = input.required<GameId>();
}
