import { clearStoredPreferences } from '../../../testing/test-icons';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { distribution, softmax } from '../../core/sampling';
import { CANDIDATE_LIMITS, SamplingLabComponent, shapeLogits } from './sampling-lab.component';
import { SNIPPETS } from './sampling-lab.snippets';
import { CODE, PRESETS, SCENARIOS } from './sampling.content';

describe('Temperature & Sampling Lab', () => {
  beforeEach(() => clearStoredPreferences());

  function create() {
    TestBed.configureTestingModule({ imports: [SamplingLabComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(SamplingLabComponent);
    fixture.detectChanges();
    return { fixture, lab: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
  }

  it('recalcula o softmax ao vivo: temperatura baixa concentra, alta achata', () => {
    const { lab } = create();
    const at = (t: number) => {
      lab.temperature.set(t);
      return { top: lab.topProb(), entropy: lab.dist().entropy };
    };
    const cold = at(0.3);
    const hot = at(1.8);
    expect(cold.top).toBeGreaterThan(hot.top);
    expect(hot.entropy).toBeGreaterThan(cold.entropy);
    expect(at(0).top).toBe(1);
    expect(lab.dist().probs.reduce((s, p) => s + p, 0)).toBeCloseTo(1, 12);
  });

  it('Top-K e Top-P removem candidatos e a tabela mostra o motivo', () => {
    const { fixture, lab, el } = create();
    lab.topK.set(2);
    fixture.detectChanges();
    expect(lab.dist().kept).toBe(2);
    expect(el.querySelectorAll('.sp-out').length).toBe(SCENARIOS[0].candidates.length - 2);
    lab.topK.set(0);
    lab.topP.set(0.5);
    expect(lab.rows().some((r) => r.removedBy === 'top-p')).toBeTrue();
  });

  it('amostragem é reprodutível pela semente e reinicia ao mudar a configuração', () => {
    const { lab } = create();
    lab.draw(1000);
    const first = [...lab.current().counts];
    expect(lab.current().total).toBe(1000);
    lab.setSeed(42);
    lab.draw(1000);
    expect(lab.current().counts).toEqual(first);
    lab.draw(1);
    expect(lab.current().history.length).toBe(1);
    lab.temperature.set(0);
    expect(lab.current().total).toBe(0);
    lab.draw(100);
    expect(lab.current().counts[0]).toBe(100);
    lab.setSeed(Number.NaN);
    expect(lab.seed()).toBe(0);
  });

  it('compara configurações e aplica uma delas', () => {
    const { lab } = create();
    const rows = lab.comparison();
    expect(rows.length).toBe(PRESETS.length + 1);
    expect(rows[0].topProb).toBe(1);
    expect(rows[0].entropy).toBe(0);
    lab.apply(PRESETS[2].config);
    expect(lab.config()).toEqual(PRESETS[2].config);
    lab.scenarioId.set(SCENARIOS[1].id);
    expect(lab.rows().length).toBe(SCENARIOS[1].candidates.length);
  });

  it('os trechos de código citados existem', () => {
    for (const c of CODE) expect(SNIPPETS[c.id]).withContext(c.id).toBeDefined();
  });
});

describe('Temperature & Sampling Lab: formas, limites e estabilidade', () => {
  beforeEach(() => clearStoredPreferences());

  const sum = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0);
  const argmax = (xs: readonly number[]) => xs.indexOf(Math.max(...xs));

  it('limites de candidatos', () => {
    expect(CANDIDATE_LIMITS.min).toBe(2);
    expect(CANDIDATE_LIMITS.max).toBe(12);
    expect(CANDIDATE_LIMITS.logit).toBe(1000);
    expect(CANDIDATE_LIMITS.token).toBeGreaterThan(0);
  });

  it('shapeLogits gera n logits finitos com a forma pedida', () => {
    for (const n of [CANDIDATE_LIMITS.min, 5, CANDIDATE_LIMITS.max]) {
      for (const shape of ['uniform', 'peaked', 'tail', 'bimodal'] as const) {
        const z = shapeLogits(shape, n);
        expect(z.length).withContext(`${shape}/${n}`).toBe(n);
        expect(z.every(Number.isFinite)).withContext(`${shape}/${n}`).toBeTrue();
        expect(z.every((x) => Math.abs(x) <= CANDIDATE_LIMITS.logit)).toBeTrue();
      }
      const uniform = softmax(shapeLogits('uniform', n));
      for (const p of uniform) expect(p).toBeCloseTo(1 / n, 12);
      const peaked = shapeLogits('peaked', n);
      expect(argmax(peaked)).toBe(0);
      expect(softmax(peaked)[0]).toBeGreaterThan(0.9);
      const tail = shapeLogits('tail', n);
      for (let i = 1; i < n; i++) expect(tail[i]).toBeLessThan(tail[i - 1]);
      const bimodal = shapeLogits('bimodal', n);
      expect(bimodal[0]).toBe(bimodal[1]);
      for (let i = 2; i < n; i++) expect(bimodal[i]).toBeLessThan(bimodal[1]);
    }
    expect(shapeLogits('peaked', 0)).toEqual([]);
  });

  it('softmax estável com logits enormes: finito e soma 1', () => {
    const big = [4, 3, 2.5, -1].map((x) => x * 100);
    const p = softmax(big);
    expect(p.every(Number.isFinite)).toBeTrue();
    expect(sum(p)).toBeCloseTo(1, 12);
    expect(argmax(p)).toBe(0);
    const extreme = softmax([1000, 999, -1000]);
    expect(extreme.every(Number.isFinite)).toBeTrue();
    expect(sum(extreme)).toBeCloseTo(1, 12);
    expect(extreme[0] / extreme[1]).toBeCloseTo(Math.E, 6);
    for (const t of [0.1, 0.5, 2]) {
      const q = softmax(big, t);
      expect(q.every(Number.isFinite)).withContext(`T=${t}`).toBeTrue();
      expect(sum(q)).toBeCloseTo(1, 12);
    }
    const d = distribution(big, { temperature: 1, topK: 2, topP: 0.9 });
    expect(d.probs.every(Number.isFinite)).toBeTrue();
    expect(sum(d.probs)).toBeCloseTo(1, 12);
    expect(Number.isFinite(d.entropy)).toBeTrue();
  });

  it('T = 0 é guloso: um-quente no argmax', () => {
    expect(softmax([1, 5, 3], 0)).toEqual([0, 1, 0]);
    expect(softmax([400, -400, 399], 0)).toEqual([1, 0, 0]);
    expect(softmax([2, 7, 7], 0)).toEqual([0, 1, 0]);
    expect(softmax([1, 5, 3], -1)).toEqual([0, 1, 0]);
    expect(softmax([])).toEqual([]);
    const d = distribution([1, 5, 3], { temperature: 0, topK: 0, topP: 1 });
    expect(d.probs).toEqual([0, 1, 0]);
    expect(d.entropy).toBe(0);
  });

  function create() {
    TestBed.configureTestingModule({ imports: [SamplingLabComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(SamplingLabComponent);
    fixture.detectChanges();
    return { fixture, lab: fixture.componentInstance };
  }

  it('adiciona e remove candidatos respeitando mínimo 2 e máximo 12', () => {
    const { fixture, lab } = create();
    const n = lab.candidates().length;
    lab.addCandidate();
    expect(lab.candidates().length).toBe(n + 1);
    expect(lab.isEdited()).toBeTrue();
    const added = lab.candidates().at(-1)!;
    expect(added.logit).toBeLessThan(Math.min(...lab.candidates().slice(0, -1).map((c) => c.logit)));
    for (let i = 0; i < 20; i++) lab.addCandidate();
    expect(lab.candidates().length).toBe(CANDIDATE_LIMITS.max);
    fixture.detectChanges();
    lab.topK.set(10);
    for (let i = 0; i < 20; i++) lab.removeCandidate(0);
    expect(lab.candidates().length).toBe(CANDIDATE_LIMITS.min);
    expect(lab.topK()).toBeLessThanOrEqual(CANDIDATE_LIMITS.min);
    expect(lab.dist().probs.length).toBe(CANDIDATE_LIMITS.min);
    expect(sum(lab.dist().probs)).toBeCloseTo(1, 12);
    fixture.detectChanges();
    lab.restoreScenario();
    expect(lab.isEdited()).toBeFalse();
    expect(lab.candidates().length).toBe(SCENARIOS[0].candidates.length);
  });

  it('applyShape("huge") multiplica por 100, limita a ±1000 e continua finito', () => {
    const { fixture, lab } = create();
    const before = lab.logits();
    lab.applyShape('huge');
    const after = lab.logits();
    after.forEach((z, i) => expect(z).toBe(Math.max(-1000, Math.min(1000, before[i] * 100))));
    for (let i = 0; i < 3; i++) lab.applyShape('huge');
    expect(lab.logits().every((z) => Math.abs(z) <= CANDIDATE_LIMITS.logit)).toBeTrue();
    for (const t of [0, 0.2, 1, 2]) {
      lab.temperature.set(t);
      const probs = lab.dist().probs;
      expect(probs.every(Number.isFinite)).withContext(`T=${t}`).toBeTrue();
      expect(sum(probs)).withContext(`T=${t}`).toBeCloseTo(1, 12);
      expect(lab.rows().every((r) => Number.isFinite(r.original) && Number.isFinite(r.base))).toBeTrue();
    }
    lab.draw(200);
    expect(sum(lab.current().counts)).toBe(200);
    fixture.detectChanges();
    lab.applyShape('uniform');
    for (const p of lab.dist().probs) expect(p).toBeCloseTo(1 / lab.candidates().length, 12);
  });

  it('setLogit ignora valores inválidos e limita ao intervalo permitido', () => {
    const { lab } = create();
    const before = lab.logits();
    lab.setLogit(0, 'abc');
    expect(lab.logits()).toEqual(before);
    lab.setLogit(0, '1e9');
    expect(lab.logits()[0]).toBe(CANDIDATE_LIMITS.logit);
    lab.setLogit(1, '-1e9');
    expect(lab.logits()[1]).toBe(-CANDIDATE_LIMITS.logit);
    lab.setToken(0, 'x'.repeat(100));
    expect(lab.candidates()[0].token.length).toBe(CANDIDATE_LIMITS.token);
    expect(sum(lab.dist().probs)).toBeCloseTo(1, 12);
  });
});
