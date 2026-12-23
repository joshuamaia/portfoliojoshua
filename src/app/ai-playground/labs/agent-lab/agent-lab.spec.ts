import { clearStoredPreferences } from '../../../testing/test-icons';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { rng } from '../../core/sampling';
import { AgentLabComponent } from './agent-lab.component';
import { SNIPPETS } from './agent-lab.snippets';
import { AgentConfig, createRun, plan, runToEnd, step } from './agent.engine';
import { SCENARIOS, selectTasks } from './agent.scenarios';
import { CODE } from './agent.content';
import { analyzeDocument, calculate, queryData, search } from './agent.tools';

const OK: AgentConfig = { failureRate: 0, retries: 2, maxIterations: 20, unavailable: null };

describe('AI Agent Lab: ferramentas', () => {
  beforeEach(() => clearStoredPreferences());

  it('executam de verdade sobre os dados fictícios', () => {
    expect(calculate('12500 * 12')).toBe(150000);
    expect(calculate('150000 * (1 + 4.5 / 100)')).toBe(156750);
    expect(() => calculate('alert(1)')).toThrow();
    expect(analyzeDocument('contrato-001', 'pt')).toEqual(jasmine.objectContaining({ amounts: [12500], percentages: [4.5] }));
    expect(analyzeDocument('contrato-001', 'en').amounts).toEqual([12500]);
    expect(() => analyzeDocument('x', 'pt')).toThrowError('document-not-found');
    expect(queryData({ table: 'incidents', where: { service: 'payments' }, groupBy: 'cause' })[0]).toEqual({ cause: 'db-pool-exhausted', count: 7 });
    expect(queryData({ table: 'team', sum: 'points' })).toEqual([{ points: 34 }]);
    expect(search('kafka', 'en')[0].id).toBe('kb-kafka');
    expect(selectTasks(34)).toEqual({ ids: ['T-1', 'T-2', 'T-3'], points: 26 });
  });
});

describe('AI Agent Lab: máquina de estados', () => {
  beforeEach(() => clearStoredPreferences());

  it('o planejador por regras escolhe o plano pelo objetivo', () => {
    expect(plan('Investigar erros no checkout')?.id).toBe('incident');
    expect(plan('Analisar o CONTRATO')?.id).toBe('documents');
    expect(plan('Qual é o sentido da vida?')).toBeNull();
  });

  it('os quatro cenários concluem sem falhas e percorrem o ciclo completo', () => {
    for (const s of SCENARIOS) {
      for (const lang of ['pt', 'en'] as const) {
        const r = runToEnd(createRun(s.goal[lang], lang), OK, rng(1));
        expect(r.state).withContext(`${s.id}/${lang}`).toBe('done');
        expect(r.statuses.every((x) => x === 'done')).toBeTrue();
        expect(r.metrics.toolCalls).toBe(s.steps.length);
        expect(r.conclusion).toBeTruthy();
        expect(new Set(r.log.map((e) => e.state))).toEqual(new Set(['goal', 'planning', 'select', 'execute', 'observe', 'evaluate', 'done']));
      }
    }
    const doc = runToEnd(createRun(SCENARIOS[0].goal.pt, 'pt'), OK, rng(1));
    expect(doc.conclusion).toContain('R$ 156.750,00');
  });

  it('falhas simuladas geram retentativas; sem retentativas ou com ferramenta indisponível, falha', () => {
    const goal = SCENARIOS[1].goal.pt;
    const flaky = runToEnd(createRun(goal, 'pt'), { ...OK, failureRate: 0.5, retries: 3 }, rng(3));
    expect(flaky.metrics.failures).toBeGreaterThan(0);
    expect(flaky.metrics.retries).toBeGreaterThan(0);
    expect(flaky.metrics.retries).toBeLessThanOrEqual(flaky.metrics.failures);
    const down = runToEnd(createRun(goal, 'pt'), { ...OK, unavailable: 'search', retries: 1 }, rng(3));
    expect(down.state).toBe('failed');
    expect(down.statuses).toEqual(['done', 'failed', 'pending']);
    expect(down.metrics.retries).toBe(1);
    const limited = runToEnd(createRun(goal, 'pt'), { ...OK, maxIterations: 2 }, rng(3));
    expect(limited.state).toBe('failed');
    expect(limited.failure!.pt).toContain('Limite');
    expect(runToEnd(createRun('???', 'pt'), OK, rng(1)).state).toBe('failed');
  });

  it('cada passo é uma transição pura e determinística', () => {
    const r0 = createRun(SCENARIOS[2].goal.en, 'en');
    const r1 = step(r0, OK, rng(1));
    expect(r0.state).toBe('goal');
    expect(r1.state).toBe('planning');
    const a = runToEnd(r0, { ...OK, failureRate: 0.3 }, rng(9));
    const b = runToEnd(r0, { ...OK, failureRate: 0.3 }, rng(9));
    expect(a.log).toEqual(b.log);
  });
});

describe('AI Agent Lab: componente', () => {
  beforeEach(() => clearStoredPreferences());

  it('avança passo a passo, executa até o fim e reinicia', () => {
    TestBed.configureTestingModule({ imports: [AgentLabComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(AgentLabComponent);
    const lab = fixture.componentInstance;
    const el: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    lab.next();
    lab.next();
    fixture.detectChanges();
    expect(lab.run().state).toBe('select');
    expect(el.querySelector('.ag-state[aria-current]')!.textContent).toContain(lab.stateNames()['select']);
    lab.finish();
    fixture.detectChanges();
    expect(lab.run().state).toBe('done');
    expect(el.querySelector('.ag-conclusion')).not.toBeNull();
    expect(el.querySelectorAll('.ag-log li').length).toBe(lab.run().log.length);
    lab.choose(SCENARIOS[3]);
    expect(lab.run().state).toBe('goal');
    expect(lab.goal()).toBe(SCENARIOS[3].goal.pt);
    lab.toggleAuto();
    expect(lab.auto()).toBeTrue();
    lab.reset();
    expect(lab.auto()).toBeFalse();
  });

  it('os trechos de código citados existem', () => {
    for (const c of CODE) expect(SNIPPETS[c.id]).withContext(c.id).toBeDefined();
  });
});
