import { Signal, computed, inject } from '@angular/core';
import { Lang } from '../../i18n/i18n';
import { I18nService } from '../../i18n/i18n.service';
import { PLAYGROUND_STRINGS, PlaygroundStrings } from '../playground-strings';

/** Textos compartilhados do playground no idioma atual (reage à troca de idioma) */
export function playgroundText(): Signal<PlaygroundStrings> {
  const i18n = inject(I18nService);
  return computed(() => PLAYGROUND_STRINGS[i18n.lang()]);
}

/** Textos específicos de um jogo ({ 'pt-BR': ..., en: ... }) no idioma atual */
export function localized<T>(dictionary: Record<Lang, T>): Signal<T> {
  const i18n = inject(I18nService);
  return computed(() => dictionary[i18n.lang()]);
}
