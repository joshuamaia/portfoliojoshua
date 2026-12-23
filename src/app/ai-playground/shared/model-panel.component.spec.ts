import { TestBed } from '@angular/core/testing';
import { clearStoredPreferences } from '../../testing/test-icons';
import { modelsFor } from '../core/runtime/model-catalog';
import { ModelPanelComponent } from './model-panel.component';

describe('ModelPanel: capacidades verificadas e tarefa do laboratório', () => {
  beforeEach(() => clearStoredPreferences());

  function create(purpose: 'rag' | 'plan' | null) {
    TestBed.configureTestingModule({ imports: [ModelPanelComponent] });
    const fixture = TestBed.createComponent(ModelPanelComponent);
    fixture.componentRef.setInput('task', 'text-generation');
    if (purpose) fixture.componentRef.setInput('purpose', purpose);
    fixture.detectChanges();
    return fixture;
  }

  it('sem tarefa definida: primeiro modelo do catálogo e nenhum aviso', () => {
    const fixture = create(null);
    expect(fixture.componentInstance.selected().id).toBe(modelsFor('text-generation')[0].id);
    expect(fixture.componentInstance.purposeIssue()).toBe('');
  });

  for (const purpose of ['rag', 'plan'] as const) {
    it(`para "${purpose}" nunca pré-seleciona um modelo inadequado quando há opção melhor`, () => {
      const fixture = create(purpose);
      const levels = modelsFor('text-generation').map((m) => m.verified?.[purpose]);
      const chosen = fixture.componentInstance.selected().verified?.[purpose];
      if (levels.includes('ok')) expect(chosen).toBe('ok');
      else if (levels.includes('weak')) expect(chosen).toBe('weak');
    });
  }

  it('mostra as capacidades antes do download e avisa quando o modelo escolhido não serve para a tarefa', () => {
    const fixture = create('rag');
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('.mp-caps li').length).toBe(5);
    const bad = modelsFor('text-generation').find((m) => m.verified && m.verified.rag !== 'ok');
    if (bad) {
      fixture.componentInstance.pick(bad.id);
      fixture.detectChanges();
      expect(el.querySelector('.mp-purpose')?.textContent).toMatch(/Atenção|Warning/);
    }
    const good = modelsFor('text-generation').find((m) => m.verified?.rag === 'ok');
    if (good) {
      fixture.componentInstance.pick(good.id);
      fixture.detectChanges();
      expect(el.querySelector('.mp-purpose')).toBeNull();
    }
  });
});

describe('ModelPanel: desempate pelo idioma', () => {
  beforeEach(() => clearStoredPreferences());

  it('para RAG em português prefere o modelo que conversa bem em português', () => {
    TestBed.configureTestingModule({ imports: [ModelPanelComponent] });
    const fixture = TestBed.createComponent(ModelPanelComponent);
    fixture.componentRef.setInput('task', 'text-generation');
    fixture.componentRef.setInput('purpose', 'rag');
    fixture.detectChanges();
    const m = fixture.componentInstance.selected();
    if (fixture.componentInstance.i18n.lang() !== 'en') expect(m.verified?.['chat-pt']).toBe('ok');
    expect(m.verified?.rag).not.toBe('fail');
  });
});
