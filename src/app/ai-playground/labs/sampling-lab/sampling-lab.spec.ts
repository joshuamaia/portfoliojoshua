import { clearStoredPreferences } from '../../../testing/test-icons';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SamplingLabComponent } from './sampling-lab.component';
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
