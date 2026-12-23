import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AiLabId } from '../ai-lab.model';

/** Ilustrações próprias (SVG inline) de cada laboratório de IA */
@Component({
  selector: 'app-ai-icon',
  template: `
    <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false">
      @switch (lab()) {
        @case ('tokenization') {
          <rect x="4" y="22" width="16" height="20" rx="4" class="ai-a" />
          <rect x="24" y="22" width="12" height="20" rx="4" class="ai-soft" />
          <rect x="40" y="22" width="20" height="20" rx="4" class="ai-b" />
          <path d="M8 52h48" class="ai-line" />
        }
        @case ('embeddings') {
          <path d="M8 56V8M8 56h48" class="ai-line" />
          <path d="M8 56L46 18M8 56l40 -10" class="ai-line" />
          <circle cx="46" cy="18" r="5" class="ai-a" />
          <circle cx="48" cy="46" r="5" class="ai-b" />
          <path d="M22 42a14 14 0 0 1 4 -8" class="ai-line" />
        }
        @case ('rag') {
          <rect x="4" y="10" width="18" height="24" rx="3" class="ai-soft" />
          <rect x="8" y="16" width="18" height="24" rx="3" class="ai-frame" />
          <path d="M30 28h8" class="ai-line" />
          <circle cx="50" cy="28" r="10" class="ai-a" />
          <path d="M14 48h36M14 56h24" class="ai-line" />
        }
        @case ('sampling') {
          <rect x="6" y="40" width="8" height="16" rx="2" class="ai-soft" />
          <rect x="18" y="16" width="8" height="40" rx="2" class="ai-a" />
          <rect x="30" y="28" width="8" height="28" rx="2" class="ai-b" />
          <rect x="42" y="44" width="8" height="12" rx="2" class="ai-soft" />
          <path d="M4 12c14 0 16 30 52 34" class="ai-line" />
        }
        @case ('agent') {
          <circle cx="32" cy="10" r="6" class="ai-a" />
          <circle cx="54" cy="32" r="6" class="ai-soft" />
          <circle cx="32" cy="54" r="6" class="ai-b" />
          <circle cx="10" cy="32" r="6" class="ai-soft" />
          <path d="M37 14l12 12M50 38L38 50M26 50L14 38M14 26l12 -12" class="ai-line" />
        }
        @case ('context-window') {
          <rect x="4" y="18" width="56" height="28" rx="5" class="ai-frame" />
          <rect x="8" y="22" width="14" height="20" rx="2" class="ai-a" />
          <rect x="24" y="22" width="18" height="20" rx="2" class="ai-soft" />
          <rect x="44" y="22" width="12" height="20" rx="2" class="ai-b" />
        }
      }
    </svg>
  `,
  styles: `
    :host{display:inline-grid;place-items:center;width:64px;height:64px}
    svg{width:100%;height:100%;overflow:visible}
    .ai-a{fill:var(--accent)}
    .ai-b{fill:var(--accent-2)}
    .ai-soft{fill:var(--surface-2);stroke:var(--border-strong);stroke-width:2}
    .ai-frame{fill:var(--surface-2);stroke:var(--accent);stroke-width:3}
    .ai-line{fill:none;stroke:var(--text-soft);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiIconComponent {
  readonly lab = input.required<AiLabId>();
}
