import { Signal, computed, inject } from '@angular/core';
import { L } from '../../i18n/i18n';
import { I18nService } from '../../i18n/i18n.service';

/** Estrutura de textos pt/en convertida para strings no idioma atual (inclusive aninhadas) */
export type Localized<T> = T extends L ? string : T extends readonly (infer U)[] ? Localized<U>[] : T extends object ? { [K in keyof T]: Localized<T[K]> } : T;

function isL(v: unknown): v is L {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && Object.keys(v).length === 2 && typeof (v as L).pt === 'string' && typeof (v as L).en === 'string';
}

export function localize<T>(value: T, en: boolean): Localized<T> {
  if (isL(value)) return (en ? value.en : value.pt) as Localized<T>;
  if (Array.isArray(value)) return value.map((v) => localize(v, en)) as Localized<T>;
  if (typeof value === 'object' && value !== null) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = localize(v, en);
    return out as Localized<T>;
  }
  return value as Localized<T>;
}

/** Textos da ferramenta no idioma atual (recalculados ao trocar de idioma) */
export function toolPairs<T extends object>(texts: T): Signal<Localized<T>> {
  const i18n = inject(I18nService);
  const pt = localize(texts, false);
  const en = localize(texts, true);
  return computed(() => (i18n.lang() === 'en' ? en : pt));
}

/** Preenche {nome} no texto com os parâmetros */
export function fill(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in params ? String(params[k]) : m));
}
