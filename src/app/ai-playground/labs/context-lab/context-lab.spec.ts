import { clearStoredPreferences } from '../../../testing/test-icons';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { settle } from '../../shared/ai-testing';
import { ContextLabComponent } from './context-lab.component';
import { SNIPPETS } from './context-lab.snippets';
import { CODE, FACTS } from './context.content';
import { MESSAGE_OVERHEAD, Measured, factsKept, fit, summaryLine } from './context.engine';

const m = (id: string, role: Measured['role'], tokens: number, text = id, important = false): Measured => ({ id, role, text, tokens, summaryTokens: 3, important });
const header = { text: 'Resumo:', tokens: 2 };
const items: Measured[] = [m('sys', 'system', 20), m('doc', 'document', 40), m('u1', 'user', 30, 'u1 fato-A'), m('a1', 'assistant', 30), m('u2', 'user', 30, 'u2', true), m('a2', 'assistant', 30), m('u3', 'user', 10)];
const all = items.reduce((s, x) => s + x.tokens + MESSAGE_OVERHEAD, 0);

describe('Context Window Lab: motor', () => {
  beforeEach(() => clearStoredPreferences());

  it('sem estratégia, soma tudo e informa o estouro do orçamento (capacidade − reserva)', () => {
    const r = fit(items, 200, 50, 'none', header);
    expect(r.total).toBe(all);
    expect(r.budget).toBe(150);
    expect(r.overflow).toBe(all - 150);
    expect(r.used.system).toBe(20 + MESSAGE_OVERHEAD);
    expect(fit(items, 1000, 0, 'none', header).overflow).toBe(0);
  });

  it('drop-oldest descarta do mais antigo e nunca remove sistema nem a última mensagem', () => {
    const r = fit(items, 140, 0, 'drop-oldest', header);
    expect(r.overflow).toBe(0);
    expect(r.status['u1']).toBe('dropped');
    expect(r.status['sys']).toBe('kept');
    expect(r.status['u3']).toBe('kept');
    expect(r.status['a2']).toBe('kept');
    const tiny = fit(items, 10, 0, 'drop-oldest', header);
    expect(tiny.status['sys']).toBe('kept');
    expect(tiny.status['u3']).toBe('kept');
    expect(tiny.overflow).toBeGreaterThan(0);
  });

  it('priority preserva o que é importante; compact resume as antigas', () => {
    const p = fit(items, 140, 0, 'priority', header);
    expect(p.status['u2']).toBe('kept');
    expect(p.status['u1']).toBe('dropped');
    const c = fit(items, 175, 0, 'compact', header);
    expect(c.status['u1']).toBe('compacted');
    expect(c.status['a2']).toBe('kept');
    expect(c.summary!.startsWith('Resumo:\n- user: u1 fato-A')).toBeTrue();
    expect(c.summaryTokens).toBeGreaterThan(0);
    expect(c.total).toBeLessThanOrEqual(175);
  });

  it('rastreia fatos perdidos e resume pela primeira frase', () => {
    const r = fit(items, 140, 0, 'drop-oldest', header);
    const facts = [{ id: 'a', label: 'A', needle: 'fato-A' }];
    expect(factsKept(items, r, facts).lost.map((f) => f.id)).toEqual(['a']);
    expect(factsKept(items, fit(items, 1000, 0, 'none', header), facts).lost).toEqual([]);
    expect(summaryLine({ id: 'x', role: 'user', text: 'Olá! Sou a Marina e o prazo é amanhã.' })).toBe('- user: Olá!');
  });
});

describe('Context Window Lab: componente', () => {
  beforeEach(() => clearStoredPreferences());

  it('conta tokens com o tokenizador real, alerta o estouro e aplica estratégias', async () => {
    TestBed.configureTestingModule({ imports: [ContextLabComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ContextLabComponent);
    const lab = fixture.componentInstance;
    const el: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    await settle(fixture, () => lab.result() !== null);
    expect(lab.result()!.overflow).toBeGreaterThan(0);
    expect(el.querySelector('.lab-error')).not.toBeNull();
    expect(lab.tokensById().get('doc-kickoff')).toBeGreaterThan(50);
    lab.strategy.set('drop-oldest');
    fixture.detectChanges();
    expect(lab.result()!.overflow).toBe(0);
    expect(lab.factStatus()!.after.lost.length).toBeGreaterThan(0);
    expect(el.querySelectorAll('.cw-dropped').length).toBeGreaterThan(0);
    lab.strategy.set('priority');
    expect(lab.factStatus()!.after.kept.map((f) => f.id)).toContain('region');
    lab.strategy.set('compact');
    fixture.detectChanges();
    expect(el.querySelector('.cw-sumtext')).not.toBeNull();
    expect(lab.comparison().length).toBe(5);
    expect(lab.comparison().at(-1)!.facts).toBe(FACTS.length);
  });

  it('adiciona, marca, remove mensagens e valida a entrada', async () => {
    TestBed.configureTestingModule({ imports: [ContextLabComponent], providers: [provideRouter([])] });
    const lab = TestBed.createComponent(ContextLabComponent).componentInstance;
    const n = lab.items().length;
    lab.add();
    expect(lab.addError()).toBeTrue();
    lab.newText.set('Nova pergunta');
    lab.add();
    expect(lab.items().length).toBe(n + 1);
    lab.toggleImportant('m3');
    expect(lab.messages().find((x) => x.id === 'm3')!.important).toBeTrue();
    lab.remove('system');
    expect(lab.items()[0].role).toBe('system');
    lab.toggleDoc('doc-kickoff');
    expect(lab.items().filter((x) => x.role === 'document').length).toBe(2);
    lab.setCapacity(256);
    expect(lab.reserve()).toBeLessThanOrEqual(128);
    lab.restore();
    expect(lab.items().length).toBe(n);
  });

  it('os trechos de código citados existem', () => {
    for (const c of CODE) expect(SNIPPETS[c.id]).withContext(c.id).toBeDefined();
  });
});
