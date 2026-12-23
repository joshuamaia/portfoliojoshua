import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { I18nService } from '../../i18n/i18n.service';
import { AiBadge } from '../ai-lab.model';
import { AI_BADGE_NAMES } from '../ai-strings';

/** Indicadores do tipo de processamento (texto + forma; a cor nunca é a única pista) */
@Component({
  selector: 'app-ai-badges',
  template: `
    <ul class="aib" [attr.aria-label]="label()">
      @for (b of badges(); track b) {
        <li [class]="'aib-item aib-' + b"><span class="aib-mark" aria-hidden="true">{{ marks[b] }}</span>{{ i18n.t(names[b]) }}</li>
      }
    </ul>
  `,
  styles: `
    .aib{display:flex;flex-wrap:wrap;gap:5px;margin:0;padding:0;list-style:none}
    .aib-item{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border:1px solid var(--border-strong);border-radius:999px;font-size:.72rem;color:var(--heading);background:var(--surface)}
    .aib-mark{font:700 .7rem var(--font-mono)}
    .aib-local{border-color:var(--accent-border)}
    .aib-real{border-color:var(--success)}
    .aib-simulation{border-style:dashed;border-color:var(--warning)}
    .aib-inference,.aib-inference-optional{border-color:var(--accent)}
    .aib-inference-optional{border-style:dotted}
    .aib-training{border-color:var(--success);border-width:2px}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiBadgesComponent {
  readonly i18n = inject(I18nService);
  readonly badges = input.required<readonly AiBadge[]>();
  readonly label = input('');
  readonly names = AI_BADGE_NAMES;
  readonly marks: Record<AiBadge, string> = { local: '⌂', real: '∑', simulation: '~', inference: '▶', 'inference-optional': '▷', training: '↻', 'zero-cost': '$0' };
}
