import { Filters, SearchSettings, VDoc, VECTOR_LIMITS, allMetrics, allowedBy, benchmark, compareSearches, isDocList, lexicalSpace, parseCsv, parseDocuments, sanitizeDoc } from './vector.engine';

type Parsed = ReturnType<typeof parseDocuments>;
const docsOf = (r: Parsed): VDoc[] => {
  if ('error' in r) throw new Error(`erro inesperado: ${r.error}`);
  return r.docs;
};
const errorOf = (r: Parsed) => ('error' in r ? r.error : null);

const BASE: VDoc[] = [
  { id: 'd0', title: 'Gatos domésticos', text: 'O gato doméstico dorme muitas horas e caça ratos à noite.', category: 'animais', year: 2020 },
  { id: 'd1', title: 'Cães de guarda', text: 'O cachorro de guarda protege a casa e late para estranhos.', category: 'animais', year: 2015 },
  { id: 'd2', title: 'Receita de bolo', text: 'O bolo de cenoura leva farinha, ovos, açúcar e cobertura de chocolate.', category: 'culinaria', year: 2021 },
  { id: 'd3', title: 'Pão caseiro', text: 'O pão caseiro precisa de farinha, fermento, água e sal.', category: 'culinaria', year: 2010 },
  { id: 'd4', title: 'Gato e cachorro', text: 'Gato e cachorro podem conviver bem quando apresentados aos poucos.', category: 'animais', year: 2022 },
  { id: 'd5', title: 'Linguagens de programação', text: 'TypeScript adiciona tipos estáticos ao JavaScript.', category: 'tecnologia', year: 2023 },
];

const SETTINGS: SearchSettings = { metric: 'cosine', k: 3, fusion: 'rrf', alpha: 0.5, lshTables: 4, lshBits: 3, probe: true };
const ALL: Filters = { category: '', yearFrom: 1900, yearTo: 2100 };

describe('Vector Lab: importação de documentos', () => {
  it('JSON: importa a lista, gera IDs a partir do início informado e conta os ignorados', () => {
    const r = parseDocuments('base.JSON', JSON.stringify([{ title: 'A', text: 'texto a', category: 'X', year: 2001 }, { text: '' }, { text: 'texto b' }, 42]), 10);
    const docs = docsOf(r);
    expect(docs.map((d) => d.id)).toEqual(['d10', 'd11']);
    expect(docs[0]).toEqual({ id: 'd10', title: 'A', text: 'texto a', category: 'x', year: 2001 });
    expect(docs[1].title).toBe('texto b');
    expect(docs[1].category).toBe('geral');
    expect('skipped' in r && r.skipped).toBe(2);
  });

  it('JSON inválido, que não é lista ou sem documentos úteis é rejeitado', () => {
    expect(errorOf(parseDocuments('a.json', '{oops', 0))).toBe('invalid-json');
    expect(errorOf(parseDocuments('a.json', '{"text":"x"}', 0))).toBe('invalid-format');
    expect(errorOf(parseDocuments('a.json', '[{"title":"sem texto"}]', 0))).toBe('empty');
    expect(errorOf(parseDocuments('a.pdf', 'x', 0))).toBe('unsupported');
    expect(errorOf(parseDocuments('semextensao', 'x', 0))).toBe('unsupported');
  });

  it('rejeita arquivos acima do limite e corta a lista em 300 documentos', () => {
    expect(errorOf(parseDocuments('a.txt', 'a'.repeat(VECTOR_LIMITS.fileBytes + 1), 0))).toBe('too-large');
    const many = Array.from({ length: VECTOR_LIMITS.docs + 5 }, (_, i) => ({ text: `doc ${i}` }));
    const r = parseDocuments('a.json', JSON.stringify(many), 0);
    expect(docsOf(r).length).toBe(VECTOR_LIMITS.docs);
    expect('skipped' in r && r.skipped).toBe(5);
  });

  it('CSV: cabeçalho, aspas com vírgula/ponto e vírgula, aspas escapadas e separador ;', () => {
    const csv = 'Title;Text;Category;Year\r\n"Título; com ponto e vírgula";"Ele disse ""oi"", e saiu";Animais;2019\n\nSem aspas;texto simples;;abc\n';
    const docs = docsOf(parseDocuments('x.csv', csv, 0));
    expect(docs.length).toBe(2);
    expect(docs[0]).toEqual({ id: 'd0', title: 'Título; com ponto e vírgula', text: 'Ele disse "oi", e saiu', category: 'animais', year: 2019 });
    expect(docs[1].category).toBe('geral');
    expect(docs[1].year).toBe(new Date().getFullYear());
    expect(parseCsv('a,b\n"x\ny",z')).toEqual([
      ['a', 'b'],
      ['x\ny', 'z'],
    ]);
  });

  it('CSV sem coluna text ou só com cabeçalho é rejeitado', () => {
    expect(errorOf(parseDocuments('x.csv', 'title,body\na,b', 0))).toBe('invalid-format');
    expect(errorOf(parseDocuments('x.csv', 'title,text\n', 0))).toBe('empty');
  });

  it('TXT: um documento por parágrafo, com espaços normalizados', () => {
    const docs = docsOf(parseDocuments('notas.txt', 'Primeiro   parágrafo\ncontinua aqui.\n\n\nSegundo parágrafo.\n  \n', 0));
    expect(docs.map((d) => d.text)).toEqual(['Primeiro parágrafo continua aqui.', 'Segundo parágrafo.']);
  });
});

describe('Vector Lab: validação', () => {
  it('sanitizeDoc remove caracteres de controle, corta tamanhos e aplica padrões', () => {
    expect(sanitizeDoc(null, 'a')).toBeNull();
    expect(sanitizeDoc([], 'a')).toBeNull();
    expect(sanitizeDoc('texto', 'a')).toBeNull();
    expect(sanitizeDoc({ text: '   ' }, 'a')).toBeNull();
    expect(sanitizeDoc({ text: 42 }, 'a')).toBeNull();
    const d = sanitizeDoc({ title: 't'.repeat(500), text: ` a\u0000b\u0007c${'x'.repeat(3000)} `, category: '  NEWS ', year: 1800 }, 'id1')!;
    expect(d.id).toBe('id1');
    expect(d.title.length).toBe(VECTOR_LIMITS.title);
    expect(d.text.startsWith('abc')).toBeTrue();
    expect(d.text.length).toBe(VECTOR_LIMITS.text);
    expect(d.category).toBe('news');
    expect(d.year).toBe(new Date().getFullYear());
    expect(sanitizeDoc({ text: 'ok', year: '2005' }, 'b')!.year).toBe(2005);
    expect(sanitizeDoc({ text: 'ok', year: 2005.5 }, 'b')!.year).toBe(new Date().getFullYear());
    expect(sanitizeDoc({ text: 'y'.repeat(100) }, 'b')!.title.length).toBe(48);
  });

  it('isDocList aceita a base salva e rejeita dados adulterados ou grandes demais', () => {
    expect(isDocList(BASE)).toBeTrue();
    expect(isDocList([])).toBeTrue();
    expect(isDocList({})).toBeFalse();
    expect(isDocList([{ ...BASE[0], id: 7 }])).toBeFalse();
    expect(isDocList([{ ...BASE[0], text: '' }])).toBeFalse();
    expect(isDocList([{ ...BASE[0], text: 'a\u0000b' }])).toBeFalse();
    expect(isDocList(Array.from({ length: VECTOR_LIMITS.docs + 1 }, (_, i) => ({ ...BASE[0], id: `d${i}` })))).toBeFalse();
  });
});

describe('Vector Lab: espaço lexical e buscas', () => {
  const space = lexicalSpace(BASE);

  it('vocabulário ordenado, um vetor por documento e embed coerente com a base', () => {
    expect(space.vocabulary).toEqual([...space.vocabulary].sort());
    expect(new Set(space.vocabulary).size).toBe(space.vocabulary.length);
    expect(space.vectors.length).toBe(BASE.length);
    expect(space.vectors.every((v) => v.length === space.vocabulary.length)).toBeTrue();
    expect(space.termLists[0]).toContain('gato');
    expect(space.embed('palavra desconhecida xyz').every((x) => x === 0)).toBeTrue();
    expect(space.embed(`${BASE[2].title} ${BASE[2].text}`)).toEqual(space.vectors[2]);
  });

  it('compara texto, exata, híbrida e aproximada, todas respeitando os filtros', () => {
    const q = 'gato cachorro';
    const filters: Filters = { category: 'animais', yearFrom: 2016, yearTo: 2100 };
    const allowed = allowedBy(BASE, filters);
    const r = compareSearches(BASE, space.vectors, space.termLists, space.embed(q), q.split(' '), filters, SETTINGS);
    expect(r.allowedCount).toBe(2);
    for (const hits of [r.text.hits, r.exact.hits, r.hybrid.hits, r.ann.hits]) {
      expect(hits.length).toBeLessThanOrEqual(SETTINGS.k);
      expect(hits.every((h) => allowed(h.index))).toBeTrue();
    }
    expect(r.exact.hits[0].index).toBe(4);
    expect(r.text.hits.map((h) => h.index).sort()).toEqual([0, 4]);
    expect(r.ann.recall).toBeGreaterThanOrEqual(0);
    expect(r.ann.recall).toBeLessThanOrEqual(1);
    expect(r.exact.comparisons).toBe(2);
  });

  it('sem filtros, a busca híbrida (RRF ou ponderada) traz o documento mais relevante', () => {
    const q = 'farinha fermento';
    for (const fusion of ['rrf', 'weighted'] as const) {
      const r = compareSearches(BASE, space.vectors, space.termLists, space.embed(q), q.split(' '), ALL, { ...SETTINGS, fusion });
      expect(r.allowedCount).toBe(BASE.length);
      expect(r.hybrid.hits[0].index).withContext(fusion).toBe(3);
    }
    const none = compareSearches(BASE, space.vectors, space.termLists, space.embed(q), [], { category: 'inexistente', yearFrom: 1900, yearTo: 2100 }, SETTINGS);
    expect(none.allowedCount).toBe(0);
    expect(none.exact.hits).toEqual([]);
    expect(none.ann.recall).toBe(1);
  });

  it('allMetrics devolve distâncias positivas e similaridades', () => {
    const m = allMetrics([0, 0], [3, 4]);
    expect(m.euclidean).toBe(5);
    expect(m.manhattan).toBe(7);
    expect(m.dot).toBe(0);
    expect(m.cosine).toBe(0);
  });
});

describe('Vector Lab: benchmark', () => {
  it('é determinístico pela semente e informa Recall@K em [0, 1]', () => {
    const strip = (b: ReturnType<typeof benchmark>) => ({ ...b, buildMs: 0, exactMs: 0, annMs: 0 });
    const a = benchmark(1000, 16, 10, 5, 6, 8, 7);
    expect(strip(benchmark(1000, 16, 10, 5, 6, 8, 7))).toEqual(strip(a));
    expect(a.recall).toBeGreaterThanOrEqual(0);
    expect(a.recall).toBeLessThanOrEqual(1);
    expect(a.exactComparisons).toBe(1000);
    expect(a.annComparisons).toBeLessThan(a.exactComparisons);
    expect(a.n).toBe(1000);
    expect(a.tables).toBe(6);
    expect(a.bits).toBe(8);
    for (const ms of [a.buildMs, a.exactMs, a.annMs]) expect(ms).toBeGreaterThanOrEqual(0);
    const more = benchmark(1000, 16, 10, 5, 12, 8, 7);
    expect(more.recall).toBeGreaterThanOrEqual(a.recall);
  });
});
