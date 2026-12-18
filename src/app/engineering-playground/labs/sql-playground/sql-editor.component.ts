import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { highlightSql } from './sql.highlight';

// #region snippet:sql-editor
/**
 * Editor com destaque de sintaxe sem bibliotecas: um <textarea> real (acessível, com desfazer,
 * seleção e teclado móvel nativos) com texto transparente, sobreposto a um <pre> com os tokens
 * coloridos. Os dois ficam na mesma célula de grid e crescem juntos, então rolam juntos sem
 * sincronização manual de scroll.
 */
@Component({
  selector: 'app-sql-editor',
  template: `
    <div class="se-frame">
      <ol class="se-gutter" aria-hidden="true">
        @for (n of lineNumbers(); track n) {
          <li>{{ n }}</li>
        }
      </ol>
      <div class="se-stack">
        <pre class="se-code" aria-hidden="true"><code>@for (tk of tokens(); track $index) {<span [class]="'tk-' + tk.kind">{{ tk.text }}</span>}{{ '\n' }}</code></pre>
        <textarea
          [id]="inputId()"
          [value]="value()"
          (input)="value.set($any($event.target).value)"
          (keydown)="onKey($event)"
          [attr.aria-describedby]="describedBy()"
          [rows]="lineNumbers().length"
          [style.min-width.ch]="longest() + 2"
          [maxLength]="maxLength()"
          wrap="off"
          spellcheck="false"
          autocapitalize="off"
          autocomplete="off"
          autocorrect="off"
        ></textarea>
      </div>
    </div>
  `,
  styles: `
    :host{display:block}
    .se-frame{display:flex;max-height:24rem;overflow:auto;border:1px solid var(--border-strong);border-radius:var(--radius);background:#0f1320;color:#e2e8f0;font:.88rem/1.6 var(--font-mono)}
    .se-frame:focus-within{outline:3px solid var(--accent);outline-offset:2px}
    .se-gutter{position:sticky;left:0;z-index:1;margin:0;padding:12px 8px 12px 12px;list-style:none;background:#0b0f1a;color:#7c8799;text-align:right;user-select:none}
    .se-stack{display:grid;flex:1}
    .se-code,textarea{grid-area:1/1;margin:0;padding:12px 14px;border:0;font:inherit;white-space:pre;tab-size:2;overflow:hidden}
    .se-code{pointer-events:none}
    textarea{display:block;width:100%;min-height:9.6em;resize:none;background:transparent;color:transparent;caret-color:#fff;outline:none}
    textarea::selection{background:rgba(147,197,253,.35);color:transparent}
    .tk-comment{color:#9aa5b8;font-style:italic}
    .tk-string{color:#a7f3d0}
    .tk-number{color:#fcd34d}
    .tk-keyword{color:#c4b5fd}
    .tk-type{color:#7dd3fc}
    .tk-function{color:#f9a8d4}
    :host-context(html[data-contrast='high']) .se-frame{background:#000;color:#fff}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SqlEditorComponent {
  readonly value = model.required<string>();
  readonly inputId = input.required<string>();
  readonly describedBy = input<string | null>(null);
  readonly maxLength = input(20000);
  /** Ctrl/⌘ + Enter */
  readonly run = output<void>();

  readonly tokens = computed(() => highlightSql(this.value()));
  readonly lineNumbers = computed(() => Array.from({ length: Math.max(6, this.value().split('\n').length) }, (_, i) => i + 1));
  readonly longest = computed(() => Math.max(0, ...this.value().split('\n').map((l) => l.length)));

  onKey(e: KeyboardEvent): void {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      this.run.emit();
    }
  }
}
// #endregion
