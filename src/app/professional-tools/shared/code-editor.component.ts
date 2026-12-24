import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { EditorLanguage, highlightCode } from '../core/highlight';

/** Acima destes limites o destaque e a numeração são desligados (o texto continua editável) */
export const HIGHLIGHT_MAX_CHARS = 150_000;
export const HIGHLIGHT_MAX_LINES = 4000;

/**
 * Editor de código sem bibliotecas, generalizado a partir do editor do SQL Playground: um <textarea>
 * real (acessível, com desfazer, seleção e teclado móvel nativos) de texto transparente sobre um <pre>
 * com os tokens coloridos via interpolação (nunca innerHTML). Tab mantém o comportamento padrão para
 * não prender o foco do teclado. Textos grandes desligam o destaque para continuar responsivos.
 */
@Component({
  selector: 'app-code-editor',
  template: `
    <div class="ce-frame" [class.ce-plain]="plain()" [style.max-height]="maxHeight()">
      @if (!plain()) {
        <ol class="ce-gutter" aria-hidden="true">
          @for (n of lineNumbers(); track n) {
            <li [class.ce-err]="n === errorLine()">{{ n }}</li>
          }
        </ol>
      }
      <div class="ce-stack">
        @if (!plain()) {
          <pre class="ce-code" aria-hidden="true"><code>@for (tk of tokens(); track $index) {<span [class]="'tk-' + tk.kind">{{ tk.text }}</span>}{{ '\n' }}</code></pre>
        }
        <textarea
          [id]="inputId()"
          [value]="value()"
          (input)="value.set($any($event.target).value)"
          (keydown)="onKey($event)"
          [attr.aria-label]="label()"
          [attr.aria-describedby]="describedBy()"
          [attr.aria-invalid]="errorLine() ? true : null"
          [readOnly]="readonly()"
          [rows]="plain() ? 16 : lineNumbers().length"
          [style.min-width.ch]="plain() ? null : longest() + 2"
          [maxLength]="maxLength()"
          [attr.placeholder]="placeholder() || null"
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
    :host{display:block;min-width:0}
    .ce-frame{display:flex;overflow:auto;border:1px solid var(--border-strong);border-radius:var(--radius);background:#0f1320;color:#e2e8f0;font:.86rem/1.6 var(--font-mono)}
    .ce-frame:focus-within{outline:3px solid var(--accent);outline-offset:2px}
    .ce-gutter{position:sticky;left:0;z-index:1;margin:0;padding:10px 8px 10px 10px;list-style:none;background:#0b0f1a;color:#8b95a7;text-align:right;user-select:none}
    .ce-gutter .ce-err{color:#fff;background:#b91c1c;border-radius:3px;padding:0 3px}
    .ce-stack{display:grid;flex:1}
    .ce-code,textarea{grid-area:1/1;margin:0;padding:10px 12px;border:0;font:inherit;white-space:pre;tab-size:2;overflow:hidden}
    .ce-code{pointer-events:none}
    textarea{display:block;width:100%;min-height:8em;resize:none;background:transparent;color:transparent;caret-color:#fff;outline:none}
    textarea::selection{background:rgba(147,197,253,.35);color:transparent}
    textarea::placeholder{color:#8b95a7}
    .ce-plain textarea{color:#e2e8f0;overflow:auto;resize:vertical}
    .ce-plain textarea::selection{color:#fff}
    .tk-comment{color:#9aa5b8;font-style:italic}
    .tk-string{color:#a7f3d0}
    .tk-number{color:#fcd34d}
    .tk-keyword{color:#c4b5fd}
    .tk-type{color:#7dd3fc}
    .tk-function{color:#f9a8d4}
    :host-context(html[data-contrast='high']) .ce-frame{background:#000;color:#fff}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodeEditorComponent {
  readonly value = model.required<string>();
  readonly inputId = input.required<string>();
  readonly label = input<string | null>(null);
  readonly describedBy = input<string | null>(null);
  readonly language = input<EditorLanguage>('text');
  readonly readonly = input(false);
  readonly maxLength = input(5_000_000);
  readonly maxHeight = input('24rem');
  readonly placeholder = input('');
  /** Linha marcada como erro (1-based) */
  readonly errorLine = input<number | null>(null);
  /** Ctrl/⌘ + Enter */
  readonly run = output<void>();

  private readonly lines = computed(() => this.value().split('\n'));
  readonly plain = computed(() => this.value().length > HIGHLIGHT_MAX_CHARS || this.lines().length > HIGHLIGHT_MAX_LINES);
  readonly tokens = computed(() => (this.plain() ? [] : highlightCode(this.value(), this.language())));
  readonly lineNumbers = computed(() => Array.from({ length: Math.max(5, this.lines().length) }, (_, i) => i + 1));
  readonly longest = computed(() => this.lines().reduce((m, l) => Math.max(m, l.length), 0));

  onKey(e: KeyboardEvent): void {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      this.run.emit();
    }
  }
}
