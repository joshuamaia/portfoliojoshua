import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { settle } from '../ai-playground/shared/ai-testing';
import { CareerSalaryComponent } from './tools/career-salary/career-salary.component';
import { DataPrivacyComponent } from './tools/data-privacy/data-privacy.component';
import { DocumentStudioComponent } from './tools/document-studio/document-studio.component';
import { SqlStudioComponent } from './tools/sql-studio/sql-studio.component';

const storageHas = (needle: string) => Object.keys(localStorage).some((k) => (localStorage.getItem(k) ?? '').includes(needle));

describe('Professional Tools · componentes do Bloco 4', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(I18nService).setLang('pt-BR');
  });

  it('Data Privacy detecta e trata no worker, sem guardar o texto, e a sessão pode ser limpa', async () => {
    const fixture = TestBed.createComponent(DataPrivacyComponent);
    const c = fixture.componentInstance;
    fixture.detectChanges();
    c.loadExample('ticket');
    await c.analyze();
    await settle(fixture, () => !!c.result(), 200);
    const r = c.result()!;
    expect(c.error()).toBeNull();
    expect(r.detections.length).toBeGreaterThanOrEqual(10);
    expect(r.output).not.toContain('ana.ficticia@example.com');
    expect(r.output).not.toContain('4111 1111 1111 1111');
    // relatório sem os valores originais
    expect(c.reportMarkdown()).not.toContain('ana.ficticia@example.com');
    expect(storageHas('ana.ficticia')).toBeFalse();
    c.clearSession();
    expect(c.text()).toBe('');
    expect(c.result()).toBeNull();
    fixture.destroy();
  }, 20000);

  it('regressão: <select> mostra a opção do estado mesmo quando as opções vêm de @for', async () => {
    const dp = TestBed.createComponent(DataPrivacyComponent);
    dp.componentInstance.setStrategy('uuid', 'pseudonym');
    dp.componentInstance.setStrategy('date', 'keep');
    await settle(dp, () => true, 1);
    const values = [...(dp.nativeElement as HTMLElement).querySelectorAll<HTMLSelectElement>('.dp-types select')].map((s) => s.value);
    const expected = dp.componentInstance.configRows().map((row) => dp.componentInstance.strategies()[row.type]);
    expect(values.length).toBeGreaterThan(5);
    expect(values).toEqual(expected);
    dp.destroy();

    const sql = TestBed.createComponent(SqlStudioComponent);
    await settle(sql, () => true, 1);
    const sel = [...(sql.nativeElement as HTMLElement).querySelectorAll<HTMLSelectElement>('select')];
    expect(sel.some((s) => s.value === String(sql.componentInstance.timeoutSec()))).toBeTrue();
    sql.destroy();
  });

  it('Document Studio gera PDFs de exemplo, reorganiza, exporta, divide e libera as URLs', async () => {
    const fixture = TestBed.createComponent(DocumentStudioComponent);
    const c = fixture.componentInstance;
    fixture.detectChanges();
    await c.addSamples();
    await settle(fixture, () => c.pages().length === 5 && !c.busy(), 300);
    expect(c.sources().length).toBe(2);
    expect(c.totalPages()).toBe(5);
    const first = c.pages()[0].key;
    c.rotate(first, 90);
    c.duplicate(first);
    expect(c.pages().length).toBe(6);
    expect(c.pages()[0].rotation).toBe(90);
    await c.build();
    await settle(fixture, () => !!c.output() && !c.busy(), 300);
    expect(c.output()!.pages).toBe(6);
    expect(new TextDecoder().decode(c.output()!.bytes.slice(0, 5))).toBe('%PDF-');
    c.splitN.set(2);
    await c.split();
    await settle(fixture, () => c.splitFiles().length === 3 && !c.busy(), 300);
    expect(c.splitFiles().map((f) => f.pages)).toEqual([2, 2, 2]);
    const revoke = spyOn(URL, 'revokeObjectURL').and.callThrough();
    c.clearAll();
    expect(c.sources().length).toBe(0);
    expect(c.splitFiles().length).toBe(0);
    expect(revoke).toHaveBeenCalled();
    fixture.destroy();
  }, 60000);

  it('Career & Salary calcula CLT e PJ, compara, não salva valores e lembra só o ano das regras', async () => {
    const fixture = TestBed.createComponent(CareerSalaryComponent);
    const c = fixture.componentInstance;
    fixture.detectChanges();
    c.clt.update((x) => ({ ...x, salary: 5000, mealVoucher: 0, healthPlan: 0 }));
    expect(c.cltRes().month.net).toBe(4498.49);
    expect(c.rows().length).toBe(5);
    const tot = c.totals();
    expect(tot.clt).toBe(c.cltRes().annualTotal);
    expect(tot.pj).toBe(c.pjRes().net);
    // a equivalência aplicada zera a diferença (≤ centavos, nunca abaixo)
    c.applyPjEquivalent();
    expect(c.totals().diff).toBeGreaterThanOrEqual(0);
    expect(c.totals().verdict).toBe('tie');
    c.selectTab('compare');
    await settle(fixture, () => true, 1);
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('.cs-bar path').length).toBe(10);
    expect((fixture.nativeElement as HTMLElement).querySelector('#cs-compare')).not.toBeNull();
    c.setRules('2025-mai');
    expect(c.rules().reduction).toBeNull();
    expect(c.cltRes().month.irrf.reduction).toBe(0);
    expect(storageHas('2025-mai')).toBeTrue();
    expect(storageHas('4498')).toBeFalse();
    expect(storageHas('5000')).toBeFalse();
    c.reset();
    expect(c.clt().salary).toBe(8000);
    fixture.destroy();
    const again = TestBed.createComponent(CareerSalaryComponent);
    expect(again.componentInstance.rulesId()).toBe('2025-mai');
    again.destroy();
  });
});
