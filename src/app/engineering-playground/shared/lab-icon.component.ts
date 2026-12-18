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
