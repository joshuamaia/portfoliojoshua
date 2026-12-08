import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { DEFAULT_LANG, Lang, Text, parseLang, tr } from './i18n';
import { UI } from './ui-strings';

const STORAGE_KEY = 'lang';

/**
 * Idioma da interface. Ordem de prioridade: ?lang= na URL, preferência salva, pt-BR.
 * O idioma do navegador não troca o idioma sozinho: o conteúdo principal é pt-BR e a
 * alternância é sempre uma escolha explícita do visitante (controle no cabeçalho).
 */
@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly document = inject(DOCUMENT);

  readonly lang = signal<Lang>(this.initialLang());
  readonly ui = computed(() => UI[this.lang()]);
  readonly isEnglish = computed(() => this.lang() === 'en');

  constructor() {
    effect(() => {
      const lang = this.lang();
      this.document.documentElement.lang = lang;
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch {
        // Armazenamento indisponível: o idioma vale só para a sessão
      }
    });
  }

  /** Traduz um texto de dados (pt/en) para o idioma atual */
  t(text: Text): string {
    return tr(text, this.lang());
  }

  setLang(lang: Lang): void {
    this.lang.set(lang);
  }

  toggle(): void {
    this.lang.update((lang) => (lang === 'en' ? 'pt-BR' : 'en'));
  }

  private initialLang(): Lang {
    const fromUrl = parseLang(new URLSearchParams(this.document.defaultView?.location.search ?? '').get('lang'));
    if (fromUrl) return fromUrl;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {}
    return parseLang(saved) ?? DEFAULT_LANG;
  }
}
