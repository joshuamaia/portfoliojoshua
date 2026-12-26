import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterEveryRender,
  afterNextRender,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { I18nService } from '../../i18n/i18n.service';
import { EditorLanguage, Token, highlightCode } from './highlight';

/** Acima destes limites o destaque e a numeração são desligados (o texto continua editável) */
export const HIGHLIGHT_MAX_CHARS = 150_000;
export const HIGHLIGHT_MAX_LINES = 4000;
/** Linhas renderizadas além das visíveis, acima e abaixo (cobre a rolagem antes do próximo quadro) */
const OVERSCAN = 30;
const INDENT = '  ';

const HINT = {
  'pt-BR': 'Tab indenta e Shift+Tab recua. Para sair do editor pelo teclado, pressione Esc e depois Tab.',
  en: 'Tab indents and Shift+Tab outdents. To leave the editor with the keyboard, press Esc and then Tab.',
};
const HINT_RUN = { 'pt-BR': ' Ctrl+Enter (⌘+Enter) executa.', en: ' Ctrl+Enter (⌘+Enter) runs.' };

/** Divide os tokens do texto inteiro em linhas (o destaque continua correto em comentários e strings de várias linhas) */
export function tokensByLine(tokens: Token[]): Token[][] {
  const lines: Token[][] = [[]];
  for (const tk of tokens) {
    const parts = tk.text.split('\n');
    parts.forEach((text, i) => {
      if (i > 0) lines.push([]);
      if (text) lines[lines.length - 1].push({ kind: tk.kind, text });
    });
  }
  return lines;
}

// #region snippet:sql-editor
/**
 * Editor de código sem bibliotecas: um <textarea> real (digitação, IME, seleção, desfazer, colar e
 * teclado móvel nativos) com o texto transparente sobre uma camada com os tokens coloridos.
 *
 * O <textarea> é o elemento que rola. Assim o navegador mantém o cursor visível, Page Up/Down e a
 * seleção por arraste com rolagem automática funcionam como em qualquer campo. A camada de cores e a
 * numeração só acompanham a rolagem (transform aplicado direto no DOM, sem detecção de mudanças) e
 * renderizam apenas as linhas visíveis, então digitar em textos longos não recria o documento inteiro.
 *
 * Tab indenta e Shift+Tab recua (pela pilha de desfazer nativa); Esc libera o Tab para sair do editor,
 * evitando armadilha de foco. Nada reescreve o valor durante a digitação.
 */
@Component({
  selector: 'app-code-editor',
  template: `
    <div class="ce-frame" [class.ce-plain]="plain()" [style.--ce-max]="maxHeight()">
      @if (!plain()) {
        <div class="ce-gutter" aria-hidden="true" [style.min-width.ch]="digits() + 3">
          <ol #gutter [style.padding-top.px]="pad() + view().start * lineHeight()">
            @for (n of view().numbers; track $index) {
              <li [class.ce-err]="n === errorLine()">{{ n }}</li>
            }
          </ol>
        </div>
      }
      <div class="ce-stack">
        @if (!plain()) {
          <pre class="ce-code" aria-hidden="true"><code #code [style.padding-top.px]="view().start * lineHeight()">@for (line of view().lines; track $index) {<span class="ce-line">@for (tk of line; track $index) {<span [class]="'tk-' + tk.kind">{{ tk.text }}</span>}</span>}</code></pre>
        }
        <textarea
          #area
          [id]="inputId()"
          (input)="onInput($any($event.target).value)"
          (keydown)="onKey($event)"
          (focus)="tabReleased.set(false); focused.set(true)"
          (blur)="focused.set(false)"
          [attr.aria-label]="label()"
          [attr.aria-describedby]="describedByAll()"
          [attr.aria-invalid]="errorLine() ? true : null"
          [readOnly]="readonly()"
          [style.height]="plain() ? null : 'calc(' + rows() + ' * 1.6em + ' + pad() * 2 + 'px)'"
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
    @if (!readonly()) {
      <p class="ce-hint" [class.ce-hint-on]="focused()" [id]="inputId() + '-keys'">{{ hint() }}</p>
    }
  `,
  styles: `
    :host{display:block;min-width:0}
    .ce-frame{position:relative;display:flex;overflow:hidden;border:1px solid var(--border-strong);border-radius:var(--radius);background:#0f1320;color:#e2e8f0;font:.86rem/1.6 var(--font-mono)}
    .ce-frame:focus-within{outline:3px solid var(--accent);outline-offset:2px}
    .ce-gutter{flex:none;overflow:hidden;background:#0b0f1a;color:#8b95a7;user-select:none}
    .ce-gutter ol{margin:0;padding:0 8px 0 10px;list-style:none;text-align:right;will-change:transform}
    .ce-gutter .ce-err{color:#fff;background:#b91c1c;border-radius:3px;padding:0 3px}
    .ce-stack{position:relative;flex:1;min-width:0}
    .ce-code{position:absolute;inset:0;margin:0;padding:10px 12px;overflow:hidden;pointer-events:none;font:inherit;white-space:pre;tab-size:2}
    .ce-code code{display:block;font:inherit;will-change:transform}
    .ce-line{display:block;min-height:1.6em}
    textarea{position:relative;display:block;box-sizing:border-box;width:100%;min-height:calc(5 * 1.6em + 20px);max-height:var(--ce-max);margin:0;padding:10px 12px;border:0;overflow:auto;resize:vertical;background:transparent;color:transparent;caret-color:#fff;font:inherit;white-space:pre;tab-size:2;outline:none;overscroll-behavior:contain}
    textarea::selection{background:rgba(147,197,253,.35);color:transparent}
    textarea::placeholder{color:#8b95a7}
    .ce-plain textarea{color:#e2e8f0;height:auto;min-height:calc(16 * 1.6em + 20px)}
    .ce-plain textarea::selection{color:#fff}
    .ce-hint{margin:4px 0 0;font-size:.76rem;color:var(--text-soft);height:0;overflow:hidden}
    .ce-hint-on{height:auto}
    .tk-comment{color:#9aa5b8;font-style:italic}
    .tk-string{color:#a7f3d0}
    .tk-number{color:#fcd34d}
    .tk-keyword{color:#c4b5fd}
    .tk-type{color:#7dd3fc}
    .tk-function{color:#f9a8d4}
    :host-context(html[data-contrast='high']) .ce-frame{background:#000;color:#fff}
    /* evita o zoom automático do iOS ao focar campos com fonte menor que 16px */
    @media (pointer:coarse){.ce-frame{font-size:16px}}
    @media (forced-colors:active){textarea{color:CanvasText;caret-color:auto}.ce-code{display:none}textarea::selection{color:HighlightText}}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodeEditorComponent {
  private readonly i18n = inject(I18nService);
  private readonly destroyRef = inject(DestroyRef);
  readonly value = model.required<string>();
  readonly inputId = input.required<string>();
  readonly label = input<string | null>(null);
  readonly describedBy = input<string | null>(null);
  readonly language = input<EditorLanguage>('text');
  readonly readonly = input(false);
  readonly maxLength = input(5_000_000);
  readonly maxHeight = input('24rem');
  readonly placeholder = input('');
  /** Linhas mínimas visíveis */
  readonly minRows = input(5);
  /** Linha marcada como erro (1-based) */
  readonly errorLine = input<number | null>(null);
  /** Mostra o atalho Ctrl/⌘+Enter na dica */
  readonly runHint = input(false);
  /** Ctrl/⌘ + Enter */
  readonly run = output<void>();

  private readonly area = viewChild.required<ElementRef<HTMLTextAreaElement>>('area');
  private readonly code = viewChild<ElementRef<HTMLElement>>('code');
  private readonly gutter = viewChild<ElementRef<HTMLElement>>('gutter');

  /** Tab volta a mover o foco depois de Esc (até sair e voltar ao editor) */
  readonly tabReleased = signal(false);
  readonly focused = signal(false);
  /** Janela de linhas visíveis (atualizada no quadro seguinte à rolagem) */
  private readonly scrollTop = signal(0);
  private readonly viewport = signal(600);
  readonly lineHeight = signal(22);
  readonly pad = signal(10);

  private readonly lineCount = computed(() => {
    const v = this.value();
    let n = 1;
    for (let i = v.indexOf('\n'); i !== -1; i = v.indexOf('\n', i + 1)) n++;
    return n;
  });
  readonly plain = computed(() => this.value().length > HIGHLIGHT_MAX_CHARS || this.lineCount() > HIGHLIGHT_MAX_LINES);
  /** Tokenização do texto inteiro: só muda quando o valor ou a linguagem mudam (não na rolagem) */
  private readonly lines = computed(() => (this.plain() ? [] : tokensByLine(highlightCode(this.value(), this.language()))));
  readonly rows = computed(() => Math.max(this.minRows(), this.lineCount()));
  readonly digits = computed(() => String(this.lineCount()).length);
  readonly view = computed(() => {
    const lh = this.lineHeight();
    const all = this.lines();
    const first = Math.max(0, Math.floor((this.scrollTop() - this.pad()) / lh) - OVERSCAN);
    const last = Math.min(all.length, Math.ceil((this.scrollTop() + this.viewport()) / lh) + OVERSCAN);
    const numbers: number[] = [];
    for (let n = first + 1; n <= Math.min(last, this.lineCount()); n++) numbers.push(n);
    return { start: first, lines: all.slice(first, last), numbers };
  });
  readonly hint = computed(() => HINT[this.i18n.lang()] + (this.runHint() ? HINT_RUN[this.i18n.lang()] : ''));
  readonly describedByAll = computed(() => [this.describedBy(), this.readonly() ? null : this.inputId() + '-keys'].filter(Boolean).join(' ') || null);

  constructor() {
    let frame = 0;
    const sync = () => {
      const el = this.area().nativeElement;
      // a camada de cores e a numeração acompanham a rolagem no mesmo evento, direto no DOM
      const code = this.code()?.nativeElement;
      if (code) code.style.transform = `translate(${-el.scrollLeft}px, ${-el.scrollTop}px)`;
      const gutter = this.gutter()?.nativeElement;
      if (gutter) gutter.style.transform = `translateY(${-el.scrollTop}px)`;
      // a janela de linhas é recalculada uma vez por quadro
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          this.scrollTop.set(el.scrollTop);
          this.viewport.set(el.clientHeight || 600);
        });
      }
    };
    afterNextRender(() => {
      const el = this.area().nativeElement;
      const cs = getComputedStyle(el);
      const lh = parseFloat(cs.lineHeight);
      if (lh > 0) this.lineHeight.set(lh);
      const pad = parseFloat(cs.paddingTop);
      if (pad >= 0) this.pad.set(pad);
      this.viewport.set(el.clientHeight || 600);
      el.addEventListener('scroll', sync, { passive: true });
      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => sync()) : null;
      ro?.observe(el);
      this.destroyRef.onDestroy(() => {
        el.removeEventListener('scroll', sync);
        ro?.disconnect();
        cancelAnimationFrame(frame);
      });
    });
    afterEveryRender({
      write: () => {
        // o campo só é reescrito quando o valor vem de fora (Formatar, exemplo, limpar); o eco da própria
        // digitação nunca volta para o textarea, o que preservaria cursor e histórico e evita copiar textos grandes
        const v = this.value();
        if (v !== this.fromField) {
          const el = this.area().nativeElement;
          if (el.value !== v) el.value = v;
          this.fromField = v;
        }
        // o conteúdo novo (digitação, colagem, troca de exemplo) pode mudar a rolagem sem evento
        sync();
      },
    });
  }

  /** Último valor lido do próprio campo */
  private fromField: string | null = null;

  onInput(v: string): void {
    this.fromField = v;
    this.value.set(v);
  }

  onKey(e: KeyboardEvent): void {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      this.run.emit();
      return;
    }
    if (e.key === 'Escape') {
      this.tabReleased.set(true);
      return;
    }
    if (e.key !== 'Tab' || e.ctrlKey || e.metaKey || e.altKey || this.readonly() || this.tabReleased() || e.isComposing) return;
    e.preventDefault();
    indent(this.area().nativeElement, e.shiftKey);
  }
}
// #endregion

/**
 * Indenta (ou recua) a linha atual ou as linhas selecionadas. Usa execCommand('insertText'), que
 * entra na pilha de desfazer nativa; sem suporte, cai em setRangeText e dispara 'input'.
 */
export function indent(el: HTMLTextAreaElement, outdent: boolean): void {
  const { value, selectionStart: s, selectionEnd: e } = el;
  const lineStart = value.lastIndexOf('\n', s - 1) + 1;
  const multi = value.slice(s, e).includes('\n');
  if (!outdent && !multi) {
    replace(el, s, e, INDENT);
    return;
  }
  // bloco de linhas: da primeira linha da seleção ao fim da última
  const endIndex = e > s && value[e - 1] === '\n' ? e - 1 : e;
  const lineEndRaw = value.indexOf('\n', endIndex);
  const lineEnd = lineEndRaw === -1 ? value.length : lineEndRaw;
  const block = value.slice(lineStart, lineEnd);
  const lines = block.split('\n');
  let firstDelta = 0;
  const changed = lines.map((l, i) => {
    if (!outdent) {
      if (i === 0) firstDelta = INDENT.length;
      return INDENT + l;
    }
    const remove = l.startsWith(INDENT) ? INDENT.length : l.startsWith(' ') || l.startsWith('\t') ? 1 : 0;
    if (i === 0) firstDelta = -remove;
    return l.slice(remove);
  });
  const next = changed.join('\n');
  if (next === block) return;
  replace(el, lineStart, lineEnd, next);
  // seleção que começa no início da linha continua cobrindo a indentação
  const newStart = multi && s === lineStart ? lineStart : Math.max(lineStart, s + firstDelta);
  const newEnd = multi ? lineStart + next.length : Math.max(lineStart, e + firstDelta);
  el.setSelectionRange(newStart, newEnd);
}

function replace(el: HTMLTextAreaElement, start: number, end: number, text: string): void {
  el.setSelectionRange(start, end);
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- único meio de manter o desfazer nativo
  const ok = typeof document.execCommand === 'function' && document.execCommand('insertText', false, text);
  if (!ok) {
    el.setRangeText(text, start, end, 'end');
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
}
