import { TestBed } from '@angular/core/testing';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { fontAwesomeIcons } from '../config/font-awesome-icons';
import { Lang } from '../i18n/i18n';
import { I18nService } from '../i18n/i18n.service';

/** Registra os ícones do site na biblioteca do Font Awesome usada nos testes. */
export function registerIcons(): void {
  TestBed.inject(FaIconLibrary).addIcons(...fontAwesomeIcons);
}

/** Remove preferências salvas por testes anteriores (idioma, tema, acessibilidade). */
export function clearStoredPreferences(): void {
  for (const key of ['lang', 'theme', 'a11y-prefs']) {
    try {
      localStorage.removeItem(key);
    } catch {}
  }
  const root = document.documentElement;
  root.removeAttribute('data-contrast');
  root.className = '';
  root.style.removeProperty('--a11y-text-scale');
}

/** Define o idioma da interface no teste */
export function useLang(lang: Lang): void {
  TestBed.inject(I18nService).setLang(lang);
}
