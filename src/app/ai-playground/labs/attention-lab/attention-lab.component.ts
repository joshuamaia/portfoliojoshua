import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { prefersReducedMotion } from '../../../engineering-playground/shared/step-player';
import { ATTENTION_LIMITS, HeadWeights, addMatrices, causalMask, educationalEmbeddings, makeHeads, multiHeadAttention, positionalEncoding, scaledDotProductAttention } from '../../core/attention';
import { TokenizerService } from '../../core/tokenizer.service';
import { asyncValue } from '../../shared/async-value';
import { AiLabPageComponent } from '../../shared/ai-lab-page.component';
import { labPairs } from '../../shared/ai-text';
import { HeatmapComponent } from '../../shared/heatmap.component';
import { CODE, DEFAULT_TEXT, EDUCATION, STAGES, TEXT } from './attention.content';
import { SNIPPETS } from './attention-lab.snippets';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

type WeightKey = 'wq' | 'wk' | 'wv';

const STAGE_MS = 900;

@Component({
  selector: 'app-attention-lab',
  imports: [NumberValueDirective, AiLabPageComponent, HeatmapComponent],
  templateUrl: './attention-lab.component.html',
  styleUrl: './attention-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AttentionLabComponent {
  readonly i18n = inject(I18nService);
  private readonly tokenizer = inject(TokenizerService);
  readonly t = labPairs(TEXT);
  readonly education = EDUCATION;
  readonly code = CODE;
  readonly snippets = SNIPPETS;
  readonly stages = STAGES;
  readonly limits = ATTENTION_LIMITS;
  readonly dims = [4, 6, 8];

  readonly text = signal(this.i18n.lang() === 'en' ? DEFAULT_TEXT.en : DEFAULT_TEXT.pt);
  readonly dModel = signal(4);
  readonly dK = signal(4);
  readonly heads = signal(1);
  readonly seed = signal(7);
  readonly positional = signal(true);
  readonly causal = signal(false);
  readonly stage = signal(STAGES.length - 1);
  readonly auto = signal(false);
  readonly selected = signal(0);
  readonly column = signal(0);
  readonly edited = signal<HeadWeights | null>(null);
  private timer?: ReturnType<typeof setInterval>;

  readonly tokens = asyncValue({ params: () => this.text().slice(0, 300), loader: (text: string) => this.tokenizer.tokenize(text) });
  readonly allPieces = computed(() => this.tokens.value()?.pieces ?? []);
  readonly pieces = computed(() => this.allPieces().slice(0, ATTENTION_LIMITS.tokens));
  readonly labels = computed(() => this.pieces().map((p) => p.text.replace(/ /g, '·').replace(/\n/g, '↵') || '∅'));
  /** Um ID por peça (peças com vários IDs, como emojis, combinam os IDs) */
  readonly ids = computed(() => this.pieces().map((p) => p.ids.reduce((a, b) => (a * 31 + b) >>> 0, 0)));

  readonly weights = computed(() => {
    const heads = makeHeads(this.dModel(), this.dK(), this.heads(), this.seed());
    const e = this.edited();
    if (e && e.wq.length === this.dModel() && e.wq[0]?.length === this.dK()) heads[0] = e;
    return heads;
  });
  readonly embeddings = computed(() => educationalEmbeddings(this.ids(), this.dModel(), this.seed()));
  readonly pe = computed(() => positionalEncoding(this.pieces().length, this.dModel()));
  readonly x = computed(() => (this.positional() ? addMatrices(this.embeddings(), this.pe()) : this.embeddings()));
  readonly result = computed(() => (this.pieces().length ? multiHeadAttention(this.x(), this.weights(), this.causal()) : null));
  readonly head0 = computed(() => this.result()?.heads[0] ?? null);

  /** Comparação lado a lado com os mesmos Q, K e V */
  readonly comparison = computed(() => {
    const h = this.head0();
    if (!h) return null;
    return { bidirectional: scaledDotProductAttention(h.q, h.k, h.v).weights, causal: scaledDotProductAttention(h.q, h.k, h.v, causalMask(h.q.length)).weights };
  });

  readonly sel = computed(() => Math.min(this.selected(), Math.max(0, this.pieces().length - 1)));
  readonly col = computed(() => Math.min(this.column(), Math.max(0, this.pieces().length - 1)));

  /** q_i · k_j termo a termo, escala, peso final */
  readonly cell = computed(() => {
    const h = this.head0();
    if (!h) return null;
    const i = this.sel();
    const j = this.col();
    const terms = h.q[i].map((q, k) => ({ q, k: h.k[j][k], p: q * h.k[j][k] }));
    return { i, j, terms, dot: h.scores[i][j], scaled: h.scaled[i][j], masked: !Number.isFinite(h.masked[i][j]), weight: h.weights[i][j], rowSum: h.weights[i].reduce((s, w) => s + w, 0) };
  });

  /** Arcos do token selecionado para os outros, ordenados por peso */
  readonly links = computed(() => {
    const h = this.head0();
    if (!h) return [];
    const i = this.sel();
    return h.weights[i].map((w, j) => ({ j, w, x1: this.xOf(i), x2: this.xOf(j) })).filter((l) => l.w > 0);
  });
  readonly linksText = computed(() => {
    const top = [...this.links()].sort((a, b) => b.w - a.w).slice(0, 3);
    return this.t().linksAlt.replace('{q}', this.labels()[this.sel()] ?? '').replace('{list}', top.map((l) => `${this.labels()[l.j]} (${(l.w * 100).toFixed(0)}%)`).join(', '));
  });
  readonly svgWidth = computed(() => Math.max(320, this.pieces().length * 64));

  constructor() {
    // Mudou a forma das matrizes ou a semente: a edição manual deixa de valer
    effect(() => {
      this.dModel();
      this.dK();
      this.seed();
      untracked(() => this.edited.set(null));
    });
    inject(DestroyRef).onDestroy(() => this.stopAuto());
  }

  xOf(i: number): number {
    return 32 + i * 64;
  }

  arc(x1: number, x2: number): string {
    if (x1 === x2) return `M ${x1 - 8} 96 C ${x1 - 20} 60, ${x1 + 20} 60, ${x1 + 8} 96`;
    const h = Math.min(90, 20 + Math.abs(x2 - x1) / 3);
    return `M ${x1} 96 C ${x1} ${96 - h}, ${x2} ${96 - h}, ${x2} 96`;
  }

  fmt(template: string, values: Record<string, string | number>): string {
    return Object.entries(values).reduce((s, [k, v]) => s.replace(`{${k}}`, String(v)), template);
  }

  next(): void {
    this.stage.update((s) => Math.min(STAGES.length - 1, s + 1));
  }

  prev(): void {
    this.stage.update((s) => Math.max(0, s - 1));
  }

  toggleAuto(): void {
    if (this.auto()) {
      this.stopAuto();
      return;
    }
    if (prefersReducedMotion()) {
      this.stage.set(STAGES.length - 1);
      return;
    }
    this.stage.set(0);
    this.auto.set(true);
    this.timer = setInterval(() => {
      if (this.stage() >= STAGES.length - 1) this.stopAuto();
      else this.next();
    }, STAGE_MS);
  }

  stopAuto(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
    this.auto.set(false);
  }

  setWeight(key: WeightKey, i: number, j: number, raw: string): void {
    const value = Number(raw);
    if (!Number.isFinite(value) || Math.abs(value) > 100) return;
    const base = this.weights()[0];
    const copy: HeadWeights = { wq: base.wq.map((r) => [...r]), wk: base.wk.map((r) => [...r]), wv: base.wv.map((r) => [...r]) };
    copy[key][i][j] = value;
    this.edited.set(copy);
  }

  resetWeights(): void {
    this.edited.set(null);
  }

  setDims(d: number): void {
    this.dModel.set(d);
    if (this.dK() > d) this.dK.set(d);
  }
}
