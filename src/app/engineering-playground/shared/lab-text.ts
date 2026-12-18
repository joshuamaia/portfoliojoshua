import { Signal, computed, inject } from '@angular/core';
import { Lang } from '../../i18n/i18n';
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
