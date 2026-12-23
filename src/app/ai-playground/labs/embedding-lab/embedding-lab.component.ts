import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { cosineDense } from '../../core/linalg';
import { ModelManagerService } from '../../core/runtime/model-manager.service';
import { cosineDetail, pca2dDense } from '../../core/vector';
import { asyncValue } from '../../shared/async-value';
import { ModelPanelComponent } from '../../shared/model-panel.component';
import { AiLabPageComponent } from '../../shared/ai-lab-page.component';
import { labPairs } from '../../shared/ai-text';
import { SNIPPETS } from './embedding-lab.snippets';
import { CODE, EDUCATION, SETS, SentenceSet, TEXT } from './embedding.content';
import { LIMITS, buildSpace, fitPoints } from './embedding.engine';

export const CHART = { width: 360, height: 240, margin: 28 } as const;

@Component({
  selector: 'app-embedding-lab',
  imports: [AiLabPageComponent, ModelPanelComponent],
  templateUrl: './embedding-lab.component.html',
  styleUrl: './embedding-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmbeddingLabComponent {
  readonly i18n = inject(I18nService);
  private readonly manager = inject(ModelManagerService);
  readonly t = labPairs(TEXT);
  readonly education = EDUCATION;
  readonly code = CODE;
  readonly snippets = SNIPPETS;
  readonly sets = SETS;
  readonly limits = LIMITS;
  readonly chart = CHART;

  readonly sentences = signal<string[]>(this.setText(SETS[0]));
  readonly stopwords = signal(true);
  readonly idf = signal(true);
  readonly pairA = signal(0);
  readonly pairB = signal(1);

  readonly space = computed(() => buildSpace(this.sentences(), { stopwords: this.stopwords(), idf: this.idf() }));
  readonly detail = computed(() => {
    const s = this.space();
    const a = s.vectors[this.pairA()];
    const b = s.vectors[this.pairB()];
    if (!a || !b) return null;
    const d = cosineDetail(a, b);
    const termsAB = [...new Set([...a.keys(), ...b.keys()])];
    const max = Math.max(1e-9, ...termsAB.map((t) => Math.max(a.get(t) ?? 0, b.get(t) ?? 0)));
    const rows = termsAB
      .map((term) => ({ term, a: a.get(term) ?? 0, b: b.get(term) ?? 0, shared: a.has(term) && b.has(term) }))
      .sort((x, y) => Number(y.shared) - Number(x.shared) || Math.max(y.a, y.b) - Math.max(x.a, x.b) || x.term.localeCompare(y.term))
      .map((r) => ({ ...r, wa: (r.a / max) * 100, wb: (r.b / max) * 100 }));
    return { ...d, rows };
  });
  readonly points = computed(() => fitPoints(this.space().projection.points, CHART.width, CHART.height, CHART.margin));

  // #region snippet:semantic-space
  /** Espaço semântico opcional: vetores do modelo local, com matriz e projeção próprias (nunca misturados com o TF-IDF) */
  readonly embedder = this.manager.activeEmbedder;
  readonly semantic = asyncValue({
    params: () => {
      const m = this.embedder();
      const texts = this.sentences().map((s) => s.trim());
      return m && texts.every(Boolean) ? { id: m.id, name: m.name, texts } : undefined;
    },
    loader: async (p: { id: string; name: string; texts: string[] }) => {
      const vectors = await this.manager.embed(p.id, p.texts);
      const matrix = vectors.map((a) => vectors.map((b) => cosineDense(a, b)));
      return { model: p.name, dims: vectors[0]?.length ?? 0, matrix, projection: pca2dDense(vectors) };
    },
  });
  // #endregion
  readonly semanticPoints = computed(() => {
    const s = this.semantic.value();
    return s && s.matrix.length === this.sentences().length ? fitPoints(s.projection.points, CHART.width, CHART.height, CHART.margin) : [];
  });
  readonly comparison = computed(() => {
    const s = this.semantic.value();
    const lex = this.space().matrix;
    if (!s || s.matrix.length !== lex.length) return [];
    const rows: { a: number; b: number; lexical: number; semantic: number }[] = [];
    for (let a = 0; a < lex.length; a++) for (let b = a + 1; b < lex.length; b++) rows.push({ a, b, lexical: lex[a][b], semantic: s.matrix[a][b] });
    return rows.sort((x, y) => y.semantic - x.semantic);
  });

  setText(set: SentenceSet): string[] {
    return [...(this.i18n.lang() === 'en' ? set.en : set.pt)];
  }

  load(set: SentenceSet): void {
    this.sentences.set(this.setText(set));
    this.selectPair(0, 1);
  }

  edit(i: number, value: string): void {
    this.sentences.update((list) => list.map((s, k) => (k === i ? value.slice(0, LIMITS.chars) : s)));
  }

  add(): void {
    if (this.sentences().length < LIMITS.max) this.sentences.update((list) => [...list, '']);
  }

  remove(i: number): void {
    if (this.sentences().length <= LIMITS.min) return;
    this.sentences.update((list) => list.filter((_, k) => k !== i));
    const n = this.sentences().length;
    const a = Math.min(this.pairA(), n - 1);
    const b = Math.min(this.pairB(), n - 1);
    this.selectPair(a, a === b ? (a + 1) % n : b);
  }

  selectPair(a: number, b: number): void {
    this.pairA.set(a);
    this.pairB.set(b);
  }

  fmt(template: string, values: Record<string, string | number>): string {
    return Object.entries(values).reduce((s, [key, v]) => s.replace(`{${key}}`, String(v)), template);
  }

  percent(x: number): string {
    return `${(x * 100).toFixed(1)}%`;
  }

  /** Intensidade da célula (sequencial, uma cor) */
  shade(x: number): string {
    return `color-mix(in srgb, var(--accent) ${Math.round(x * 45)}%, var(--surface))`;
  }
}
