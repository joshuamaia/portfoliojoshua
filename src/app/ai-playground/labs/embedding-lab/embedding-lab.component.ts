import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { cosineDetail } from '../../core/vector';
import { AiLabPageComponent } from '../../shared/ai-lab-page.component';
import { labPairs } from '../../shared/ai-text';
import { SNIPPETS } from './embedding-lab.snippets';
import { CODE, EDUCATION, SETS, SentenceSet, TEXT } from './embedding.content';
import { LIMITS, buildSpace, fitPoints } from './embedding.engine';

export const CHART = { width: 360, height: 240, margin: 28 } as const;

@Component({
  selector: 'app-embedding-lab',
  imports: [AiLabPageComponent],
  templateUrl: './embedding-lab.component.html',
  styleUrl: './embedding-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmbeddingLabComponent {
  readonly i18n = inject(I18nService);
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

  percent(x: number): string {
    return `${(x * 100).toFixed(1)}%`;
  }

  /** Intensidade da célula (sequencial, uma cor) */
  shade(x: number): string {
    return `color-mix(in srgb, var(--accent) ${Math.round(x * 45)}%, var(--surface))`;
  }
}
