import { TestBed } from '@angular/core/testing';
import { RouterModule, provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { A11yPanelComponent } from './a11y/a11y-panel.component';
import { ReadingGuideComponent } from './a11y/reading-guide.component';
import { MenuModule } from './menu/menu.module';
import { RodapeComponent } from './rodape/rodape.component';
import { SharedModule } from './shared/shared.module';
import { TopoComponent } from './topo/topo.component';
import { clearStoredPreferences } from './testing/test-icons';

describe('AppComponent', () => {
  beforeEach(() => {
    clearStoredPreferences();
    TestBed.configureTestingModule({
      imports: [RouterModule, SharedModule, MenuModule, A11yPanelComponent, ReadingGuideComponent],
      declarations: [AppComponent, TopoComponent, RodapeComponent],
      providers: [provideRouter([])],
    });
  });

  function render() {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('renders the landmarks: header, navigation, main and footer', () => {
    const { el } = render();
    expect(el.querySelector('header.site-header')).not.toBeNull();
    expect(el.querySelector('nav[aria-label]')).not.toBeNull();
    expect(el.querySelector('main#conteudo router-outlet')).not.toBeNull();
    expect(el.querySelector('footer.site-footer')).not.toBeNull();
  });

  it('offers a skip link to the main content as the first focusable element', () => {
    const { el } = render();
    const first = el.querySelector('a, button');
    expect(first?.getAttribute('href')).toBe('#conteudo');
    expect(first?.textContent?.trim()).toBe('Pular para o conteúdo principal');
  });

  it('keeps the existing navigation and adds Projects, Dev Playground, Engineering Playground, AI Playground and Professional Tools (pt-BR by default)', () => {
    const { el } = render();
    const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('.nav-link-x')).map((a) => [
      a.textContent?.trim(),
      a.getAttribute('href'),
    ]);
    expect(links).toEqual([
      ['Início', '/'],
      ['Experiência', '/trabalhos'],
      ['Projetos', '/projetos'],
      ['Formação', '/escolaridades'],
      ['Certificações', '/certificados'],
      ['Explorar', '/explore'],
      ['Dev Playground', '/playground'],
      ['Engineering Playground', '/engineering-playground'],
      ['AI Playground', '/ai-playground'],
      ['Professional Tools', '/professional-tools'],
    ]);
    expect(document.documentElement.lang).toBe('pt-BR');
  });

  it('switches the interface language with an accessible control and persists the choice', () => {
    const { fixture, el } = render();
    const button = el.querySelector<HTMLButtonElement>('.lang-btn')!;
    expect(button.textContent?.trim()).toBe('EN – Switch to English');
    expect(button.querySelector('[lang="en"]')).not.toBeNull();

    button.click();
    fixture.detectChanges();
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem('lang')).toBe('en');
    expect(el.querySelector('.nav-link-x')?.textContent?.trim()).toBe('Home');
    expect(button.textContent?.trim()).toBe('PT – Mudar para português');
  });

  it('keeps the resume viewer and the accessibility panel available on every page', () => {
    const { el } = render();
    expect(el.querySelector('button[aria-label="Ver currículo"]')).not.toBeNull();
    expect(el.querySelector('button.a11y-fab[aria-label="Abrir painel de acessibilidade"]')).not.toBeNull();
  });

  it('opens external links safely', () => {
    const { el } = render();
    const external = Array.from(el.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]'));
    expect(external.length).toBeGreaterThan(0);
    external.forEach((a) => expect(a.rel).toContain('noopener'));
  });
});
