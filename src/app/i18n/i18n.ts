/** Idiomas suportados. pt-BR é o idioma padrão do site. */
export type Lang = 'pt-BR' | 'en';

export const LANGS: Lang[] = ['pt-BR', 'en'];
export const DEFAULT_LANG: Lang = 'pt-BR';

/** Texto disponível nos dois idiomas. Fonte única para Web, PDF e metadados. */
export interface L {
  pt: string;
  en: string;
}

/** Texto localizado ou texto igual nos dois idiomas (nomes próprios, tecnologias). */
export type Text = L | string;

export function tr(text: Text, lang: Lang): string {
  return typeof text === 'string' ? text : lang === 'en' ? text.en : text.pt;
}

export function isLang(value: unknown): value is Lang {
  return value === 'pt-BR' || value === 'en';
}

/** Aceita "pt", "pt-br", "en", "en-US"… */
export function parseLang(value: string | null | undefined): Lang | null {
  const v = (value ?? '').trim().toLowerCase();
  if (v.startsWith('pt')) return 'pt-BR';
  if (v.startsWith('en')) return 'en';
  return null;
}
