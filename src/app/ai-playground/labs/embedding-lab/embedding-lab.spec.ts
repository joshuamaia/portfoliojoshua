import { clearStoredPreferences } from '../../../testing/test-icons';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EmbeddingLabComponent } from './embedding-lab.component';
import { SNIPPETS } from './embedding-lab.snippets';
import { CODE, SETS } from './embedding.content';
import { LIMITS, buildSpace, fitPoints } from './embedding.engine';

describe('Embedding Lab: motor', () => {
  beforeEach(() => clearStoredPreferences());

  it('frases com as mesmas palavras ficam mais próximas e ordenadas no ranking', () => {
    const s = buildSpace(['o gato come peixe', 'peixe o gato come', 'servidor caiu hoje'], { stopwords: true, idf: true });
    expect(s.matrix[0][1]).toBeCloseTo(1, 10);
    expect(s.matrix[0][2]).toBe(0);
    expect(s.pairs[0]).toEqual(jasmine.objectContaining({ a: 0, b: 1 }));
    expect(s.pairs.length).toBe(3);
    expect(s.projection.points.length).toBe(3);
  });

  it('stopwords e IDF mudam a representação', () => {
    const sentences = ['the cat sleeps', 'the dog barks'];
    expect(buildSpace(sentences, { stopwords: true, idf: true }).matrix[0][1]).toBe(0);
    expect(buildSpace(sentences, { stopwords: false, idf: true }).matrix[0][1]).toBeGreaterThan(0);
    const tf = buildSpace(['a a b', 'b c'], { stopwords: false, idf: false });
    expect(tf.vectors[0].get('a')).toBeUndefined();
    expect(buildSpace(['aa aa bb', 'bb cc'], { stopwords: false, idf: false }).vectors[0].get('aa')).toBe(2);
  });

  it('ajusta pontos ao quadro', () => {
    const pts = fitPoints([{ x: -1, y: 0 }, { x: 1, y: 2 }], 100, 50, 10);
    expect(pts).toEqual([{ x: 10, y: 40 }, { x: 90, y: 10 }]);
    expect(fitPoints([{ x: 0, y: 0 }], 100, 50, 10)).toEqual([{ x: 50, y: 25 }]);
  });
});

describe('Embedding Lab: componente', () => {
  beforeEach(() => clearStoredPreferences());

  function create() {
    TestBed.configureTestingModule({ imports: [EmbeddingLabComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(EmbeddingLabComponent);
    fixture.detectChanges();
    return { fixture, lab: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
  }

  it('mostra a matriz, seleciona pares e atualiza ao editar', () => {
    const { fixture, lab, el } = create();
    const n = SETS[0].pt.length;
    expect(el.querySelectorAll('.em-matrix tbody tr').length).toBe(n);
    el.querySelectorAll<HTMLButtonElement>('.em-cell')[2].click();
    fixture.detectChanges();
    expect([lab.pairA(), lab.pairB()]).toEqual([0, 3]);
    expect(el.querySelector('.em-formula')!.textContent).toContain('cos(θ)');
    lab.edit(3, lab.sentences()[0]);
    fixture.detectChanges();
    expect(lab.detail()!.cosine).toBeCloseTo(1, 10);
  });

  it('respeita os limites de frases e mantém o par válido ao remover', () => {
    const { lab } = create();
    while (lab.sentences().length < LIMITS.max) lab.add();
    lab.add();
    expect(lab.sentences().length).toBe(LIMITS.max);
    lab.selectPair(6, 7);
    lab.remove(7);
    expect(lab.pairB()).toBeLessThan(lab.sentences().length);
    expect(lab.pairA()).not.toBe(lab.pairB());
    while (lab.sentences().length > LIMITS.min) lab.remove(0);
    lab.remove(0);
    expect(lab.sentences().length).toBe(LIMITS.min);
    lab.load(SETS[2]);
    expect(lab.space().pairs.every((p) => p.score < 0.5)).toBeTrue();
  });

  it('os trechos de código citados existem', () => {
    for (const c of CODE) expect(SNIPPETS[c.id]).withContext(c.id).toBeDefined();
  });
});
