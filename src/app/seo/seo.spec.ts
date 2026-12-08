import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { I18nService } from '../i18n/i18n.service';
import { clearStoredPreferences } from '../testing/test-icons';
import { SeoService } from './seo.service';
import { canonicalUrl } from './site';

@Component({ template: '<h1>page</h1>' })
class PageComponent {}

describe('SeoService', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    clearStoredPreferences();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: PageComponent, data: { seo: 'home' } },
          { path: 'trabalhos', component: PageComponent, data: { seo: 'experience' } },
          { path: 'explore/skills', component: PageComponent, data: { seo: 'explore', seoTitle: { pt: 'Mapa de competências', en: 'Interactive Skills Map' } } },
        ]),
      ],
    });
    TestBed.inject(SeoService);
    harness = await RouterTestingHarness.create();
  });

  const head = (selector: string) => document.head.querySelector(selector);

  it('sets the home title and description required by the brief (pt-BR)', async () => {
    await harness.navigateByUrl('/');
    TestBed.flushEffects();
    expect(TestBed.inject(Title).getTitle()).toBe('Joshua Maia Rodrigues | Tech Lead | Arquiteto de Software | Java, Spring Boot e Angular');
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toContain('16 anos de experiência');
    expect(head('link[rel="canonical"]:not([hreflang])')?.getAttribute('href')).toBe('https://joshuamr.com.br/');
  });

  it('updates title, Open Graph, Twitter and canonical per page and language', async () => {
    await harness.navigateByUrl('/trabalhos');
    TestBed.flushEffects();
    expect(TestBed.inject(Meta).getTag('property="og:url"')?.content).toBe('https://joshuamr.com.br/trabalhos/');

    TestBed.inject(I18nService).setLang('en');
    TestBed.flushEffects();
    expect(TestBed.inject(Title).getTitle()).toBe('Work experience · Joshua Maia Rodrigues');
    expect(TestBed.inject(Meta).getTag('name="twitter:title"')?.content).toBe('Work experience · Joshua Maia Rodrigues');
    expect(TestBed.inject(Meta).getTag('property="og:locale"')?.content).toBe('en_US');
    expect(head('link[rel="canonical"]:not([hreflang])')?.getAttribute('href')).toBe('https://joshuamr.com.br/trabalhos/?lang=en');
  });

  it('declares hreflang alternates', async () => {
    await harness.navigateByUrl('/explore/skills');
    TestBed.flushEffects();
    expect(TestBed.inject(Title).getTitle()).toBe('Mapa de competências · Joshua Maia Rodrigues');
    expect(head('link[hreflang="pt-BR"]')?.getAttribute('href')).toBe('https://joshuamr.com.br/explore/skills/');
    expect(head('link[hreflang="en"]')?.getAttribute('href')).toBe('https://joshuamr.com.br/explore/skills/?lang=en');
    expect(head('link[hreflang="x-default"]')?.getAttribute('href')).toBe('https://joshuamr.com.br/explore/skills/');
  });

  it('builds friendly canonical URLs', () => {
    expect(canonicalUrl('/', 'pt-BR')).toBe('https://joshuamr.com.br/');
    expect(canonicalUrl('/projetos', 'en')).toBe('https://joshuamr.com.br/projetos/?lang=en');
  });
});
