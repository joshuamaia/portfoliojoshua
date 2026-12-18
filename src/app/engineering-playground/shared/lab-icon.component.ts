import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LabId } from '../lab.model';

/** Ilustrações próprias (SVG inline) de cada laboratório */
@Component({
  selector: 'app-lab-icon',
  template: `
    <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false">
      @switch (lab()) {
        @case ('algorithms') {
          <rect x="8" y="36" width="8" height="20" rx="2" class="li-soft" />
          <rect x="20" y="24" width="8" height="32" rx="2" class="li-a" />
          <rect x="32" y="30" width="8" height="26" rx="2" class="li-soft" />
          <rect x="44" y="12" width="8" height="44" rx="2" class="li-b" />
          <path d="M24 16c6-8 16-8 24-6" class="li-line" />
        }
        @case ('architecture') {
          <rect x="24" y="6" width="16" height="12" rx="3" class="li-a" />
          <rect x="6" y="44" width="16" height="12" rx="3" class="li-soft" />
          <rect x="24" y="44" width="16" height="12" rx="3" class="li-soft" />
          <rect x="42" y="44" width="16" height="12" rx="3" class="li-b" />
          <path d="M32 18v10M14 44V32h36v12M32 32v12" class="li-line" />
          <circle cx="23" cy="32" r="3" class="li-dot" />
        }
        @case ('sql') {
          <ellipse cx="32" cy="14" rx="20" ry="7" class="li-a" />
          <path d="M12 14v34c0 4 9 8 20 8s20-4 20-8V14" class="li-frame" />
          <path d="M12 31c0 4 9 8 20 8s20-4 20-8" class="li-frame" />
          <path d="M22 47h20" class="li-line" />
        }
        @case ('data-structures') {
          <circle cx="32" cy="12" r="7" class="li-a" />
          <circle cx="16" cy="34" r="7" class="li-soft" />
          <circle cx="48" cy="34" r="7" class="li-b" />
          <circle cx="8" cy="54" r="5" class="li-soft" />
          <circle cx="26" cy="54" r="5" class="li-soft" />
          <path d="M27 17l-7 11M37 17l7 11M13 40l-3 9M19 40l5 9" class="li-line" />
        }
        @case ('terminal') {
          <rect x="6" y="10" width="52" height="44" rx="6" class="li-frame" />
          <path d="M6 20h52" class="li-thin" />
          <path d="M16 30l8 6-8 6" class="li-stroke" />
          <path d="M30 44h14" class="li-stroke-b" />
          <circle cx="13" cy="15" r="1.8" class="li-dot" />
          <circle cx="19" cy="15" r="1.8" class="li-dot" />
        }
        @case ('challenges') {
          <path d="M32 6l7 14 15 2-11 11 3 15-14-7-14 7 3-15L10 22l15-2z" class="li-a" />
          <path d="M26 33l5 5 9-10" class="li-check" />
        }
        @case ('concurrency') {
          <path d="M6 14h52M6 32h52M6 50h52" class="li-thin" />
          <rect x="8" y="9" width="20" height="10" rx="3" class="li-a" />
          <rect x="30" y="27" width="16" height="10" rx="3" class="li-b" />
          <rect x="14" y="45" width="14" height="10" rx="3" class="li-a" />
          <rect x="34" y="45" width="20" height="10" rx="3" class="li-soft" />
          <path d="M29 4v56" class="li-line" stroke-dasharray="3 6" />
        }
        @case ('design-patterns') {
          <rect x="7" y="8" width="22" height="20" rx="4" class="li-a" />
          <rect x="35" y="36" width="22" height="20" rx="4" class="li-b" />
          <circle cx="46" cy="18" r="10" class="li-soft" />
          <path d="M18 36l11 20H7z" class="li-soft" />
          <path d="M29 18h7M46 28v8M18 28v8M24 46h11" class="li-line" />
        }
        @case ('debugging') {
          <circle cx="28" cy="28" r="20" class="li-frame" />
          <path d="M43 43l14 14" class="li-stroke" />
          <path d="M14 30h7l4-11 6 18 4-7h7" class="li-stroke-b" />
        }
        @case ('workflow') {
          <circle cx="9" cy="32" r="5" class="li-soft" />
          <path d="M14 32h6M38 26l6-8M38 38l6 8M58 18v28" class="li-line" />
          <path d="M30 20l12 12-12 12-12-12z" class="li-a" />
          <rect x="44" y="9" width="16" height="13" rx="3" class="li-b" />
          <rect x="44" y="42" width="16" height="13" rx="3" class="li-soft" />
        }
        @case ('security') {
          <path d="M32 5l21 8v17c0 14-9 23-21 29C20 53 11 44 11 30V13z" class="li-frame" />
          <rect x="22" y="29" width="20" height="16" rx="3" class="li-a" />
          <path d="M26 29v-5a6 6 0 0 1 12 0v5" class="li-stroke-b" />
        }
        @case ('performance') {
          <path d="M8 46a24 24 0 1 1 48 0" class="li-frame" />
          <path d="M32 46l12-17" class="li-stroke-b" />
          <circle cx="32" cy="46" r="5" class="li-a" />
          <path d="M8 56h48" class="li-line" />
        }
      }
    </svg>
  `,
  styles: `
    :host{display:inline-grid;place-items:center;width:64px;height:64px}
    svg{width:100%;height:100%;overflow:visible}
    .li-a{fill:var(--accent)}
    .li-b{fill:var(--accent-2)}
    .li-soft{fill:var(--surface-2);stroke:var(--border-strong);stroke-width:2}
    .li-frame{fill:var(--surface-2);stroke:var(--accent);stroke-width:3}
    .li-line,.li-thin,.li-stroke,.li-stroke-b,.li-check{fill:none;stroke-linecap:round;stroke-linejoin:round}
    .li-line{stroke:var(--text-soft);stroke-width:3}
    .li-thin{stroke:var(--border-strong);stroke-width:2}
    .li-stroke{stroke:var(--accent);stroke-width:4}
    .li-stroke-b{stroke:var(--accent-2);stroke-width:4}
    .li-check{stroke:var(--on-accent);stroke-width:4}
    .li-dot{fill:var(--accent-2)}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabIconComponent {
  readonly lab = input.required<LabId>();
}
