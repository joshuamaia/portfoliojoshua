import { clearStoredPreferences } from '../../../testing/test-icons';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { settle } from '../../shared/ai-testing';
import { SNIPPETS } from './tokenization-lab.snippets';
import { TokenizationLabComponent } from './tokenization-lab.component';
import { CODE, PAIRS } from './tokenization.content';

describe('Tokenization Lab', () => {
  beforeEach(() => clearStoredPreferences());

  let fixture: ComponentFixture<TokenizationLabComponent>;
  let lab: TokenizationLabComponent;
  let el: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [TokenizationLabComponent], providers: [provideRouter([])] });
    fixture = TestBed.createComponent(TokenizationLabComponent);
    lab = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
    await settle(fixture, () => lab.result.hasValue() && lab.comparison.hasValue());
  });

  it('tokeniza em tempo real com o tokenizador real e mostra métricas', async () => {
    lab.setText('hello world');
    await settle(fixture, () => !lab.result.loading() && lab.tokenCount() === 2);
    expect(lab.result.value()!.ids).toEqual([15339, 1917]);
    const tokens = [...el.querySelectorAll('.tz-tok[role=option]')].map((t) => t.textContent);
    expect(tokens).toEqual(['hello', '·world']);
    expect(lab.stats()).toEqual(jasmine.objectContaining({ chars: 11, words: 2, bytes: 11, tokens: 2 }));
    lab.view.set('ids');
    fixture.detectChanges();
    expect(el.querySelector('.tz-tok[role=option]')!.textContent).toBe('15339');
  });

  it('mapeia texto ↔ token pelo cursor e pelo teclado', async () => {
    lab.setText('hello world again');
    await settle(fixture, () => !lab.result.loading() && lab.tokenCount() === 3);
    const area = el.querySelector('textarea')!;
    area.setSelectionRange(8, 8);
    area.dispatchEvent(new MouseEvent('click'));
    expect(lab.selected()).toBe(1);
    expect(lab.current()!.piece.text).toBe(' world');
    fixture.detectChanges();
    const list = el.querySelector<HTMLElement>('[role=listbox]')!;
    list.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    expect(lab.selected()).toBe(2);
    list.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    expect(lab.selected()).toBe(1);
    fixture.detectChanges();
    expect(el.querySelector('[aria-selected=true]')!.getAttribute('tabindex')).toBe('0');
  });

  it('agrupa emoji em vários tokens e explica', async () => {
    lab.setText('🤖');
    await settle(fixture, () => !lab.result.loading() && lab.tokenCount() > 0);
    expect(lab.pieces().length).toBe(1);
    expect(lab.pieces()[0].ids.length).toBeGreaterThan(1);
    expect(lab.current()!.hex).toBe('F0 9F A4 96');
  });

  it('limpa, restaura e limita o tamanho da entrada', async () => {
    lab.setText('');
    fixture.detectChanges();
    expect(el.querySelector('[role=listbox]')).toBeNull();
    lab.setText('x'.repeat(5000));
    expect(lab.text().length).toBe(4000);
    lab.reset();
    expect(lab.text()).toContain('tokenização');
  });

  it('compara português e inglês com contagens reais', () => {
    const cmp = lab.comparison.value()!;
    expect(cmp.rows.length).toBe(PAIRS.length);
    expect(cmp.rows[0]).toEqual(jasmine.objectContaining({ enTokens: 7 }));
    expect(cmp.pt).toBeGreaterThan(cmp.en);
    expect(el.querySelectorAll('.tz-compare tbody tr').length).toBe(PAIRS.length);
  });

  it('os trechos de código citados existem', () => {
    for (const c of CODE) expect(SNIPPETS[c.id]).withContext(c.id).toBeDefined();
  });
});

describe('Tokenization Lab: vocabulários e tokenizadores de modelos abertos', () => {
  beforeEach(() => clearStoredPreferences());

  async function create() {
    TestBed.configureTestingModule({ imports: [TokenizationLabComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(TokenizationLabComponent);
    const lab = fixture.componentInstance;
    fixture.detectChanges();
    await settle(fixture, () => lab.result.hasValue());
    return { fixture, lab, el: fixture.nativeElement as HTMLElement };
  }

  it('oferece os 4 vocabulários locais e 3 tokenizadores de modelos abertos', async () => {
    const { lab } = await create();
    expect(lab.encoding()).toBe('cl100k_base');
    expect(lab.encodings.map((e) => e.id)).toEqual(['cl100k_base', 'o200k_base', 'p50k_base', 'r50k_base']);
    for (const e of lab.encodings) {
      expect(e.models.pt).withContext(e.id).toBeTruthy();
      expect(e.models.en).withContext(e.id).toBeTruthy();
      expect(e.sizeMb).toBeGreaterThan(0);
    }
    expect(lab.hfModels.map((m) => m.id)).toEqual(['smollm2-135m', 'qwen2.5-0.5b', 'minilm-l6']);
    expect(lab.hfModels.every((m) => !!m && !!m.name && !!m.repo)).toBeTrue();
    expect(lab.hfModels.find((m) => m.id === 'minilm-l6')!.task).toBe('feature-extraction');
  });

  it('pede confirmação antes de baixar e cancela sem download', async () => {
    const { fixture, lab } = await create();
    expect(lab.hfState()).toEqual({});
    expect(lab.cross.value()).toBeFalsy();
    expect(lab.cross.loading()).toBeFalse();
    lab.askTokenizer('qwen2.5-0.5b');
    fixture.detectChanges();
    expect(lab.hfState()).toEqual({ 'qwen2.5-0.5b': 'confirm' });
    // “confirm” não é “ready”: a comparação continua sem carregar nada
    expect(lab.cross.loading()).toBeFalse();
    expect(lab.cross.value()).toBeFalsy();
    lab.askTokenizer('minilm-l6');
    lab.cancelTokenizer('qwen2.5-0.5b');
    expect(lab.hfState()).toEqual({ 'minilm-l6': 'confirm' });
    lab.cancelTokenizer('minilm-l6');
    lab.cancelTokenizer('inexistente');
    expect(lab.hfState()).toEqual({});
    expect(lab.hfProgress()).toEqual({});
    expect(lab.crossOn()).toBeFalse();
  });

  it('fmt substitui os marcadores do texto', async () => {
    const { lab } = await create();
    expect(lab.fmt('Baixar tokenizador ({mb} MB)', { mb: 2.5 })).toBe('Baixar tokenizador (2.5 MB)');
    expect(lab.fmt('{a}-{b}-{a}', { a: 1, b: 'x' })).toBe('1-x-{a}');
    expect(lab.fmt('sem marcadores', { a: 1 })).toBe('sem marcadores');
  });
});
