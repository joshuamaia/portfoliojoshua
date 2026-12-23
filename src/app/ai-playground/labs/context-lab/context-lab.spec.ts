import { clearStoredPreferences } from '../../../testing/test-icons';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { settle } from '../../shared/ai-testing';
import { ContextLabComponent } from './context-lab.component';
import { SNIPPETS } from './context-lab.snippets';
import { CODE, FACTS } from './context.content';
import { CAPACITIES, CAPACITY_LIMITS, LARGE_CAPACITIES, LongRow, MESSAGE_OVERHEAD, Measured, Strategy, TurnProfile, factsKept, fit, longHistory, summaryLine } from './context.engine';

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

describe('Context Window Lab: histórico longo', () => {
  beforeEach(() => clearStoredPreferences());

  const profile: TurnProfile = { perTurn: 100, important: 20, summary: 10 };
  const FIXED = 50;
  const HEADER = 5;
  const by = (rows: LongRow[]) => Object.fromEntries(rows.map((r) => [r.strategy, r])) as Record<Strategy, LongRow>;
  const sumOk = (rows: LongRow[], turns: number) => {
    for (const r of rows) expect(r.full + r.summarized + r.importantOnly + r.dropped).withContext(r.strategy).toBe(turns);
    for (const r of rows) for (const k of ['full', 'summarized', 'importantOnly', 'dropped'] as const) expect(r[k]).withContext(`${r.strategy}.${k}`).toBeGreaterThanOrEqual(0);
  };

  it('limites e capacidades grandes', () => {
    expect(CAPACITY_LIMITS.min).toBe(64);
    expect(CAPACITY_LIMITS.max).toBe(1_000_000);
    expect(LARGE_CAPACITIES.at(-1)).toBe(CAPACITY_LIMITS.max);
    for (let i = 1; i < LARGE_CAPACITIES.length; i++) expect(LARGE_CAPACITIES[i]).toBeGreaterThan(LARGE_CAPACITIES[i - 1]);
    expect(LARGE_CAPACITIES[0]).toBeGreaterThan(Math.max(...CAPACITIES));
    for (const c of [...CAPACITIES, ...LARGE_CAPACITIES]) {
      expect(c).toBeGreaterThanOrEqual(CAPACITY_LIMITS.min);
      expect(c).toBeLessThanOrEqual(CAPACITY_LIMITS.max);
    }
  });

  it('1 turno que cabe: todas as estratégias mantêm tudo', () => {
    const rows = longHistory(profile, FIXED, HEADER, 1000, 100, 1);
    expect(rows.map((r) => r.strategy)).toEqual(['none', 'drop-oldest', 'priority', 'compact']);
    for (const r of rows) {
      expect(r).withContext(r.strategy).toEqual({ strategy: r.strategy, full: 1, summarized: 0, importantOnly: 0, dropped: 0, total: FIXED + 100, overflow: 0 });
    }
  });

  it('100.000 turnos em 1.000.000: “none” estoura, as demais cabem', () => {
    const turns = 100_000;
    const rows = longHistory(profile, FIXED, HEADER, 1_000_000, 0, turns);
    const r = by(rows);
    sumOk(rows, turns);
    expect(r.none.full).toBe(turns);
    expect(r.none.total).toBe(FIXED + turns * 100);
    expect(r.none.overflow).toBe(FIXED + turns * 100 - 1_000_000);
    for (const s of ['drop-oldest', 'priority', 'compact'] as const) {
      expect(r[s].overflow).withContext(s).toBe(0);
      expect(r[s].total).withContext(s).toBeLessThanOrEqual(1_000_000);
    }
    // drop-oldest: floor(disponível / tokens por turno)
    expect(r['drop-oldest'].full).toBe(Math.floor((1_000_000 - FIXED) / 100));
    expect(r['drop-oldest'].dropped).toBe(turns - Math.floor((1_000_000 - FIXED) / 100));
    // compact: nem os resumos cabem todos → o turno mais recente fica íntegro e o resto vira resumo até encher
    expect(r.compact.full).toBe(1);
    expect(r.compact.summarized).toBe(Math.floor((1_000_000 - FIXED - 100 - HEADER) / 10));
    expect(r.compact.summarized).toBeLessThan(turns - 1);
    expect(r.compact.dropped).toBeGreaterThan(0);
    // priority: nem os importantes cabem todos → o mais recente íntegro + o máximo de partes importantes
    expect(r.priority.full).toBe(1);
    expect(r.priority.importantOnly).toBe(Math.floor((1_000_000 - FIXED - 100) / 20));
    expect(r.priority.importantOnly).toBeGreaterThan(r['drop-oldest'].full);
  });

  it('drop-oldest mantém floor(disponível / turno) e respeita a reserva', () => {
    for (const [capacity, reserve, turns] of [
      [1_050, 0, 100],
      [8_192, 1_024, 500],
      [128_000, 4_096, 10_000],
      [2_000, 1_999, 10],
      [100, 1_000, 10],
    ]) {
      const rows = longHistory(profile, FIXED, HEADER, capacity, reserve, turns);
      sumOk(rows, turns);
      const avail = Math.max(0, Math.max(0, capacity - reserve) - FIXED);
      const d = by(rows)['drop-oldest'];
      expect(d.full).withContext(`${capacity}/${reserve}`).toBe(Math.min(turns, Math.floor(avail / 100)));
      expect(d.summarized + d.importantOnly).toBe(0);
    }
  });

  it('priority mantém as partes importantes de todos os turnos quando elas cabem', () => {
    const turns = 1_000;
    const capacity = 30_000;
    const r = by(longHistory(profile, FIXED, HEADER, capacity, 0, turns));
    const avail = capacity - FIXED;
    expect(r.priority.full + r.priority.importantOnly).toBe(turns);
    expect(r.priority.dropped).toBe(0);
    expect(r.priority.full).toBe(Math.floor((avail - turns * 20) / 80));
    expect(r.priority.overflow).toBe(0);
    expect(r['drop-oldest'].dropped).toBeGreaterThan(0);
    // compact: todos os resumos cabem → K turnos íntegros + resumo do resto
    expect(r.compact.full + r.compact.summarized).toBe(turns);
    expect(r.compact.full).toBe(Math.floor((avail - HEADER - turns * 10) / (100 - 10)));
    expect(r.compact.overflow).toBe(0);
  });

  it('contagens sempre fecham com o número de turnos e o total nunca estoura (exceto “none”)', () => {
    const profiles: TurnProfile[] = [profile, { perTurn: 37, important: 0, summary: 9 }, { perTurn: 50, important: 50, summary: 5 }, { perTurn: 64, important: 12, summary: 64 }];
    for (const p of profiles) {
      for (const turns of [1, 10, 100, 1_000, 10_000, 100_000]) {
        for (const capacity of [CAPACITY_LIMITS.min, 4_096, ...LARGE_CAPACITIES]) {
          const rows = longHistory(p, FIXED, HEADER, capacity, 0, turns);
          sumOk(rows, turns);
          for (const r of rows) {
            expect(Number.isInteger(r.full) && Number.isInteger(r.summarized) && Number.isInteger(r.importantOnly)).toBeTrue();
            expect(r.overflow).toBe(Math.max(0, r.total - capacity));
            if (r.strategy !== 'none' && capacity - FIXED >= p.perTurn + HEADER) expect(r.overflow).withContext(`${JSON.stringify(p)}/${turns}/${capacity}/${r.strategy}`).toBe(0);
          }
        }
      }
    }
  });

  it('é aritmético: 1 bilhão de turnos custa o mesmo que 10', () => {
    const t0 = performance.now();
    for (let i = 0; i < 2_000; i++) longHistory(profile, FIXED, HEADER, 1_000_000, 4_096, 1_000_000_000);
    expect(performance.now() - t0).toBeLessThan(500);
    const rows = longHistory(profile, FIXED, HEADER, 1_000_000, 0, 1_000_000_000);
    sumOk(rows, 1_000_000_000);
    expect(by(rows)['drop-oldest'].full).toBe(9_999);
  });
});

describe('Context Window Lab: priorização sem mensagens importantes', () => {
  it('conta os turnos antigos como descartados, não como "só importantes"', () => {
    const rows = longHistory({ perTurn: 100, important: 0, summary: 20 }, 0, 10, 1000, 0, 50);
    const p = rows.find((r) => r.strategy === 'priority')!;
    expect(p.importantOnly).toBe(0);
    expect(p.full).toBe(10);
    expect(p.full + p.dropped).toBe(50);
    expect(p.overflow).toBe(0);
  });
});
