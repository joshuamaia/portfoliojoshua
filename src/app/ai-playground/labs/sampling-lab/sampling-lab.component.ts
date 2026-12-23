import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { SamplingConfig, distribution, rng, sample, sampleMany, softmax } from '../../core/sampling';
import { AiLabPageComponent } from '../../shared/ai-lab-page.component';
import { labPairs } from '../../shared/ai-text';
import { SNIPPETS } from './sampling-lab.snippets';
import { CODE, EDUCATION, PRESETS, SCENARIOS, TEXT } from './sampling.content';

interface Samples {
  key: string;
  counts: number[];
  total: number;
  history: number[];
}

@Component({
  selector: 'app-sampling-lab',
  imports: [AiLabPageComponent],
  templateUrl: './sampling-lab.component.html',
  styleUrl: './sampling-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SamplingLabComponent {
  readonly i18n = inject(I18nService);
  readonly t = labPairs(TEXT);
  readonly education = EDUCATION;
  readonly code = CODE;
  readonly snippets = SNIPPETS;
  readonly scenarios = SCENARIOS;
  readonly presets = PRESETS;

  readonly scenarioId = signal(SCENARIOS[0].id);
  readonly temperature = signal(1);
  readonly topK = signal(0);
  readonly topP = signal(1);
  readonly seed = signal(42);
  private random = rng(42);
  private readonly samples = signal<Samples>({ key: '', counts: [], total: 0, history: [] });

  readonly scenario = computed(() => SCENARIOS.find((s) => s.id === this.scenarioId()) ?? SCENARIOS[0]);
  readonly config = computed<SamplingConfig>(() => ({ temperature: this.temperature(), topK: this.topK(), topP: this.topP() }));
  readonly logits = computed(() => this.scenario().candidates.map((c) => c.logit));
  readonly dist = computed(() => distribution(this.logits(), this.config()));
  readonly topProb = computed(() => Math.max(...this.dist().probs));
  private readonly key = computed(() => JSON.stringify([this.scenarioId(), this.config()]));
  readonly rows = computed(() => {
    const d = this.dist();
    const original = softmax(this.logits(), 1);
    return this.scenario().candidates.map((c, i) => ({ token: this.i18n.t(c.token), logit: c.logit, original: original[i], base: d.base[i], prob: d.probs[i], removedBy: d.removedBy[i] }));
  });
  readonly current = computed(() => {
    const s = this.samples();
    return s.key === this.key() ? s : { key: this.key(), counts: this.logits().map(() => 0), total: 0, history: [] };
  });
  readonly histogram = computed(() => {
    const s = this.current();
    const probs = this.dist().probs;
    const max = Math.max(1e-9, ...probs, ...s.counts.map((c) => (s.total ? c / s.total : 0)));
    return this.rows().map((r, i) => ({ token: r.token, count: s.counts[i] ?? 0, freq: s.total ? (s.counts[i] ?? 0) / s.total : 0, expected: probs[i], max }));
  });
  readonly comparison = computed(() =>
    [...PRESETS.map((p) => ({ id: p.id, name: this.i18n.t(p.name), config: p.config })), { id: 'current', name: this.t().current, config: this.config() }].map((p) => {
      const d = distribution(this.logits(), p.config);
      const best = d.probs.indexOf(Math.max(...d.probs));
      return { ...p, top: this.i18n.t(this.scenario().candidates[best].token), topProb: d.probs[best], kept: d.kept, entropy: d.entropy };
    }),
  );

  pct(x: number): string {
    return `${(x * 100).toFixed(1)}%`;
  }

  setSeed(value: number): void {
    const seed = Number.isFinite(value) ? Math.max(0, Math.min(999999, Math.trunc(value))) : 0;
    this.seed.set(seed);
    this.resetSamples();
  }

  resetSamples(): void {
    this.random = rng(this.seed());
    this.samples.set({ key: '', counts: [], total: 0, history: [] });
  }

  apply(config: SamplingConfig): void {
    this.temperature.set(config.temperature);
    this.topK.set(config.topK);
    this.topP.set(config.topP);
  }

  draw(n: number): void {
    const probs = this.dist().probs;
    const s = this.current();
    const counts = [...s.counts];
    let history = s.history;
    if (n === 1) {
      const k = sample(probs, this.random);
      counts[k]++;
      history = [k, ...history].slice(0, 12);
    } else {
      sampleMany(probs, n, this.random).forEach((c, i) => (counts[i] += c));
    }
    this.samples.set({ key: s.key, counts, total: s.total + n, history });
  }
}
