import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { clearStoredPreferences, registerIcons } from '../testing/test-icons';
import { A11yPanelComponent } from './a11y-panel.component';
import { A11yPreferencesService, DEFAULT_PREFS, STORAGE_KEY, sanitize } from './a11y-preferences.service';
import { ReadingGuideComponent } from './reading-guide.component';
import { VLibrasService } from './vlibras.service';

describe('A11yPreferencesService', () => {
  beforeEach(() => clearStoredPreferences());

  function service(): A11yPreferencesService {
    const s = TestBed.inject(A11yPreferencesService);
    TestBed.flushEffects();
    return s;
  }

  it('applies preferences as classes and variables on <html> and persists them', () => {
    const s = service();
    s.toggle('lineHeight');
    s.toggle('readableFont');
    s.increaseText();
    s.increaseText();
    TestBed.flushEffects();
    const root = document.documentElement;
    expect(root.classList).toContain('a11y-line-height');
    expect(root.classList).toContain('a11y-readable-font');
    expect(root.style.getPropertyValue('--a11y-text-scale')).toBe('1.2');
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.lineHeight).toBeTrue();
    expect(saved.textScale).toBe(1.2);
  });

  it('limits text size between 90% and 200%', () => {
    const s = service();
    for (let i = 0; i < 20; i++) s.increaseText();
    expect(s.textPercent()).toBe(200);
    for (let i = 0; i < 20; i++) s.decreaseText();
    expect(s.textPercent()).toBe(90);
    s.resetText();
    expect(s.textPercent()).toBe(100);
  });

  it('lets the visitor override the system contrast and motion preferences', () => {
    const s = service();
    const systemContrast = s.highContrast();
    s.toggleContrast();
    TestBed.flushEffects();
    expect(s.highContrast()).toBe(!systemContrast);
    expect(document.documentElement.getAttribute('data-contrast')).toBe(!systemContrast ? 'high' : null);
    const systemMotion = s.reduceMotion();
    s.toggleReduceMotion();
    TestBed.flushEffects();
    expect(document.documentElement.classList.contains('a11y-reduce-motion')).toBe(!systemMotion);
  });

  it('restores everything to the defaults', () => {
    const s = service();
    s.toggle('highlightLinks');
    s.increaseText();
    s.reset();
    TestBed.flushEffects();
    expect(s.prefs()).toEqual(DEFAULT_PREFS);
    expect(document.documentElement.classList).not.toContain('a11y-highlight-links');
  });

  it('restores saved preferences on a new visit and ignores invalid values', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ wordSpacing: true, textScale: 9, highContrast: 'yes' }));
    const s = service();
    expect(s.prefs().wordSpacing).toBeTrue();
    expect(s.prefs().textScale).toBe(2);
    expect(s.prefs().highContrast).toBeNull();
    expect(sanitize({ ...DEFAULT_PREFS, textScale: NaN }).textScale).toBe(1);
  });
});

@Component({
  imports: [A11yPanelComponent, ReadingGuideComponent],
  template: `<button id="before">antes</button><app-a11y-panel></app-a11y-panel><app-reading-guide></app-reading-guide>`,
})
class HostComponent {}

describe('A11yPanelComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let el: HTMLElement;
  let vlibras: jasmine.SpyObj<VLibrasService>;

  beforeEach(() => {
    clearStoredPreferences();
    vlibras = jasmine.createSpyObj<VLibrasService>('VLibrasService', ['load'], { state: (() => 'idle') as never });
    vlibras.load.and.resolveTo();
    TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [provideRouter([]), { provide: VLibrasService, useValue: vlibras }],
    });
    registerIcons();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  afterEach(() => {
    el.querySelector<HTMLDialogElement>('dialog')?.close();
    fixture.destroy();
  });

  const dialog = () => el.querySelector<HTMLDialogElement>('dialog')!;
  const fab = () => el.querySelector<HTMLButtonElement>('.a11y-fab')!;

  it('has an accessible trigger and a labelled modal dialog', () => {
    expect(fab().getAttribute('aria-label')).toBe('Abrir painel de acessibilidade');
    expect(dialog().getAttribute('aria-labelledby')).toBe('a11y-title');
    expect(el.querySelector('#a11y-title')?.textContent).toContain('Acessibilidade');
  });

  it('opens as a modal, closes with the close button and returns focus to the trigger', () => {
    fab().focus();
    fab().click();
    expect(dialog().open).toBeTrue();
    expect(dialog().contains(document.activeElement)).toBeTrue();

    dialog().querySelector<HTMLButtonElement>('.a11y-head .icon-btn')!.click();
    expect(dialog().open).toBeFalse();
    expect(document.activeElement).toBe(fab());
  });

  it('closes with Escape (native cancel) and returns focus', () => {
    fab().focus();
    fab().click();
    dialog().dispatchEvent(new Event('cancel', { cancelable: true }));
    dialog().close();
    expect(dialog().open).toBeFalse();
    expect(document.activeElement).toBe(fab());
  });

  it('exposes every option as a toggle button with aria-pressed', () => {
    const toggles = Array.from(el.querySelectorAll<HTMLButtonElement>('.a11y-toggle'));
    expect(toggles.map((b) => b.textContent?.trim())).toEqual([
      'Espaçamento entre linhas',
      'Espaçamento entre letras',
      'Espaçamento entre palavras',
      'Alto contraste',
      'Tema escuro',
      'Fonte de fácil leitura',
      'Destacar links',
      'Destacar títulos',
      'Desativar animações',
      'Guia de leitura',
    ]);
    const headings = toggles[7];
    expect(headings.getAttribute('aria-pressed')).toBe('false');
    headings.click();
    fixture.detectChanges();
    TestBed.flushEffects();
    expect(headings.getAttribute('aria-pressed')).toBe('true');
    expect(document.documentElement.classList).toContain('a11y-highlight-headings');
  });

  it('announces text size changes to screen readers', () => {
    el.querySelector<HTMLButtonElement>('.a11y-step[aria-label="Aumentar texto"]')!.click();
    fixture.detectChanges();
    expect(el.querySelector('[aria-live="polite"]')?.textContent).toContain('Tamanho do texto: 110%');
  });

  it('shows the reading guide only when enabled', () => {
    expect(el.querySelector('.rg-band')).toBeNull();
    const guide = Array.from(el.querySelectorAll<HTMLButtonElement>('.a11y-toggle')).find((b) => b.textContent?.includes('Guia'))!;
    guide.click();
    fixture.detectChanges();
    expect(el.querySelector('.rg-band')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('loads VLibras only after the visitor turns it on', async () => {
    expect(vlibras.load).not.toHaveBeenCalled();
    el.querySelector<HTMLButtonElement>('.a11y-wide')!.click();
    await fixture.whenStable();
    expect(vlibras.load).toHaveBeenCalledTimes(1);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).vlibras).toBeTrue();
  });
});
