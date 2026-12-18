import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { L } from '../../i18n/i18n';
import { I18nService } from '../../i18n/i18n.service';
import { JAVA_KEYWORDS, highlight } from '../../playground/core/highlight';

export interface CodeRef {
  id: string;
  title: L;
  /** Exemplo educacional em Java (palavras reservadas próprias) */
  java?: boolean;
}

/**
 * Trechos reais do código-fonte do laboratório (extraídos dos marcadores
 * "#region snippet:<id>" por scripts/generate-snippets.mjs), com destaque de sintaxe.
 */
@Component({
  selector: 'app-lab-code',
  template: `
    @for (s of items(); track s.id) {
      <figure class="lc-code">
        <figcaption>
          <span>{{ i18n.t(s.title) }}</span>
          <span class="lc-file">{{ s.file }}</span>
        </figcaption>
        <pre tabindex="0"><code>@for (token of s.tokens; track $index) {<span [class]="'tk-' + token.kind">{{ token.text }}</span>}</code></pre>
      </figure>
    }
  `,
  styles: `
    :host{display:grid;gap:14px;padding:0 20px 18px}
    .lc-code{margin:0;border:1px solid var(--border-strong);border-radius:var(--radius);overflow:hidden}
    figcaption{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;padding:10px 14px;background:var(--surface-2);border-bottom:1px solid var(--border);font-size:.88rem;color:var(--heading)}
    .lc-file{font:.75rem var(--font-mono);color:var(--text-soft);overflow-wrap:anywhere}
    pre{margin:0;padding:14px 16px;max-height:420px;overflow:auto;background:#0f1320;color:#e2e8f0;font:.82rem/1.6 var(--font-mono);tab-size:2}
    pre:focus-visible{outline:3px solid var(--accent);outline-offset:-3px}
    .tk-comment{color:#9aa5b8;font-style:italic}
    .tk-string{color:#a7f3d0}
    .tk-number{color:#fcd34d}
    .tk-keyword{color:#c4b5fd}
    .tk-type{color:#7dd3fc}
    .tk-function{color:#f9a8d4}
    :host-context(html[data-contrast='high']) pre{background:#000;color:#fff}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabCodeComponent {
  readonly i18n = inject(I18nService);
  readonly refs = input.required<readonly CodeRef[]>();
  readonly snippets = input.required<Record<string, { file: string; code: string }>>();

  readonly items = computed(() =>
    this.refs()
      .filter((r) => this.snippets()[r.id])
      .map((r) => ({ ...r, file: this.snippets()[r.id].file, tokens: highlight(this.snippets()[r.id].code, r.java ? JAVA_KEYWORDS : undefined) })),
  );
}
