import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';

/**
 * Preferências de acessibilidade. Ficam só no localStorage deste navegador
 * (nunca são enviadas a serviços externos) e são aplicadas como classes e
 * variáveis CSS no elemento <html>.
 *
 * highContrast e reduceMotion aceitam null = seguir o sistema operacional
 * (prefers-contrast: more / prefers-reduced-motion: reduce). Ao alternar,
 * o visitante passa a sobrescrever a preferência do sistema.
 */
export interface A11yPrefs {
  textScale: number;
  lineHeight: boolean;
  letterSpacing: boolean;
  wordSpacing: boolean;
  highContrast: boolean | null;
  readableFont: boolean;
  highlightLinks: boolean;
  highlightHeadings: boolean;
  reduceMotion: boolean | null;
  readingGuide: boolean;
  vlibras: boolean;
}

export const STORAGE_KEY = 'a11y-prefs';
export const MIN_SCALE = 0.9;
export const MAX_SCALE = 2;
export const SCALE_STEP = 0.1;

export const DEFAULT_PREFS: A11yPrefs = {
  textScale: 1,
  lineHeight: false,
  letterSpacing: false,
  wordSpacing: false,
  highContrast: null,
  readableFont: false,
  highlightLinks: false,
  highlightHeadings: false,
  reduceMotion: null,
  readingGuide: false,
  vlibras: false,
};

/** Classes aplicadas no <html> para cada preferência booleana */
const CLASSES: Partial<Record<keyof A11yPrefs, string>> = {
  lineHeight: 'a11y-line-height',
  letterSpacing: 'a11y-letter-spacing',
  wordSpacing: 'a11y-word-spacing',
  readableFont: 'a11y-readable-font',
  highlightLinks: 'a11y-highlight-links',
  highlightHeadings: 'a11y-highlight-headings',
};

type BooleanPref = 'lineHeight' | 'letterSpacing' | 'wordSpacing' | 'readableFont' | 'highlightLinks' | 'highlightHeadings' | 'readingGuide' | 'vlibras';

@Injectable({ providedIn: 'root' })
export class A11yPreferencesService {
  private readonly document = inject(DOCUMENT);

  readonly prefs = signal<A11yPrefs>(this.load());

  private readonly systemContrast = signal(this.media('(prefers-contrast: more)'));
  private readonly systemReducedMotion = signal(this.media('(prefers-reduced-motion: reduce)'));

  /** Valores efetivos, considerando o sistema quando não há escolha explícita */
  readonly highContrast = computed(() => this.prefs().highContrast ?? this.systemContrast());
  readonly reduceMotion = computed(() => this.prefs().reduceMotion ?? this.systemReducedMotion());
  readonly textPercent = computed(() => Math.round(this.prefs().textScale * 100));
  readonly isDefault = computed(() => JSON.stringify(this.prefs()) === JSON.stringify(DEFAULT_PREFS));

  constructor() {
    this.watchMedia('(prefers-contrast: more)', this.systemContrast);
    this.watchMedia('(prefers-reduced-motion: reduce)', this.systemReducedMotion);

    effect(() => {
      const prefs = this.prefs();
      this.apply(prefs, this.highContrast(), this.reduceMotion());
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
      } catch {
        // Sem armazenamento (modo privado): as preferências valem só para a sessão
      }
    });
  }

  toggle(key: BooleanPref): void {
    this.prefs.update((p) => ({ ...p, [key]: !p[key] }));
  }

  toggleContrast(): void {
    this.prefs.update((p) => ({ ...p, highContrast: !this.highContrast() }));
  }

  toggleReduceMotion(): void {
    this.prefs.update((p) => ({ ...p, reduceMotion: !this.reduceMotion() }));
  }

  increaseText(): void {
    this.setScale(this.prefs().textScale + SCALE_STEP);
  }

  decreaseText(): void {
    this.setScale(this.prefs().textScale - SCALE_STEP);
  }

  resetText(): void {
    this.setScale(1);
  }

  reset(): void {
    this.prefs.set({ ...DEFAULT_PREFS });
  }

  private setScale(value: number): void {
    const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(value * 10) / 10));
    this.prefs.update((p) => ({ ...p, textScale: scale }));
  }

  private apply(prefs: A11yPrefs, highContrast: boolean, reduceMotion: boolean): void {
    const root = this.document.documentElement;
    root.style.setProperty('--a11y-text-scale', String(prefs.textScale));
    root.classList.toggle('a11y-large-text', prefs.textScale >= 1.3);
    for (const [key, className] of Object.entries(CLASSES)) {
      root.classList.toggle(className!, !!prefs[key as keyof A11yPrefs]);
    }
    root.classList.toggle('a11y-reduce-motion', reduceMotion);
    root.classList.add('a11y-ready');
    if (highContrast) root.setAttribute('data-contrast', 'high');
    else root.removeAttribute('data-contrast');
  }

  private load(): A11yPrefs {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_PREFS };
      const parsed = JSON.parse(raw) as Partial<A11yPrefs>;
      return sanitize({ ...DEFAULT_PREFS, ...parsed });
    } catch {
      return { ...DEFAULT_PREFS };
    }
  }

  private media(query: string): boolean {
    return !!this.document.defaultView?.matchMedia?.(query).matches;
  }

  private watchMedia(query: string, target: { set(value: boolean): void }): void {
    const list = this.document.defaultView?.matchMedia?.(query);
    list?.addEventListener?.('change', (event) => target.set(event.matches));
  }
}

/** Garante tipos válidos mesmo se o localStorage tiver sido editado manualmente */
export function sanitize(prefs: A11yPrefs): A11yPrefs {
  const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback);
  const tri = (v: unknown) => (typeof v === 'boolean' ? v : null);
  const scale = typeof prefs.textScale === 'number' && isFinite(prefs.textScale) ? prefs.textScale : 1;
  return {
    textScale: Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(scale * 10) / 10)),
    lineHeight: bool(prefs.lineHeight, false),
    letterSpacing: bool(prefs.letterSpacing, false),
    wordSpacing: bool(prefs.wordSpacing, false),
    highContrast: tri(prefs.highContrast),
    readableFont: bool(prefs.readableFont, false),
    highlightLinks: bool(prefs.highlightLinks, false),
    highlightHeadings: bool(prefs.highlightHeadings, false),
    reduceMotion: tri(prefs.reduceMotion),
    readingGuide: bool(prefs.readingGuide, false),
    vlibras: bool(prefs.vlibras, false),
  };
}
