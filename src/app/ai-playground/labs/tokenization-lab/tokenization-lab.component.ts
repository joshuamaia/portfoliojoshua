import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { words } from '../../core/text';
import { TokenPiece } from '../../core/token-pieces';
import { ENCODINGS, EncodingId, TOKENIZER } from '../../core/tokenizer.model';
import { ModelManagerService } from '../../core/runtime/model-manager.service';
import { localModel } from '../../core/runtime/model-catalog';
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
  private readonly manager = inject(ModelManagerService);
  readonly t = labPairs(TEXT);
  readonly education = EDUCATION;
  readonly code = CODE;
  readonly snippets = SNIPPETS;
  readonly presets = PRESETS;
  readonly pairs = PAIRS;
  readonly maxInput = MAX_INPUT;
  readonly tokenizerInfo = TOKENIZER;

  readonly encodings = ENCODINGS;
  readonly encoding = signal<EncodingId>('cl100k_base');
  /** Tokenizadores de modelos abertos oferecidos (BPE de 49k e 151k, WordPiece de 30k) */
  readonly hfModels = ['smollm2-135m', 'qwen2.5-0.5b', 'minilm-l6'].map((id) => localModel(id)!);
  readonly hfState = signal<Record<string, 'confirm' | 'loading' | 'ready' | 'error'>>({});
  readonly hfProgress = signal<Record<string, number>>({});
  readonly crossOn = signal(false);

  readonly text = signal(DEFAULT_TEXT);
  readonly view = signal<'text' | 'ids'>('text');
  readonly showSpaces = signal(true);
  readonly selected = signal(0);
  private readonly list = viewChild<ElementRef<HTMLElement>>('list');

  readonly result = asyncValue({
    params: () => ({ text: this.text(), encoding: this.encoding() }),
    loader: (p) => this.tokenizer.tokenize(p.text, p.encoding),
  });

  // #region snippet:cross-tokenizers
  /** Mesmo texto em todos os vocabulários disponíveis: locais (sob demanda) e de modelos abertos já baixados */
  readonly cross = asyncValue({
    params: () => {
      const ready = this.hfModels.filter((m) => this.hfState()[m.id] === 'ready').map((m) => m.id);
      return this.crossOn() || ready.length ? { text: this.text().slice(0, 4000), local: this.crossOn(), ready } : undefined;
    },
    loader: async (p) => {
      const local = p.local
        ? await Promise.all(
            ENCODINGS.map(async (e) => {
              const r = await this.tokenizer.tokenize(p.text, e.id);
              return { name: e.id, family: this.i18n.t(e.models), algo: 'BPE (byte-level)', vocab: await this.tokenizer.vocabularySize(e.id), tokens: r.ids.length, pieces: r.pieces.slice(0, 24).map((x) => x.text), hub: false };
            }),
          )
        : [];
      const hub = await Promise.all(
        p.ready.map(async (id) => {
          const m = localModel(id)!;
          const r = await this.manager.tokenize(id, p.text);
          return { name: m.name, family: m.family, algo: m.task === 'feature-extraction' ? 'WordPiece' : 'BPE (byte-level)', vocab: r.vocabularySize, tokens: r.ids.length, pieces: r.pieces.slice(0, 24).map((x) => x.text), hub: true };
        }),
      );
      return [...local, ...hub];
    },
  });
  // #endregion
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

  askTokenizer(id: string): void {
    this.hfState.update((s) => ({ ...s, [id]: 'confirm' }));
  }

  cancelTokenizer(id: string): void {
    this.hfState.update((s) => {
      const next = { ...s };
      delete next[id];
      return next;
    });
  }

  /** Download só depois da confirmação; o arquivo fica no cache do navegador */
  async loadTokenizer(id: string): Promise<void> {
    this.hfState.update((s) => ({ ...s, [id]: 'loading' }));
    try {
      await this.manager.loadTokenizer(id, (loaded, total) => this.hfProgress.update((p) => ({ ...p, [id]: total ? loaded / total : 0 })));
      this.hfState.update((s) => ({ ...s, [id]: 'ready' }));
    } catch {
      this.hfState.update((s) => ({ ...s, [id]: 'error' }));
    }
  }

  fmt(template: string, values: Record<string, string | number>): string {
    return Object.entries(values).reduce((s, [k, v]) => s.replace(`{${k}}`, String(v)), template);
  }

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
