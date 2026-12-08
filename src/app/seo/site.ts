/** Constantes do site, sem dependência do Angular (também usadas no build). */
export const SITE_URL = 'https://joshuamr.com.br';
export const SHARE_IMAGE = `${SITE_URL}/assets/og-image.png`;

/** URL canônica: caminhos terminam em "/" (GitHub Pages) e o inglês usa ?lang=en */
export function canonicalUrl(path: string, lang: 'pt-BR' | 'en'): string {
  const clean = path === '/' ? '/' : `${path.replace(/\/+$/, '')}/`;
  return `${SITE_URL}${clean}${lang === 'en' ? '?lang=en' : ''}`;
}
