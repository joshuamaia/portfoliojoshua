import { clearStoredPreferences } from '../../testing/test-icons';
import { TestBed } from '@angular/core/testing';
import { vocabularySize } from 'gpt-tokenizer/encoding/cl100k_base';
import { CHUNK_LIMITS, chunkText } from './chunking';
import { distribution, entropy, rng, sample, sampleMany, softmax } from './sampling';
import { highlight, sentences, stripAccents, terms, words } from './text';
import { groupPieces } from './token-pieces';
import { countTokens, handle, loadEncoding, tokenize } from './tokenizer.core';
import { ENCODINGS, TOKENIZER } from './tokenizer.model';
import { TokenizerService } from './tokenizer.service';
import { cosine, cosineDetail, fitTfIdf, jacobi, pca2d, similarityMatrix, vectorize } from './vector';

describe('AI Playground core: texto', () => {
  beforeEach(() => clearStoredPreferences());

  it('normaliza termos: minúsculas, sem acento, sem stopwords', () => {
    expect(stripAccents('Ação Índice')).toBe('Acao Indice');
    expect(words('Olá, mundo! e-mail 42')).toEqual(['Olá', 'mundo', 'e-mail', '42']);
    expect(terms('O Gato e a Programação do sistema')).toEqual(['gato', 'programacao', 'sistema']);
    expect(terms('O gato', { stopwords: false })).toEqual(['gato']);
  });

  it('divide frases preservando posições e marca termos sem HTML', () => {
    const text = 'Primeira frase. Segunda!\nTerceira';
    const s = sentences(text);
    expect(s.map((x) => x.text)).toEqual(['Primeira frase.', 'Segunda!', 'Terceira']);
    expect(text.slice(s[1].start, s[1].end)).toBe('Segunda!');
    const seg = highlight('Política de férias', new Set(['ferias']));
    expect(seg).toEqual([{ text: 'Política de ', hit: false }, { text: 'férias', hit: true }]);
  });
});

describe('AI Playground core: vetores', () => {
  beforeEach(() => clearStoredPreferences());

  it('TF-IDF suavizado e cosseno conferem com o cálculo manual', () => {
    const docs = [['gato', 'come'], ['gato', 'dorme'], ['cachorro', 'late']];
    const model = fitTfIdf(docs);
    expect(model.vocabulary).toEqual(['cachorro', 'come', 'dorme', 'gato', 'late']);
    expect(model.idf.get('gato')).toBeCloseTo(Math.log(4 / 3) + 1, 10);
    expect(model.idf.get('late')).toBeCloseTo(Math.log(4 / 2) + 1, 10);
    const [a, b, c] = docs.map((d) => vectorize(model, d));
    const g = Math.log(4 / 3) + 1;
    const r = Math.log(2) + 1;
    expect(cosine(a, b)).toBeCloseTo((g * g) / (g * g + r * r), 10);
    expect(cosine(a, c)).toBe(0);
    expect(cosine(a, a)).toBeCloseTo(1, 12);
    expect(cosineDetail(a, b).shared).toEqual(['gato']);
    expect(vectorize(model, ['inexistente']).size).toBe(0);
    const m = similarityMatrix([a, b, c]);
    expect(m[0][1]).toBeCloseTo(m[1][0], 12);
    expect(m[2][2]).toBe(1);
  });

  it('Jacobi encontra autovalores conhecidos e o PCA separa grupos', () => {
    const { values } = jacobi([[2, 1], [1, 2]]);
    expect([...values].sort()).toEqual([jasmine.any(Number), jasmine.any(Number)]);
    expect(Math.min(...values)).toBeCloseTo(1, 10);
    expect(Math.max(...values)).toBeCloseTo(3, 10);
    const v = (o: Record<string, number>) => new Map(Object.entries(o));
    const p = pca2d([v({ a: 1, b: 1 }), v({ a: 1, b: 0.9 }), v({ c: 1, d: 1 }), v({ c: 1, d: 0.9 })]);
    const dist = (i: number, j: number) => Math.hypot(p.points[i].x - p.points[j].x, p.points[i].y - p.points[j].y);
    expect(dist(0, 1)).toBeLessThan(dist(0, 2));
    expect(p.explained[0]).toBeGreaterThan(0.9);
    expect(pca2d([]).points).toEqual([]);
  });
});

describe('AI Playground core: chunking', () => {
  beforeEach(() => clearStoredPreferences());

  const text = Array.from({ length: 60 }, (_, i) => `palavra${i}`).join(' ');

  it('cobre o texto inteiro, sem cortar palavras, com a sobreposição pedida', () => {
    const chunks = chunkText(text, 100, 30);
    expect(chunks.length).toBeGreaterThan(5);
    expect(chunks[0].start).toBe(0);
    expect(chunks.at(-1)!.end).toBe(text.length);
    for (const c of chunks) {
      expect(c.text).toBe(text.slice(c.start, c.end));
      expect(c.text.length).toBeLessThanOrEqual(100);
      expect(text[c.start - 1] === undefined || text[c.start - 1] === ' ').toBeTrue();
    }
    for (let i = 1; i < chunks.length; i++) {
      expect(chunks[i].start).toBeLessThan(chunks[i - 1].end);
      expect(chunks[i].overlap).toBe(chunks[i - 1].end - chunks[i].start);
    }
    const noOverlap = chunkText(text, 100, 0);
    expect(noOverlap.every((c) => c.overlap === 0)).toBeTrue();
    expect(noOverlap.map((c) => c.text).join(' ')).toBe(text);
  });

  it('respeita os limites de tamanho e sempre avança', () => {
    expect(chunkText(text, 1, 999)[0].text.length).toBeLessThanOrEqual(CHUNK_LIMITS.minSize);
    expect(chunkText('x'.repeat(500), 80, 40).length).toBeGreaterThan(5);
    expect(chunkText('   ', 100, 0)).toEqual([]);
  });
});

describe('AI Playground core: softmax e amostragem', () => {
  beforeEach(() => clearStoredPreferences());

  it('softmax soma 1, é estável e a temperatura achata ou concentra', () => {
    const p = softmax([2, 1, 0]);
    expect(p.reduce((s, x) => s + x, 0)).toBeCloseTo(1, 12);
    expect(p[0]).toBeCloseTo(Math.exp(2) / (Math.exp(2) + Math.exp(1) + 1), 12);
    expect(softmax([1000, 999]).every(Number.isFinite)).toBeTrue();
    expect(softmax([1, 3, 2], 0)).toEqual([0, 1, 0]);
    expect(softmax([2, 1], 0.5)[0]).toBeGreaterThan(softmax([2, 1], 2)[0]);
  });

  it('Top-K e Top-P removem e renormalizam', () => {
    const logits = [3, 2, 1, 0];
    const k = distribution(logits, { temperature: 1, topK: 2, topP: 1 });
    expect(k.removedBy).toEqual([null, null, 'top-k', 'top-k']);
    expect(k.probs[0] + k.probs[1]).toBeCloseTo(1, 12);
    const p = distribution(logits, { temperature: 1, topK: 0, topP: 0.7 });
    // p0 ≈ 0.644 < 0.7: precisa do segundo para atingir a massa
    expect(p.kept).toBe(2);
    expect(p.removedBy[2]).toBe('top-p');
    const all = distribution(logits, { temperature: 1, topK: 0, topP: 1 });
    expect(all.kept).toBe(4);
    expect(all.entropy).toBeCloseTo(entropy(all.base), 12);
    expect(distribution(logits, { temperature: 0, topK: 0, topP: 1 }).entropy).toBe(0);
  });

  it('amostragem é reprodutível pela semente e converge para as probabilidades', () => {
    const probs = [0.5, 0.3, 0.2, 0];
    expect(sample(probs, () => 0)).toBe(0);
    expect(sample(probs, () => 0.6)).toBe(1);
    expect(sample(probs, () => 0.9999)).toBe(2);
    const a = sampleMany(probs, 20000, rng(7));
    expect(a).toEqual(sampleMany(probs, 20000, rng(7)));
    expect(a[3]).toBe(0);
    expect(a[0] / 20000).toBeCloseTo(0.5, 1);
  });
});

describe('AI Playground core: tokenizador BPE', () => {
  beforeEach(() => clearStoredPreferences());

  it('usa o vocabulário cl100k_base e IDs conhecidos', async () => {
    expect(vocabularySize).toBeGreaterThanOrEqual(TOKENIZER.vocabularySize);
    expect((await tokenize('hello world')).ids).toEqual([15339, 1917]);
    expect(await countTokens(['hello world', ''])).toEqual([2, 0]);
  });

  it('carrega outros vocabulários sob demanda, com contagens diferentes para o mesmo texto', async () => {
    const text = 'Tokenização em português com acentuação e coração';
    const counts = await Promise.all(ENCODINGS.map((e) => countTokens([text], e.id).then((c) => c[0])));
    expect(new Set(counts).size).toBeGreaterThan(1);
    // o200k_base (vocabulário maior) usa menos tokens que o r50k_base neste texto
    expect(counts[ENCODINGS.findIndex((e) => e.id === 'o200k_base')]).toBeLessThan(counts[ENCODINGS.findIndex((e) => e.id === 'r50k_base')]);
    const p = await loadEncoding('o200k_base');
    expect((await loadEncoding('o200k_base')) === p).withContext('mesma instância em cache').toBeTrue();
    expect(p.vocabularySize).toBeGreaterThan(190000);
    await expectAsync(loadEncoding('nope' as never)).toBeRejectedWithError('unknown-encoding');
  });

  it('agrupa bytes de caracteres multibyte e reconstrói o texto com as posições', async () => {
    const text = 'Olá, ação! 🤖 tokenização <|endoftext|>';
    const { ids, pieces } = await tokenize(text);
    expect(pieces.map((p) => p.text).join('')).toBe(text);
    expect(pieces.flatMap((p) => p.ids)).toEqual(ids);
    const robot = pieces.find((p) => p.text.includes('🤖'))!;
    expect(robot.ids.length).toBeGreaterThan(1);
    expect(robot.bytes).toBe(5);
    for (const p of pieces) expect(text.slice(p.start, p.end)).toBe(p.text);
  });

  it('groupPieces trata decodificação parcial genérica', () => {
    const table: Record<string, string> = { '1': 'a', '2': '\uFFFD', '2,3': 'é' };
    const pieces = groupPieces([1, 2, 3], (ids) => table[ids.join(',')] ?? '\uFFFD');
    expect(pieces.map((p) => p.text)).toEqual(['a', 'é']);
    expect(pieces[1].ids).toEqual([2, 3]);
  });

  it('valida a entrada', async () => {
    expect(await handle({ id: 1, op: 'tokenize', text: 'x'.repeat(TOKENIZER.maxChars + 1) })).toEqual({ id: 1, ok: false, error: 'too-long' });
    expect(await handle({ id: 2, op: 'count', texts: ['a'] })).toEqual({ id: 2, ok: true, result: [1] });
    expect(await handle({ id: 3, op: 'info', encoding: 'p50k_base' })).toEqual(jasmine.objectContaining({ ok: true }));
  });

  it('o serviço usa o Web Worker real e encerra os pedidos pendentes', async () => {
    const service = TestBed.inject(TokenizerService);
    const result = await service.tokenize('hello world');
    expect(result.ids).toEqual([15339, 1917]);
    expect(await service.count(['a b', 'hello world'])).toEqual([2, 2]);
    expect(service.status()).toBe('ready');
    expect(await service.count(['hello world'], 'o200k_base')).toEqual([2]);
    expect(service.loaded().has('o200k_base')).toBeTrue();
    await expectAsync(service.tokenize('x'.repeat(TOKENIZER.maxChars + 1))).toBeRejectedWithError('too-long');
    const pending = service.tokenize('abc');
    service.dispose();
    await expectAsync(pending).toBeRejectedWithError('disposed');
  });
});
