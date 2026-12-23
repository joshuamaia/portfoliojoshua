import { clearStoredPreferences } from '../../../testing/test-icons';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { settle } from '../../shared/ai-testing';
import { RagLabComponent } from './rag-lab.component';
import { SNIPPETS } from './rag-lab.snippets';
import { CODE, SAMPLE_DOCS } from './rag.content';
import { RagDocument, buildIndex, isComplete, buildPrompt, extractiveAnswer, retrieve } from './rag.engine';

const docs: RagDocument[] = SAMPLE_DOCS.map((d) => ({ id: d.id, title: d.title.pt, text: d.text.pt }));

describe('RAG Lab: motor', () => {
  beforeEach(() => clearStoredPreferences());

  it('indexa todos os documentos em chunks com índice invertido coerente', () => {
    const index = buildIndex(docs, 300, 60);
    expect(new Set(index.chunks.map((c) => c.docId)).size).toBe(docs.length);
    for (const [term, list] of index.inverted) for (const i of list) expect(index.chunks[i].terms).toContain(term);
    expect(index.vectors.length).toBe(index.chunks.length);
    expect(buildIndex(docs, 800, 0).chunks.length).toBeLessThan(index.chunks.length);
  });

  it('recupera o documento certo, respeita o Top-K e não inventa quando não há termos', () => {
    const index = buildIndex(docs, 300, 60);
    const r = retrieve(index, 'Qual o tempo de resposta para um incidente SEV1?', 2);
    expect(r.hits.length).toBe(2);
    expect(r.hits[0].chunk.docId).toBe('incidentes');
    expect(r.hits[0].score).toBeGreaterThanOrEqual(r.hits[1].score);
    expect(r.hits[0].matched).toContain('sev1');
    expect(retrieve(index, 'capital da Austrália', 3).hits).toEqual([]);
    expect(retrieve(index, 'férias', 99).hits.length).toBeLessThanOrEqual(8);
  });

  it('monta o contexto numerado e responde de forma extrativa com a fonte', () => {
    const index = buildIndex(docs, 300, 60);
    const q = 'Com quanta antecedência devo pedir férias?';
    const r = retrieve(index, q, 3);
    const prompt = buildPrompt(r.hits, q, { system: 'SYS', context: 'CTX', question: 'Q' });
    expect(prompt.startsWith('SYS\n\nCTX:\n[1] (Política de férias')).toBeTrue();
    expect(prompt.endsWith(`Q: ${q}`)).toBeTrue();
    const answer = extractiveAnswer(index, r.hits, q);
    expect(answer[0].text).toContain('30 dias de antecedência');
    expect(answer[0].source).toBe(1);
    expect(extractiveAnswer(index, [], q)).toEqual([]);
    const sev = 'Qual o tempo de resposta para um incidente SEV1?';
    const sevAnswer = extractiveAnswer(index, retrieve(index, sev, 3).hits, sev);
    expect(sevAnswer.map((a) => a.text).join(' ')).toContain('15 minutos');
    expect(sevAnswer.every((a) => isComplete(a.text))).toBeTrue();
    expect(isComplete('menos 7 dias.')).toBeFalse();
    expect(isComplete('O gestor aprova em até')).toBeFalse();
  });
});

describe('RAG Lab: componente', () => {
  beforeEach(() => clearStoredPreferences());

  it('executa o pipeline, conta tokens do contexto e mostra as fontes', async () => {
    TestBed.configureTestingModule({ imports: [RagLabComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(RagLabComponent);
    const lab = fixture.componentInstance;
    const el: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    expect(lab.counts()[4]).toBeNull();
    lab.ask('Como funciona o rollback no deploy canário?');
    await settle(fixture, () => lab.promptTokens.hasValue() && lab.stage() >= 7, 250);
    expect(lab.hits()[0].chunk.docId).toBe('deploy');
    expect(lab.counts()[5]).toBeGreaterThan(50);
    expect(el.querySelectorAll('.rg-hit').length).toBe(lab.hits().length);
    expect(lab.hits().length).toBeLessThanOrEqual(lab.topK());
    expect(el.querySelector('.rg-hit mark')).not.toBeNull();
    expect(el.querySelector('.rg-prompt')!.textContent).toContain('[1]');
    expect(el.querySelectorAll('.rg-done').length).toBe(7);
  });

  it('adiciona e remove documentos com validação e ajusta a sobreposição', () => {
    TestBed.configureTestingModule({ imports: [RagLabComponent], providers: [provideRouter([])] });
    const lab = TestBed.createComponent(RagLabComponent).componentInstance;
    lab.addDoc();
    expect(lab.addError()).toBeTrue();
    lab.newTitle.set('Cardápio');
    lab.newText.set('O refeitório serve feijoada às quartas-feiras.');
    lab.addDoc();
    expect(lab.docs().length).toBe(SAMPLE_DOCS.length + 1);
    lab.ask('Quando tem feijoada?');
    expect(lab.hits()[0].chunk.docTitle).toBe('Cardápio');
    lab.removeDoc(lab.docs().at(-1)!.id);
    expect(lab.hits().length).toBe(0);
    lab.overlap.set(200);
    lab.setSize(200);
    expect(lab.overlap()).toBe(100);
    lab.restore();
    expect(lab.docs().length).toBe(SAMPLE_DOCS.length);
  });

  it('os trechos de código citados existem', () => {
    for (const c of CODE) expect(SNIPPETS[c.id]).withContext(c.id).toBeDefined();
  });
});
