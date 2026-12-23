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
        @case ('local-llm') {
          <rect x="6" y="8" width="44" height="30" rx="6" class="ai-frame" />
          <path d="M14 38l-4 12 14 -12" class="ai-soft" />
          <path d="M14 20h28M14 28h18" class="ai-line" />
          <rect x="40" y="40" width="20" height="16" rx="3" class="ai-a" />
          <path d="M44 48h12" class="ai-line" />
        }
        @case ('attention') {
          <circle cx="10" cy="48" r="5" class="ai-soft" />
          <circle cx="26" cy="48" r="5" class="ai-a" />
          <circle cx="42" cy="48" r="5" class="ai-soft" />
          <circle cx="56" cy="48" r="5" class="ai-b" />
          <path d="M26 42C26 18 56 18 56 42M26 42C26 26 42 26 42 42M26 42C26 30 10 30 10 42" class="ai-line" />
        }
        @case ('prompt') {
          <rect x="6" y="8" width="52" height="48" rx="5" class="ai-soft" />
          <path d="M14 20l8 6 -8 6" class="ai-line" />
          <rect x="26" y="24" width="24" height="5" rx="2" class="ai-a" />
          <rect x="14" y="38" width="36" height="5" rx="2" class="ai-b" />
        }
        @case ('vector-search') {
          <circle cx="16" cy="40" r="4" class="ai-soft" />
          <circle cx="30" cy="16" r="4" class="ai-soft" />
          <circle cx="48" cy="44" r="4" class="ai-b" />
          <circle cx="40" cy="30" r="5" class="ai-a" />
          <circle cx="40" cy="30" r="14" class="ai-line" />
          <path d="M50 40l10 10" class="ai-line" />
        }
        @case ('neural-network') {
          <circle cx="10" cy="20" r="5" class="ai-a" />
          <circle cx="10" cy="44" r="5" class="ai-a" />
          <circle cx="32" cy="12" r="5" class="ai-soft" />
          <circle cx="32" cy="32" r="5" class="ai-soft" />
          <circle cx="32" cy="52" r="5" class="ai-soft" />
          <circle cx="54" cy="32" r="6" class="ai-b" />
          <path d="M15 20l12 -8M15 20l12 12M15 44l12 -12M15 44l12 8M37 12l12 18M37 32h11M37 52l12 -18" class="ai-line" />
        }
        @case ('pipeline') {
          <rect x="2" y="24" width="14" height="16" rx="3" class="ai-a" />
          <rect x="25" y="8" width="14" height="16" rx="3" class="ai-soft" />
          <rect x="25" y="40" width="14" height="16" rx="3" class="ai-soft" />
          <rect x="48" y="24" width="14" height="16" rx="3" class="ai-b" />
          <path d="M16 30l9 -12M16 34l9 12M39 16l9 12M39 48l9 -12" class="ai-line" />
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
