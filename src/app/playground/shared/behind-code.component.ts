import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { I18nService } from '../../i18n/i18n.service';
import { highlight } from '../core/highlight';
import { BehindTheCode } from '../game.model';
import { playgroundText } from './playground-text';

/** "Por trás do código": explicação técnica e trechos reais da implementação */
@Component({
  selector: 'app-behind-code',
  templateUrl: './behind-code.component.html',
  styleUrl: './behind-code.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BehindCodeComponent {
  readonly i18n = inject(I18nService);
  readonly pg = playgroundText();
  readonly behind = input.required<BehindTheCode>();
  readonly snippets = input.required<Record<string, { file: string; code: string }>>();

  /** Trechos com tokens já destacados (calculados uma vez por entrada) */
  readonly code = computed(() =>
    this.behind()
      .snippets.filter((ref) => this.snippets()[ref.id])
      .map((ref) => {
        const snippet = this.snippets()[ref.id];
        return { id: ref.id, title: ref.title, file: snippet.file, tokens: highlight(snippet.code) };
      }),
  );
}
