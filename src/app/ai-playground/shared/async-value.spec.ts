import { clearStoredPreferences } from '../../testing/test-icons';
import { ApplicationRef, Injector, runInInjectionContext, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { asyncValue } from './async-value';

describe('AI Playground: asyncValue', () => {
  beforeEach(() => clearStoredPreferences());

  it('carrega ao mudar os parâmetros, ignora respostas atrasadas e expõe erros', async () => {
    const pending = new Map<number, (v: string) => void>();
    const param = signal<number | undefined>(1);
    const v = runInInjectionContext(TestBed.inject(Injector), () =>
      asyncValue({ params: () => param(), loader: (p: number) => (p < 0 ? Promise.reject(new Error('x')) : new Promise<string>((r) => pending.set(p, r))) }),
    );
    const flush = () => TestBed.inject(ApplicationRef).tick();
    flush();
    expect(v.loading()).toBeTrue();
    param.set(2);
    flush();
    pending.get(2)!('dois');
    pending.get(1)!('um (atrasado)');
    await Promise.resolve();
    expect(v.value()).toBe('dois');
    expect(v.loading()).toBeFalse();
    param.set(-1);
    flush();
    await Promise.resolve();
    await Promise.resolve();
    expect((v.error() as Error).message).toBe('x');
    expect(v.value()).toBe('dois');
    param.set(undefined);
    flush();
    expect(v.hasValue()).toBeFalse();
  });
});
