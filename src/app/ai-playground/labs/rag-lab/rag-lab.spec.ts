import { clearStoredPreferences } from '../../../testing/test-icons';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { settle } from '../../shared/ai-testing';
import { RagLabComponent } from './rag-lab.component';
import { SNIPPETS } from './rag-lab.snippets';
import { CODE, SAMPLE_DOCS } from './rag.content';
import { Hit, RagDocument, Retrieval, applyThreshold, buildIndex, isComplete, buildPrompt, extractiveAnswer, retrieve, semanticRetrieve, verifyAnswer } from './rag.engine';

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

describe('RAG Lab: recuperação semântica, limiar e verificação', () => {
  beforeEach(() => clearStoredPreferences());

  const small: RagDocument[] = [
    { id: 'deploy', title: 'Deploy', text: 'O deploy canário envia 5% do tráfego para a nova versão. O rollback é automático quando a taxa de erro passa de 2%.' },
    { id: 'ferias', title: 'Férias', text: 'Férias devem ser pedidas com 30 dias de antecedência. O gestor aprova o pedido no portal interno.' },
    { id: 'cafe', title: 'Café', text: 'A cafeteria abre às sete horas e fecha às dezoito horas.' },
  ];

  it('ordena pelo cosseno dos vetores fornecidos e descarta score ≤ 0', () => {
    const index = buildIndex(small, 800, 0);
    expect(index.chunks.length).toBe(3);
    const vectors = [
      [0.6, 0.8, 0],
      [1, 0, 0],
      [0, 0, 1],
    ];
    const r = semanticRetrieve(index, vectors, [1, 0, 0], 'Como pedir férias?', 5);
    expect(r.hits.map((h) => h.chunk.docId)).toEqual(['ferias', 'deploy']);
    expect(r.hits[0].score).toBeCloseTo(1, 12);
    expect(r.hits[1].score).toBeCloseTo(0.6, 12);
    expect(r.candidates).toBe(3);
    expect(r.queryTerms).toEqual(['pedir', 'ferias']);
    expect(r.hits[0].matched).toEqual(['ferias']);
    // ignora a sobreposição lexical: um vetor oposto não entra mesmo com termos em comum
    expect(semanticRetrieve(index, vectors, [-1, 0, 0], 'férias', 5).hits).toEqual([]);
  });

  it('respeita os limites de K (mínimo 1, máximo 8)', () => {
    const many: RagDocument[] = Array.from({ length: 10 }, (_, i) => ({ id: `d${i}`, title: `Doc ${i}`, text: `Documento número ${i} sobre o assunto ${i}.` }));
    const index = buildIndex(many, 800, 0);
    expect(index.chunks.length).toBe(10);
    const vectors = index.chunks.map((_, i) => [1, i / 10]);
    const q = [1, 0];
    expect(semanticRetrieve(index, vectors, q, 'assunto', 3).hits.length).toBe(3);
    expect(semanticRetrieve(index, vectors, q, 'assunto', 0).hits.length).toBe(1);
    expect(semanticRetrieve(index, vectors, q, 'assunto', -5).hits.length).toBe(1);
    expect(semanticRetrieve(index, vectors, q, 'assunto', 99).hits.length).toBe(8);
    const top = semanticRetrieve(index, vectors, q, 'assunto', 8).hits;
    expect(top[0].chunk.docId).toBe('d0');
    for (let i = 1; i < top.length; i++) expect(top[i - 1].score).toBeGreaterThanOrEqual(top[i].score);
  });

  it('o limiar remove trechos abaixo do mínimo sem alterar o original', () => {
    const index = buildIndex(small, 800, 0);
    const r: Retrieval = { queryTerms: ['x'], candidates: 3, hits: index.chunks.map((chunk, i) => ({ chunk, score: [0.9, 0.5, 0.2][i], matched: [] })) };
    const t = applyThreshold(r, 0.5);
    expect(t.hits.map((h) => h.score)).toEqual([0.9, 0.5]);
    expect(t.queryTerms).toEqual(['x']);
    expect(t.candidates).toBe(3);
    expect(r.hits.length).toBe(3);
    expect(applyThreshold(r, 0.95).hits).toEqual([]);
    expect(applyThreshold(r, 0).hits.length).toBe(3);
  });

  describe('verifyAnswer', () => {
    const hitsOf = (): Hit[] => buildIndex(small, 800, 0).chunks.map((chunk) => ({ chunk, score: 1, matched: [] }));
    const question = 'Como funciona o rollback do deploy?';

    it('frase copiada de um trecho é verificada com a fonte certa', () => {
      const hits = hitsOf();
      const [v] = verifyAnswer('O gestor aprova o pedido no portal interno.', hits, question);
      expect(v.source).toBe(2);
      expect(v.support).toBe(1);
      expect(v.repeated).toBeFalsy();
      expect(v.echo).toBeFalsy();
      expect(verifyAnswer('A cafeteria abre às sete horas.', hits, question)[0].source).toBe(3);
      expect(verifyAnswer('O rollback é automático quando a taxa de erro passa de 2%.', hits, question)[0].source).toBe(1);
    });

    it('frase que só repete a pergunta não é verificada e é marcada como eco', () => {
      const hits = hitsOf();
      const [v] = verifyAnswer('O rollback do deploy funciona.', hits, question);
      expect(v.source).toBeNull();
      expect(v.support).toBe(0);
      expect(v.echo).toBeTrue();
      // sem pergunta, os mesmos termos contam como apoio
      expect(verifyAnswer('O rollback do deploy funciona.', hits)[0].source).toBe(1);
    });

    it('frases repetidas são marcadas e não verificadas', () => {
      const out = verifyAnswer('O gestor aprova o pedido no portal. o gestor aprova o pedido no portal.', hitsOf(), question);
      expect(out.length).toBe(2);
      expect(out[0].source).toBe(2);
      expect(out[0].repeated).toBeFalsy();
      expect(out[1].repeated).toBeTrue();
      expect(out[1].source).toBeNull();
      expect(out[1].support).toBe(0);
    });

    it('texto sem relação não tem apoio; resposta vazia não gera frases', () => {
      const hits = hitsOf();
      const [v] = verifyAnswer('A capital da Austrália é Camberra.', hits, question);
      expect(v.source).toBeNull();
      expect(v.support).toBe(0);
      expect(v.echo).toBeFalsy();
      const [partial] = verifyAnswer('O gestor aprova viagens à Lua e a Marte.', hits, question);
      expect(partial.support).toBeLessThan(0.5);
      expect(partial.source).toBeNull();
      expect(verifyAnswer('', hits, question)).toEqual([]);
      expect(verifyAnswer('   ', hits, question)).toEqual([]);
      expect(verifyAnswer('O gestor aprova o pedido.', [], question)[0].source).toBeNull();
    });
  });
});
