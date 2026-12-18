import { Signal, computed, inject } from '@angular/core';
import { L, Lang } from '../../i18n/i18n';
import { I18nService } from '../../i18n/i18n.service';
import { ENGINEERING_STRINGS, EngineeringStrings } from '../engineering-strings';

/** Textos compartilhados do Engineering Playground no idioma atual */
export function engineeringText(): Signal<EngineeringStrings> {
  const i18n = inject(I18nService);
  return computed(() => ENGINEERING_STRINGS[i18n.lang()]);
}

/** Dicionário específico de um laboratório ({ 'pt-BR': ..., en: ... }) no idioma atual */
export function labText<T>(dictionary: Record<Lang, T>): Signal<T> {
  const i18n = inject(I18nService);
  return computed(() => dictionary[i18n.lang()]);
}

/** Textos declarados em pares pt/en, entregues no idioma atual */
export function labPairs<K extends string>(pairs: Record<K, L>): Signal<Record<K, string>> {
  const i18n = inject(I18nService);
  return computed(() => {
    const key = i18n.lang() === 'en' ? 'en' : 'pt';
    return Object.fromEntries(Object.entries<L>(pairs).map(([k, v]) => [k, v[key]])) as Record<K, string>;
  });
}
