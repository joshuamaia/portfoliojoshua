import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { words } from '../../core/text';
import { TokenPiece } from '../../core/token-pieces';
import { TOKENIZER } from '../../core/tokenizer.model';
import { TokenizerService } from '../../core/tokenizer.service';
import { asyncValue } from '../../shared/async-value';
import { AiLabPageComponent } from '../../shared/ai-lab-page.component';
import { labPairs } from '../../shared/ai-text';
import { SNIPPETS } from './tokenization-lab.snippets';
import { CODE, DEFAULT_TEXT, EDUCATION, MAX_INPUT, PAIRS, PRESETS, TEXT } from './tokenization.content';

const encoder = new TextEncoder();

@Component({
  selector: 'app-tokenization-lab',
  imports: [AiLabPageComponent],
  templateUrl: './tokenization-lab.component.html',
  styleUrl: './tokenization-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TokenizationLabComponent {
  readonly i18n = inject(I18nService);
  private readonly tokenizer = inject(TokenizerService);
  readonly t = labPairs(TEXT);
  readonly education = EDUCATION;
  readonly code = CODE;
  readonly snippets = SNIPPETS;
  readonly presets = PRESETS;
  readonly pairs = PAIRS;
  readonly maxInput = MAX_INPUT;
  readonly tokenizerInfo = TOKENIZER;

  readonly text = signal(DEFAULT_TEXT);
  readonly view = signal<'text' | 'ids'>('text');
  readonly showSpaces = signal(true);
  readonly selected = signal(0);
  private readonly list = viewChild<ElementRef<HTMLElement>>('list');

  readonly result = asyncValue({
    params: () => this.text(),
    loader: (params) => this.tokenizer.tokenize(params),
  });
  readonly pieces = computed<TokenPiece[]>(() => (this.result.value()?.pieces ?? []));
  readonly tokenCount = computed(() => this.pieces().reduce((s, p) => s + p.ids.length, 0));
  readonly stats = computed(() => {
    const text = this.text();
    const chars = [...text].length;
    const tokens = this.tokenCount();
    return { chars, words: words(text).length, bytes: encoder.encode(text).length, tokens, ratio: tokens ? chars / tokens : 0 };
  });
  readonly current = computed(() => {
    const pieces = this.pieces();
    const p = pieces[Math.min(this.selected(), pieces.length - 1)];
    if (!p) return null;
    const text = this.text();
    const from = Math.max(0, p.start - 40);
    const to = Math.min(text.length, p.end + 40);
    return {
      piece: p,
      hex: [...encoder.encode(p.text)].map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(' '),
      before: (from > 0 ? '…' : '') + text.slice(from, p.start),
      after: text.slice(p.end, to) + (to < text.length ? '…' : ''),
    };
  });

  /** Contagem real dos pares português × inglês (um único pedido ao worker) */
  readonly comparison = asyncValue({
    params: () => PAIRS,
    loader: async (params) => {
      const counts = await this.tokenizer.count(params.flatMap((p) => [p.pt, p.en]));
      const rows = params.map((p, i) => ({ ...p, ptTokens: counts[2 * i], enTokens: counts[2 * i + 1] }));
      const pt = rows.reduce((s, r) => s + r.ptTokens, 0);
      const en = rows.reduce((s, r) => s + r.enTokens, 0);
      return { rows, pt, en };
    },
  });

  readonly summary = computed(() => {
    const s = this.stats();
    return this.i18n.lang() === 'en' ? `${s.tokens} tokens for ${s.chars} characters.` : `${s.tokens} tokens para ${s.chars} caracteres.`;
  });

  setText(value: string): void {
    this.text.set(value.slice(0, MAX_INPUT));
    this.selected.set(0);
  }

  reset(): void {
    this.setText(DEFAULT_TEXT);
    this.view.set('text');
    this.showSpaces.set(true);
  }

  display(text: string): string {
    if (!this.showSpaces()) return text;
    return text.replace(/ /g, '·').replace(/\t/g, '→').replace(/\n/g, '↵\n');
  }

  /** Texto → token: posição do cursor no textarea seleciona o token que a contém */
  fromCaret(area: HTMLTextAreaElement): void {
    const pos = area.selectionStart ?? 0;
    const i = this.pieces().findIndex((p) => pos >= p.start && pos < p.end);
    if (i >= 0) this.selected.set(i);
  }

  select(i: number, focus = false): void {
    const n = this.pieces().length;
    if (!n) return;
    const index = Math.max(0, Math.min(n - 1, i));
    this.selected.set(index);
    if (focus) queueMicrotask(() => this.list()?.nativeElement.querySelector<HTMLElement>(`[data-i="${index}"]`)?.focus());
  }

  onKey(event: KeyboardEvent): void {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (event.key in keys) this.select(this.selected() + keys[event.key], true);
    else if (event.key === 'Home') this.select(0, true);
    else if (event.key === 'End') this.select(this.pieces().length - 1, true);
    else return;
    event.preventDefault();
  }
}
