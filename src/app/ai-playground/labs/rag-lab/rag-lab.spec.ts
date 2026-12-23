import { clearStoredPreferences } from '../../../testing/test-icons';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { settle } from '../../shared/ai-testing';
import { RagLabComponent } from './rag-lab.component';
import { SNIPPETS } from './rag-lab.snippets';
import { CODE, SAMPLE_DOCS } from './rag.content';
import { Hit, RagDocument, Retrieval, applyThreshold, buildIndex, isComplete, buildPrompt, extractiveAnswer, retrieve, semanticRetrieve, verifyAnswer, compactContext, compactPrompt, checkGeneration, numbersIn } from './rag.engine';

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

describe('RAG Lab: contexto enxuto, critérios de aceitação e fallback', () => {
  const small: RagDocument[] = [
    { id: 'deploy', title: 'Deploy', text: 'O deploy canário envia 5% do tráfego para a nova versão. O rollback é automático quando a taxa de erro passa de 2%.' },
    { id: 'ferias', title: 'Férias', text: 'Férias devem ser pedidas com 30 dias de antecedência. O gestor aprova o pedido no portal interno.' },
  ];
  const index = buildIndex(small, 800, 0);
  const hits: Hit[] = index.chunks.map((chunk, i) => ({ chunk, score: 1 - i / 10, matched: [] }));
  const question = 'Quando o rollback é automático?';

  it('compactContext envia no máximo N frases, a mais relevante primeiro, com a fonte', () => {
    const facts = compactContext(index, hits, question, 2);
    expect(facts.length).toBeLessThanOrEqual(2);
    expect(facts[0].text).toContain('rollback');
    expect(facts[0].source).toBe(1);
  });

  it('compactPrompt segue o idioma: fatos numerados primeiro, instrução curta com a pergunta no fim', () => {
    const facts = [{ text: 'O rollback é automático.', source: 1 }];
    const pt = compactPrompt(facts, question, 'pt');
    const en = compactPrompt(facts, 'When is rollback automatic?', 'en');
    expect(pt.system).toContain('português');
    expect(pt.user.startsWith('[1] O rollback é automático.')).toBeTrue();
    expect(pt.user.endsWith(question)).toBeTrue();
    expect(en.system).toContain('English');
    expect(en.user).toContain('answer in one sentence: When is rollback automatic?');
  });

  it('aceita uma resposta apoiada nos trechos', () => {
    const c = checkGeneration('O rollback é automático quando a taxa de erro passa de 2% [1].', hits, question);
    expect(c.ok).toBeTrue();
    expect(c.problems).toEqual([]);
    const meal = buildIndex([{ id: 'v', title: 'Viagem', text: 'O limite diário de alimentação é de R$ 120 em capitais.' }], 800, 0).chunks.map((chunk) => ({ chunk, score: 1, matched: [] }));
    expect(checkGeneration('R$ 120 [1]', meal, 'Qual o limite diário de alimentação?').ok).toBeTrue();
  });

  it('recusa resposta vazia, curta, "não sei", repetida, com lixo ou sem apoio', () => {
    expect(checkGeneration('  ', hits, question).problems).toEqual(['empty']);
    expect(checkGeneration('Sim.', hits, question).problems).toContain('too-short');
    expect(checkGeneration('NÃO SEI.', hits, question).problems).toContain('refused');
    expect(checkGeneration("I don't know.", hits, question).problems).toContain('refused');
    expect(checkGeneration('a França, a França, a França, a França, a França, a França', hits, question).problems).toContain('repetition');
    expect(checkGeneration('经此此此此此此此此此此此此此此 §§§ ### @@@ ~~~ ^^^', hits, question).ok).toBeFalse();
    expect(checkGeneration('A capital da França é o Estado Unido, situado em New York.', hits, question).problems).toContain('unsupported');
  });

  it('saídas reais ruins observadas nos modelos pequenos são recusadas', () => {
    for (const bad of ['Dietary\nDietary\nDietary\nDietary\nA\nA\nA\nB\nB\nB\nB\nB', 'Eu está como um token em um modelo de linguagem. Eu está como um token em um modelo de linguagem.']) {
      expect(checkGeneration(bad, hits, question).ok).withContext(bad).toBeFalse();
    }
  });

  it('o componente usa a resposta extrativa como resposta final quando a gerativa é recusada', async () => {
    TestBed.configureTestingModule({ imports: [RagLabComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(RagLabComponent);
    const k = fixture.componentInstance;
    fixture.detectChanges();
    k.ask('Como funciona o rollback no deploy canário?');
    await settle(fixture, () => k.promptTokens.hasValue() && k.stage() >= 7, 250);
    const r = k.retrieval();
    expect(r?.hits.length).toBeGreaterThan(0);
    expect(k.compact()?.user).toBeTruthy();
    const check = checkGeneration('', r!.hits, k.question());
    k.generated.set({ text: '', model: 'x', outputTokens: 0, ttftMs: 0, totalMs: 0, tokensPerSecond: 0, verified: [], check, sent: 's' });
    await settle(fixture, () => true);
    const html = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(html).toMatch(/Fallback extrativo acionado|Extractive fallback triggered/);
    expect(k.answer().length).toBeGreaterThan(0);
    expect(html).toContain(k.answer()[0].text);
  });
});
});

describe('AI lab page: código montado sob demanda', () => {
  beforeEach(() => clearStoredPreferences());

  it('não monta o código destacado no carregamento; monta ao abrir a seção e mantém', async () => {
    TestBed.configureTestingModule({ imports: [RagLabComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(RagLabComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('app-lab-code')).toBeNull();
    const details = [...el.querySelectorAll<HTMLDetailsElement>('.lab-guide details')].at(-1)!;
    details.open = true;
    details.dispatchEvent(new Event('toggle'));
    fixture.detectChanges();
    expect(el.querySelector('app-lab-code')).not.toBeNull();
    details.open = false;
    details.dispatchEvent(new Event('toggle'));
    fixture.detectChanges();
    expect(el.querySelector('app-lab-code')).not.toBeNull();
  });
});

describe('RAG Lab: números e radicais na verificação (casos reais do Qwen2.5 0.5B)', () => {
  const docs: RagDocument[] = [
    { id: 'ferias', title: 'Férias', text: 'O pedido de férias deve ser registrado com 30 dias de antecedência. As férias podem ser divididas em até três períodos.' },
    { id: 'viagem', title: 'Viagem', text: 'O limite diário de alimentação é de R$ 120 em capitais e R$ 90 nas demais cidades.' },
  ];
  const hits: Hit[] = buildIndex(docs, 800, 0).chunks.map((chunk) => ({ chunk, score: 1, matched: [] }));

  it('numbersIn lê algarismos com separadores e números por extenso', () => {
    expect([...numbersIn('R$ 12.500 em três parcelas de 4,5%.')].sort()).toEqual(['12500', '3', '45']);
    expect([...numbersIn('two or ten')].sort()).toEqual(['10', '2']);
  });

  it('recusa “três dias” quando o fato enviado diz 30 dias', () => {
    const facts = ['O pedido de férias deve ser registrado com 30 dias de antecedência.'];
    const c = checkGeneration('Com três dias de antecedência devo pedir férias.', hits, 'Com quanta antecedência devo pedir férias?', facts);
    expect(c.problems).toContain('numbers');
    expect(checkGeneration('Com 30 dias de antecedência.', hits, 'Com quanta antecedência devo pedir férias?', facts).ok).toBeTrue();
  });

  it('aceita variações de palavra pelo radical (alimentos/alimentação, viagens/viagem)', () => {
    const facts = ['O limite diário de alimentação é de R$ 120 em capitais e R$ 90 nas demais cidades.'];
    const c = checkGeneration('O limite diário de alimentos para viagens é de R$ 120.', hits, 'Qual o limite diário de alimentação em viagem?', facts);
    expect(c.ok).withContext(c.problems.join()).toBeTrue();
  });
});
