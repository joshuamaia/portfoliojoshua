import { clearStoredPreferences, useLang } from '../../../testing/test-icons';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DebuggingLabComponent } from './debugging-lab.component';
import { DEBUG_TEXT } from './debugging.content';
import { HistoryEntry, Investigation, achievements, score, shuffled, statsByCategory, toHistory } from './incident.engine';
import { CATEGORIES, LEVELS } from './incident.model';
import { INCIDENTS } from './incidents';
import { postMortem } from './post-mortem';

const byId = (id: string) => INCIDENTS.find((i) => i.id === id)!;
const clean = { level: 'basic' as const, wrongHypotheses: 0, actions: ['fix' as const], hints: 0, panels: 5, diagnosed: true, seconds: 60, revealed: false };

describe('Debugging Lab: incidentes', () => {
  beforeEach(() => clearStoredPreferences());

  it('tem 20 incidentes únicos, com os três níveis e todas as categorias', () => {
    expect(INCIDENTS.length).toBe(20);
    expect(new Set(INCIDENTS.map((i) => i.id)).size).toBe(20);
    for (const l of LEVELS) expect(INCIDENTS.filter((i) => i.level === l).length).withContext(l).toBeGreaterThanOrEqual(5);
    for (const c of CATEGORIES) expect(INCIDENTS.some((i) => i.category === c)).withContext(c).toBeTrue();
  });

  it('cada incidente tem uma causa, uma correção, consequências distintas, evidências e textos nos dois idiomas', () => {
    for (const i of INCIDENTS) {
      expect(i.hypotheses.filter((h) => h.correct).length).withContext(i.id).toBe(1);
      expect(i.actions.filter((a) => a.effect === 'fix').length).withContext(i.id).toBe(1);
      expect(new Set(i.actions.map((a) => a.effect)).size).withContext(i.id).toBeGreaterThanOrEqual(3);
      expect(i.logs.filter((l) => l.evidence).length).withContext(i.id).toBeGreaterThan(0);
      expect(i.trace.spans.filter((s) => s.evidence).length).withContext(i.id).toBeGreaterThan(0);
      expect(i.hints.length).withContext(i.id).toBe(2);
      expect(Object.keys(i.metrics).length).withContext(i.id).toBeGreaterThanOrEqual(4);
      const texts = [i.title, i.alert, i.context, i.rootCause, i.explanation, i.solution, ...i.prevention, ...i.hints, ...i.hypotheses.flatMap((h) => [h.text, h.why]), ...i.actions.flatMap((a) => [a.text, a.result]), ...i.timeline.map((t) => t.text)];
      for (const t of texts) expect(t.pt && t.en).withContext(i.id).toBeTruthy();
    }
  });

  it('toda ação "worse" ou "break" com impacto muda de fato alguma métrica do cenário', () => {
    for (const i of INCIDENTS) for (const a of i.actions) for (const m of Object.keys(a.impact ?? {})) expect(Object.keys(i.metrics)).withContext(`${i.id}/${a.id}`).toContain(m);
  });

  it('embaralha as opções de forma estável e sem perder itens', () => {
    const a = shuffled([1, 2, 3, 4], 'x');
    expect(a).toEqual(shuffled([1, 2, 3, 4], 'x'));
    expect([...a].sort()).toEqual([1, 2, 3, 4]);
    const first = INCIDENTS.map((i) => shuffled(i.hypotheses, `${i.id}:h`).findIndex((h) => h.correct));
    expect(new Set(first).size).toBe(4);
  });
});

describe('Debugging Lab: investigação', () => {
  beforeEach(() => clearStoredPreferences());

  it('as séries são reproduzíveis e saem do normal para o valor do incidente', () => {
    const a = new Investigation(byId('pool-exhausted'));
    const b = new Investigation(byId('pool-exhausted'));
    expect(a.metrics).toEqual(b.metrics);
    const latency = a.metrics.find((m) => m.id === 'latency')!;
    expect(latency.values[0]).toBeLessThan(200);
    expect(latency.values[30]).toBeGreaterThan(2900);
    for (const i of INCIDENTS) for (const m of new Investigation(i).metrics) if (['cpu', 'memory', 'errors', 'db'].includes(m.id)) expect(Math.max(...m.values)).toBeLessThanOrEqual(100);
  });

  it('ações só depois de avaliar uma hipótese; cada efeito leva a métrica a um rumo diferente', () => {
    const latencyAfter = (id: string) => {
      const inv = new Investigation(byId('pool-exhausted'));
      expect(inv.apply(id)).toBeNull();
      inv.testHypothesis('leak');
      inv.apply(id);
      return inv.metrics.find((m) => m.id === 'latency')!.values.slice(-10);
    };
    expect(latencyAfter('fix').at(-1)!).toBeCloseTo(120, 0);
    const mask = latencyAfter('bigger');
    expect(mask[4]).toBeLessThan(200);
    expect(mask[9]).toBe(3200);
    expect(latencyAfter('timeout').at(-1)!).toBeGreaterThan(10000);
  });

  it('a correção encerra; repetir ação ou agir depois do fim não tem efeito', () => {
    const inv = new Investigation(byId('slow-query'));
    expect(inv.testHypothesis('network')).toBeFalse();
    expect(inv.diagnosed).toBeFalse();
    expect(inv.apply('cache')).toBe('mitigate');
    expect(inv.apply('cache')).toBeNull();
    expect(inv.testHypothesis('index')).toBeTrue();
    expect(inv.apply('index')).toBe('fix');
    expect(inv.phase).toBe('resolved');
    expect(inv.apply('hw')).toBeNull();
    inv.reveal();
    expect(inv.phase).toBe('resolved');
  });

  it('pontuação: perfeita, com penalidades, piso e solução exibida', () => {
    expect(score(clean)).toEqual({ total: 100, rank: 'S', parts: [{ kind: 'base', points: 100 }] });
    expect(score({ ...clean, hints: 1 }).total).toBe(90);
    expect(score({ ...clean, wrongHypotheses: 1 }).total).toBe(88);
    expect(score({ ...clean, actions: ['mask', 'fix'] }).total).toBe(90);
    expect(score({ ...clean, actions: ['worse', 'fix'] }).total).toBe(80);
    expect(score({ ...clean, panels: 1, diagnosed: false }).total).toBe(70);
    expect(score({ ...clean, seconds: 5000 }).total).toBe(80);
    expect(score({ ...clean, wrongHypotheses: 3, actions: ['worse', 'break', 'none', 'fix'], hints: 2 }).total).toBe(10);
    expect(score({ ...clean, revealed: true }).total).toBe(0);
  });

  it('conquistas e estatísticas vêm do histórico; solução exibida não conta como resolvido', () => {
    const inv = new Investigation(byId('retry-storm'));
    inv.reveal();
    const shown = toHistory(inv);
    expect(shown.revealed).toBeTrue();
    expect(achievements([shown], 20)).toEqual([]);
    const ok: HistoryEntry = { ...shown, revealed: false, points: 200, rank: 'S', seconds: 50 };
    expect(achievements([ok], 20)).toEqual(['first', 'perfect', 'fast', 'advanced']);
    expect(statsByCategory([ok, shown], CATEGORIES)).toEqual([{ category: 'integration', played: 2, solved: 1, average: 200 }]);
  });

  it('o post-mortem traz causa, evidências, hipóteses, ações e pontuação, nos dois idiomas', () => {
    const inv = new Investigation(byId('cors'));
    inv.testHypothesis('origin');
    inv.apply('fix');
    const pt = postMortem(inv, DEBUG_TEXT['pt-BR'], 'pt-BR');
    expect(pt).toContain('## Causa raiz');
    expect(pt).toContain('Confirmada pelas evidências');
    expect(pt).toContain('blocked by CORS policy');
    const en = postMortem(inv, DEBUG_TEXT.en, 'en');
    expect(en).toContain('## Root cause');
    expect(en).toContain('Fixed the cause');
  });
});

describe('DebuggingLabComponent', () => {
  let fixture: ComponentFixture<DebuggingLabComponent>;
  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    clearStoredPreferences();
    localStorage.removeItem('engPlayground:v1:debugging:history');
    await TestBed.configureTestingModule({ imports: [DebuggingLabComponent], providers: [provideRouter([])] }).compileComponents();
    fixture = TestBed.createComponent(DebuggingLabComponent);
    fixture.detectChanges();
  });

  it('lista os incidentes sem revelar o título e mostra o relatório ao resolver', () => {
    const c = fixture.componentInstance;
    expect(el().querySelectorAll('.db-item').length).toBe(20);
    expect(el().textContent).not.toContain('Cache Stampede');
    c.open('cache-stampede');
    fixture.detectChanges();
    expect(el().textContent).not.toContain('Cache Stampede');
    expect(el().querySelectorAll('app-arch-chart').length).toBe(5);
    c.show('logs');
    c.show('traces');
    c.test('stampede');
    c.applyAction('fix');
    fixture.detectChanges();
    expect(el().textContent).toContain('Cache Stampede');
    expect(el().textContent).toContain('Causa raiz');
    expect(c.history().length).toBe(1);
    expect(localStorage.getItem('engPlayground:v1:debugging:history')).toContain('cache-stampede');
    useLang('en');
    fixture.detectChanges();
    expect(el().textContent).toContain('Root cause');
    c.close();
    fixture.detectChanges();
    expect(c.best().get('cache-stampede')!.rank).toBe('S');
    c.clearHistory();
    expect(c.history()).toEqual([]);
  });

  it('a demonstração rápida não grava histórico', () => {
    const c = fixture.componentInstance;
    c.open('pool-exhausted', true);
    c.test('leak');
    c.applyAction('fix');
    expect(c.history()).toEqual([]);
    c.close();
  });
});
