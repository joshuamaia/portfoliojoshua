import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { I18nService } from '../../i18n/i18n.service';
import { CodeEditorComponent, indent, tokensByLine } from './code-editor.component';
import { isComposing, isEditableTarget } from './keyboard';
import { NumberValueDirective } from './number-value.directive';

@Component({
  imports: [CodeEditorComponent],
  template: `<app-code-editor inputId="t-ed" label="Editor" language="sql" maxHeight="10rem" [(value)]="text" (run)="runs = runs + 1" />`,
})
class HostComponent {
  readonly text = signal('SELECT 1;');
  runs = 0;
}

@Component({
  imports: [NumberValueDirective],
  template: `<input id="n" type="number" [numValue]="n()" (input)="n.set(read($event))" />`,
})
class NumberHostComponent {
  readonly n = signal<number | null>(5);
  read(e: Event): number | null {
    const raw = (e.target as HTMLInputElement).value;
    return raw === '' ? null : Number(raw);
  }
}

function area(): HTMLTextAreaElement {
  return document.getElementById('t-ed') as HTMLTextAreaElement;
}

function typeAt(el: HTMLTextAreaElement, pos: number, text: string): void {
  el.setSelectionRange(pos, pos);
  el.setRangeText(text, pos, pos, 'end');
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('Editor de código compartilhado', () => {
  beforeEach(() => {
    TestBed.inject(I18nService).setLang('pt-BR');
  });

  it('divide os tokens em linhas sem perder comentários de várias linhas', () => {
    const lines = tokensByLine([
      { kind: 'keyword', text: 'SELECT' },
      { kind: 'plain', text: ' 1;\n' },
      { kind: 'comment', text: '/* a\nb */' },
      { kind: 'plain', text: '\n' },
    ]);
    expect(lines.length).toBe(4);
    expect(lines[1]).toEqual([{ kind: 'comment', text: '/* a' }]);
    expect(lines[2]).toEqual([{ kind: 'comment', text: 'b */' }]);
    expect(lines[3]).toEqual([]);
  });

  it('digitação no meio do texto atualiza o modelo sem reescrever o campo nem mover o cursor', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const el = area();
    el.focus();
    typeAt(el, 6, ' DISTINCT');
    fixture.detectChanges();
    expect(fixture.componentInstance.text()).toBe('SELECT DISTINCT 1;');
    expect(el.selectionStart).toBe(15);
    expect(document.activeElement).toBe(el);
    // texto temporariamente inválido é mantido como está
    typeAt(el, el.value.length, " WHERE x = '");
    fixture.detectChanges();
    expect(fixture.componentInstance.text()).toBe("SELECT DISTINCT 1; WHERE x = '");
    expect(el.value).toBe(fixture.componentInstance.text());
  });

  it('destaca a sintaxe e expõe rótulo e dica de teclado ao leitor de tela', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('.ce-code .tk-keyword')?.textContent).toBe('SELECT');
    expect(area().getAttribute('aria-label')).toBe('Editor');
    const hint = document.getElementById(area().getAttribute('aria-describedby')!);
    expect(hint?.textContent).toContain('Esc');
    expect(host.querySelector('.ce-code')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('renderiza só a janela de linhas visíveis em textos longos e acompanha a rolagem', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.text.set(Array.from({ length: 3000 }, (_, i) => `SELECT ${i};`).join('\n'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const rendered = host.querySelectorAll('.ce-line').length;
    expect(rendered).toBeGreaterThan(5);
    expect(rendered).toBeLessThan(200);
    const el = area();
    el.scrollTop = el.scrollHeight;
    el.dispatchEvent(new Event('scroll'));
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    fixture.detectChanges();
    const numbers = [...host.querySelectorAll('.ce-gutter li')].map((li) => Number(li.textContent));
    expect(numbers).toContain(3000);
    expect((host.querySelector('.ce-code code') as HTMLElement).style.transform).toContain(`${-el.scrollTop}px`);
  });

  it('acima do limite desliga o destaque e mantém o campo editável', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.text.set('x'.repeat(200_000));
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.ce-code')).toBeNull();
    expect(area().value.length).toBe(200_000);
  });

  it('Ctrl+Enter executa; Tab indenta e Esc libera o Tab para sair do editor', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const el = area();
    el.focus();
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true }));
    expect(fixture.componentInstance.runs).toBe(1);
    el.setSelectionRange(0, 0);
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    el.dispatchEvent(tab);
    expect(tab.defaultPrevented).toBeTrue();
    fixture.detectChanges();
    expect(fixture.componentInstance.text()).toBe('  SELECT 1;');
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    const tab2 = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    el.dispatchEvent(tab2);
    expect(tab2.defaultPrevented).withContext('depois de Esc, Tab move o foco').toBeFalse();
  });

  it('indenta e recua blocos de linhas mantendo a seleção', () => {
    const el = document.createElement('textarea');
    document.body.appendChild(el);
    el.value = 'a\nb\nc';
    el.setSelectionRange(0, el.value.length);
    indent(el, false);
    expect(el.value).toBe('  a\n  b\n  c');
    expect([el.selectionStart, el.selectionEnd]).toEqual([0, el.value.length]);
    indent(el, true);
    expect(el.value).toBe('a\nb\nc');
    el.value = 'x\n    y';
    el.setSelectionRange(5, 5);
    indent(el, true);
    expect(el.value).toBe('x\n  y');
    el.remove();
  });

  it('número: não reescreve o campo durante a digitação e sincroniza ao sair', () => {
    const fixture = TestBed.createComponent(NumberHostComponent);
    fixture.detectChanges();
    const el = document.getElementById('n') as HTMLInputElement;
    expect(el.value).toBe('5');
    el.focus();
    el.value = '007';
    el.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.n()).toBe(7);
    expect(el.value).withContext('o que foi digitado continua no campo').toBe('007');
    el.dispatchEvent(new Event('blur'));
    expect(el.value).toBe('7');
    el.blur();
    fixture.componentInstance.n.set(42);
    fixture.detectChanges();
    expect(el.value).toBe('42');
  });

  it('teclas de composição (IME) e alvos editáveis', () => {
    expect(isComposing(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true }))).toBeTrue();
    expect(isComposing(new KeyboardEvent('keydown', { key: 'Enter' }))).toBeFalse();
    const make = (html: string) => {
      const d = document.createElement('div');
      d.innerHTML = html;
      return d.firstElementChild!;
    };
    expect(isEditableTarget(make('<input type="number">'))).toBeTrue();
    expect(isEditableTarget(make('<input type="search">'))).toBeTrue();
    expect(isEditableTarget(make('<textarea></textarea>'))).toBeTrue();
    expect(isEditableTarget(make('<input type="checkbox">'))).toBeFalse();
    expect(isEditableTarget(make('<button>x</button>'))).toBeFalse();
  });
});

describe('Editor: valor externo e análise adiada', () => {
  beforeEach(() => {
    TestBed.inject(I18nService).setLang('pt-BR');
  });

  it('um valor vindo de fora (Formatar, exemplo) chega ao campo; o eco da digitação não reescreve', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = area();
    typeAt(el, 6, ' x');
    fixture.detectChanges();
    expect(fixture.componentInstance.text()).toBe('SELECT x 1;');
    expect(el.selectionStart).toBe(8);
    fixture.componentInstance.text.set('SELECT 2;');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(el.value).toBe('SELECT 2;');
  });

  it('settledText acompanha textos comuns na hora e textos grandes só após a pausa', async () => {
    const { settledText, SETTLE_DELAY_MS } = await import('./settled');
    const src = signal('a');
    const out = TestBed.runInInjectionContext(() => settledText(src, 10));
    TestBed.tick();
    src.set('curto');
    TestBed.tick();
    expect(out()).toBe('curto');
    src.set('x'.repeat(50));
    TestBed.tick();
    expect(out()).toBe('curto');
    src.set('y'.repeat(50));
    TestBed.tick();
    await new Promise((r) => setTimeout(r, SETTLE_DELAY_MS + 50));
    expect(out()).toBe('y'.repeat(50));
  });
});
