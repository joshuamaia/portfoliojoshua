import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { L, tr } from '../i18n/i18n';
import { I18nService } from '../i18n/i18n.service';
import { UiStrings } from '../i18n/ui-strings';

import { canonicalUrl } from './site';

export { SITE_URL, SHARE_IMAGE, canonicalUrl } from './site';

export type SeoKey = keyof UiStrings['meta'];

/** Dados de rota usados pelo SEO: chave dos textos e, opcionalmente, um título específico */
export interface SeoRouteData {
  seo?: SeoKey;
  seoTitle?: L;
}

/**
 * Metadados por página e idioma: título, description, canonical, Open Graph,
 * Twitter Cards e hreflang. O conteúdo é o mesmo usado no HTML pré-renderizado.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly i18n = inject(I18nService);

  private readonly current = signal<{ path: string; data: SeoRouteData }>({ path: '/', data: { seo: 'home' } });

  constructor() {
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)).subscribe((event) => {
      this.current.set({ path: event.urlAfterRedirects.split(/[?#]/)[0] || '/', data: this.deepestData() });
    });
    effect(() => this.apply(this.current().path, this.current().data));
  }

  private deepestData(): SeoRouteData {
    let route = this.route.snapshot;
    let data: SeoRouteData = {};
    while (route) {
      data = { ...data, ...(route.data as SeoRouteData) };
      route = route.firstChild!;
    }
    return data;
  }

  private apply(path: string, data: SeoRouteData): void {
    const lang = this.i18n.lang();
    const texts = this.i18n.ui().meta[data.seo ?? 'home'];
    const pageTitle = data.seoTitle ? `${tr(data.seoTitle, lang)} · Joshua Maia Rodrigues` : texts.title;
    const url = canonicalUrl(path, lang);

    this.title.setTitle(pageTitle);
    this.meta.updateTag({ name: 'description', content: texts.description });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: texts.description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:locale', content: lang === 'en' ? 'en_US' : 'pt_BR' });
    this.meta.updateTag({ property: 'og:locale:alternate', content: lang === 'en' ? 'pt_BR' : 'en_US' });
    this.meta.updateTag({ name: 'twitter:title', content: pageTitle });
    this.meta.updateTag({ name: 'twitter:description', content: texts.description });

    this.setLink('canonical', url);
    this.setLink('alternate', canonicalUrl(path, 'pt-BR'), 'pt-BR');
    this.setLink('alternate', canonicalUrl(path, 'en'), 'en');
    this.setLink('alternate', canonicalUrl(path, 'pt-BR'), 'x-default');
  }

  private setLink(rel: string, href: string, hreflang?: string): void {
    const head = this.document.head;
    const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`;
    let link = head.querySelector<HTMLLinkElement>(selector);
    if (!link) {
      link = this.document.createElement('link');
      link.rel = rel;
      if (hreflang) link.hreflang = hreflang;
      head.appendChild(link);
    }
    link.href = href;
  }
}
