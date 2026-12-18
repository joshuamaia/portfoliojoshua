import { clearStoredPreferences } from '../../testing/test-icons';
import { DestroyRef } from '@angular/core';
import { TestBed, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { QuickDemo, QuickDemoScript } from './quick-demo';
import { QuickDemoComponent } from './quick-demo.component';

const t = (s: string) => ({ pt: s, en: s });

describe('Demonstração rápida (QuickDemo)', () => {
  let calls: string[];
  let script: QuickDemoScript;
  const make = (stop = () => {}) => new QuickDemo(script, TestBed.inject(DestroyRef), stop);

  beforeEach(() => {
    clearStoredPreferences();
    calls = [];
    script = { title: t('T'), intro: t('I'), conclusion: t('C'), steps: [{ text: t('um'), hot: 'a', ms: 100, run: () => void calls.push('1') }, { text: t('dois'), hot: 'b', ms: 100, run: async () => void calls.push('2') }] };
  });

  it('executa os passos em ordem, destaca a região e termina', fakeAsync(() => {
    const d = make();
    d.start();
    flushMicrotasks();
    expect([d.status(), d.hot(), calls.join()]).toEqual(['running', 'a', '1']);
    tick(100);
    expect([d.hot(), calls.join()]).toEqual(['b', '1,2']);
    tick(100);
    expect([d.status(), d.hot()]).toEqual(['done', null]);
  }));

  it('pausa, avança manualmente, retoma e interrompe', fakeAsync(() => {
    let stopped = 0;
    const d = make(() => stopped++);
    d.start();
    flushMicrotasks();
    d.pause();
    tick(1000);
    expect(d.index()).toBe(0);
    d.next();
    flushMicrotasks();
    expect([d.index(), d.status()]).toEqual([1, 'paused']);
    d.resume();
    d.stop();
    tick(1000);
    expect([d.status(), stopped]).toEqual(['idle', 1]);
  }));

  it('erro numa etapa é informado, e uma ação lenta interrompida não continua o roteiro', fakeAsync(() => {
    script.steps[1].run = () => Promise.reject(new Error('x'));
    const d = make();
    d.start();
    flushMicrotasks();
    tick(100);
    expect(d.status()).toBe('error');

    script.steps[0].run = () => new Promise((r) => setTimeout(r, 500));
    const slow = make();
    slow.start();
    slow.stop();
    tick(2000);
    expect(slow.index()).toBe(-1);
  }));

  it('o painel mostra introdução, legenda e conclusão', async () => {
    script.steps = [{ text: t('legenda'), ms: 60000 }];
    const fixture = TestBed.createComponent(QuickDemoComponent);
    const d = make();
    fixture.componentRef.setInput('demo', d);
    fixture.detectChanges();
    const text = () => (fixture.nativeElement as HTMLElement).textContent!;
    expect(text()).toContain('Iniciar demonstração');
    d.start();
    await Promise.resolve();
    fixture.detectChanges();
    expect(text()).toContain('legenda');
    d.next();
    fixture.detectChanges();
    expect(text()).toContain('Ver de novo');
    d.stop();
  });
});
