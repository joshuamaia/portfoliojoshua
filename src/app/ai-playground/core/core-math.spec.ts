import { addMatrices, causalMask, educationalEmbeddings, makeHeads, multiHeadAttention, positionalEncoding, scaledDotProductAttention } from './attention';
import { cosineDense, dotDense, euclidean, manhattan, matmul, normDense, normalize, randomMatrix, scale, similarity, softmaxRows, transpose } from './linalg';
import { DATASETS, makeDataset } from './nn/datasets';
import { Mlp, NetworkConfig, evaluate, lossOf, validateConfig } from './nn/mlp';
import { rng } from './sampling';
import { Hit, bm25Search, buildBm25, buildLsh, exactSearch, lshSearch, recallAtK, reciprocalRankFusion, syntheticVectors, weightedFusion } from './search';
import { pca2dDense } from './vector';

const close = (a: number, b: number, eps = 1e-9) => expect(Math.abs(a - b)).toBeLessThan(eps);

describe('Núcleo matemático: álgebra linear', () => {
  it('calcula produto interno, norma, cosseno e distâncias L1/L2', () => {
    expect(dotDense([1, 2, 3], [4, 5, 6])).toBe(32);
    expect(normDense([3, 4])).toBe(5);
    close(cosineDense([1, 0], [0, 1]), 0);
    close(cosineDense([1, 2], [2, 4]), 1);
    expect(cosineDense([0, 0], [1, 1])).toBe(0);
    expect(euclidean([0, 0], [3, 4])).toBe(5);
    expect(manhattan([0, 0], [3, -4])).toBe(7);
    close(normDense(normalize([3, 4])), 1);
    expect(normalize([0, 0])).toEqual([0, 0]);
  });

  it('similarity: maior = mais parecido em todas as métricas', () => {
    const q = [1, 1];
    const near = [1.1, 0.9];
    const far = [-3, 5];
    for (const m of ['cosine', 'dot', 'euclidean', 'manhattan'] as const) {
      if (m === 'dot') continue; // produto interno depende da norma
      expect(similarity(m, q, near)).toBeGreaterThan(similarity(m, q, far));
    }
    expect(similarity('euclidean', [0, 0], [3, 4])).toBe(-5);
    expect(similarity('manhattan', [0, 0], [3, 4])).toBe(-7);
    expect(similarity('dot', [1, 2], [3, 4])).toBe(11);
  });

  it('matmul, transpose e scale têm as dimensões e valores corretos', () => {
    const a = [
      [1, 2, 3],
      [4, 5, 6],
    ];
    const b = [
      [7, 8],
      [9, 10],
      [11, 12],
    ];
    expect(matmul(a, b)).toEqual([
      [58, 64],
      [139, 154],
    ]);
    expect(transpose(a)).toEqual([
      [1, 4],
      [2, 5],
      [3, 6],
    ]);
    expect(scale(a, 2)[1]).toEqual([8, 10, 12]);
    expect(() => matmul(a, a)).toThrowError(/dimensões incompatíveis/);
    expect(transpose([])).toEqual([]);
  });

  it('softmaxRows: linhas somam 1, −∞ vira 0 e linha toda mascarada vira zeros', () => {
    const out = softmaxRows([
      [1, 2, 3],
      [1000, 1001, -Infinity],
      [-Infinity, -Infinity],
    ]);
    close(out[0].reduce((s, x) => s + x, 0), 1);
    close(out[1].reduce((s, x) => s + x, 0), 1);
    expect(out[1][2]).toBe(0);
    expect(out[1].every(Number.isFinite)).toBeTrue();
    expect(out[2]).toEqual([0, 0]);
    expect(out[0][2]).toBeGreaterThan(out[0][1]);
  });

  it('randomMatrix é determinística com a mesma semente e respeita a amplitude', () => {
    const a = randomMatrix(3, 4, rng(5), 0.5);
    expect(randomMatrix(3, 4, rng(5), 0.5)).toEqual(a);
    expect(a.length).toBe(3);
    expect(a.every((r) => r.length === 4 && r.every((x) => Math.abs(x) <= 0.5))).toBeTrue();
    expect(addMatrices([[1, 2]], [[3, 4]])).toEqual([[4, 6]]);
  });
});

describe('Núcleo matemático: busca', () => {
  it('busca exata ordena por similaridade, respeita K e o filtro', () => {
    const vectors = [
      [1, 0],
      [0.9, 0.1],
      [0, 1],
      [-1, 0],
    ];
    const run = exactSearch(vectors, [1, 0], 'cosine', 2);
    expect(run.hits.map((h) => h.index)).toEqual([0, 1]);
    expect(run.comparisons).toBe(4);
    const filtered = exactSearch(vectors, [1, 0], 'cosine', 3, (i) => i !== 0);
    expect(filtered.hits.map((h) => h.index)).toEqual([1, 2, 3]);
    expect(filtered.comparisons).toBe(3);
  });

  it('BM25 prioriza o termo raro e só pontua documentos com algum termo', () => {
    const docs = [
      ['gato', 'tapete', 'gato'],
      ['cachorro', 'parque'],
      ['gato', 'cachorro', 'parque', 'casa', 'rua', 'carro'],
      ['peixe'],
    ];
    const index = buildBm25(docs);
    expect(index.avgLength).toBe(3);
    const run = bm25Search(index, ['gato'], 10);
    expect(run.hits.map((h) => h.index)).toEqual([0, 2]);
    expect(run.hits[0].score).toBeGreaterThan(run.hits[1].score);
    expect(bm25Search(index, ['inexistente'], 10).hits).toEqual([]);
    expect(bm25Search(index, ['peixe', 'gato'], 10).hits[0].index).toBe(3);
    expect(bm25Search(index, ['gato'], 10, (i) => i !== 0).hits.map((h) => h.index)).toEqual([2]);
  });

  it('LSH: determinístico, compara menos vetores que a busca exata e tem bom recall em dados agrupados', () => {
    const { vectors } = syntheticVectors(1500, 16, 12, 11);
    const queries = syntheticVectors(20, 16, 12, 99).vectors;
    const index = buildLsh(vectors, 8, 8, 3);
    expect(buildLsh(vectors, 8, 8, 3).planes).toEqual(index.planes);
    let recall = 0;
    let comparisons = 0;
    for (const q of queries) {
      const exact = exactSearch(vectors, q, 'cosine', 10);
      const plain = lshSearch(index, vectors, q, 'cosine', 10);
      const probe = lshSearch(index, vectors, q, 'cosine', 10, true);
      expect(probe.candidates).toBeGreaterThanOrEqual(plain.candidates);
      const r = recallAtK(exact.hits, probe.hits);
      expect(r).toBeGreaterThanOrEqual(0);
      expect(r).toBeLessThanOrEqual(1);
      recall += r;
      comparisons += probe.comparisons;
    }
    expect(recall / queries.length).toBeGreaterThan(0.5);
    expect(comparisons / queries.length).toBeLessThan(vectors.length);
  });

  it('RRF soma 1/(60 + posição) e a fusão ponderada normaliza as listas', () => {
    const a: Hit[] = [
      { index: 1, score: 9 },
      { index: 2, score: 5 },
    ];
    const b: Hit[] = [
      { index: 2, score: 0.3 },
      { index: 3, score: 0.1 },
    ];
    const fused = reciprocalRankFusion([a, b], 3);
    expect(fused[0].index).toBe(2);
    close(fused[0].score, 1 / 62 + 1 / 61);
    close(fused[1].score, 1 / 61);
    expect(fused.map((h) => h.index)).toEqual([2, 1, 3]);
    const w = weightedFusion(a, b, 1, 3);
    expect(w[0].index).toBe(1);
    close(w[0].score, 1);
    expect(weightedFusion(a, b, 0, 1)[0].index).toBe(2);
  });

  it('recallAtK conta a fração encontrada e vale 1 sem resultados exatos', () => {
    const e = [0, 1, 2, 3].map((index) => ({ index, score: 1 }));
    expect(recallAtK(e, [{ index: 1, score: 0 }, { index: 9, score: 0 }])).toBe(0.25);
    expect(recallAtK([], [])).toBe(1);
  });

  it('vetores sintéticos são determinísticos pela semente', () => {
    const a = syntheticVectors(30, 4, 3, 7);
    expect(syntheticVectors(30, 4, 3, 7)).toEqual(a);
    expect(syntheticVectors(30, 4, 3, 8).vectors).not.toEqual(a.vectors);
    expect(a.cluster.slice(0, 4)).toEqual([0, 1, 2, 0]);
  });
});

describe('Núcleo matemático: atenção', () => {
  const x = educationalEmbeddings([5, 9, 5, 2], 6, 1);

  it('embeddings educacionais: mesmo token, mesmo vetor', () => {
    expect(x[0]).toEqual(x[2]);
    expect(x[0]).not.toEqual(x[1]);
    expect(educationalEmbeddings([5], 6, 1)[0]).toEqual(x[0]);
  });

  it('positional encoding começa em [0, 1, 0, 1, …] e fica em [−1, 1]', () => {
    const pe = positionalEncoding(5, 6);
    expect(pe[0]).toEqual([0, 1, 0, 1, 0, 1]);
    close(pe[1][0], Math.sin(1));
    expect(pe.flat().every((v) => v >= -1 && v <= 1)).toBeTrue();
  });

  it('pesos somam 1 por linha, escala por √dₖ e máscara causal zera o futuro', () => {
    const r = scaledDotProductAttention(x, x, x, causalMask(4));
    for (const row of r.weights) close(row.reduce((s, w) => s + w, 0), 1);
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
      expect(r.weights[i][j]).toBe(0);
      expect(r.masked[i][j]).toBe(-Infinity);
    }
    expect(r.weights[0][0]).toBe(1);
    close(r.scaled[1][2], r.scores[1][2] / Math.sqrt(6));
    expect(r.output.length).toBe(4);
    expect(r.output[0]).toEqual(x[0].map((v) => v * 1));
    const free = scaledDotProductAttention(x, x, x);
    expect(free.weights[0][3]).toBeGreaterThan(0);
  });

  it('multi-head: formas corretas e resultado determinístico pela semente', () => {
    const heads = makeHeads(6, 3, 2, 42);
    expect(makeHeads(6, 3, 2, 42)).toEqual(heads);
    expect(makeHeads(6, 3, 2, 43)).not.toEqual(heads);
    const out = multiHeadAttention(x, heads, true);
    expect(out.heads.length).toBe(2);
    expect(out.heads[0].q.length).toBe(4);
    expect(out.heads[0].q[0].length).toBe(3);
    expect(out.heads[0].weights.length).toBe(4);
    expect(out.concat.length).toBe(4);
    expect(out.concat.every((r) => r.length === 6)).toBeTrue();
    expect(out.heads[1].weights[1][3]).toBe(0);
    expect(multiHeadAttention(x, heads, true)).toEqual(out);
  });
});

describe('Núcleo matemático: rede neural', () => {
  const base: NetworkConfig = {
    inputs: 2,
    hidden: [3],
    activation: 'tanh',
    output: 'sigmoid',
    loss: 'bce',
    optimizer: 'sgd',
    learningRate: 1,
    batchSize: 4,
    init: 'xavier',
    seed: 3,
  };

  it('valida a configuração e recusa combinações inválidas', () => {
    expect(validateConfig(base)).toEqual([]);
    expect(validateConfig({ ...base, hidden: [1, 1, 1, 1, 1] })).toContain('layers');
    expect(validateConfig({ ...base, hidden: [17] })).toContain('neurons');
    expect(validateConfig({ ...base, learningRate: 2 })).toContain('learning-rate');
    expect(validateConfig({ ...base, batchSize: 0 })).toContain('batch');
    expect(validateConfig({ ...base, output: 'linear' })).toContain('loss-output');
    expect(validateConfig({ ...base, inputs: 0 })).toContain('inputs');
    expect(() => new Mlp({ ...base, hidden: [99] })).toThrowError(/config:neurons/);
  });

  it('conta parâmetros e é determinística pela semente', () => {
    const net = new Mlp(base);
    expect(net.sizes).toEqual([2, 3, 1]);
    expect(net.parameters).toBe(2 * 3 + 3 + 3 + 1);
    expect(new Mlp(base).weights).toEqual(net.weights);
    expect(new Mlp({ ...base, seed: 4 }).weights).not.toEqual(net.weights);
    const p = net.predict([0.3, -0.2]);
    expect(p).toBeGreaterThan(0);
    expect(p).toBeLessThan(1);
  });

  it('perdas: MSE e BCE (com corte numérico)', () => {
    expect(lossOf('mse', 0.5, 1)).toBe(0.25);
    close(lossOf('bce', 0.5, 1), Math.log(2));
    expect(Number.isFinite(lossOf('bce', 0, 1))).toBeTrue();
  });

  for (const variant of [
    { name: 'tanh + sigmoid + BCE', cfg: {} },
    { name: 'sigmoid + linear + MSE', cfg: { activation: 'sigmoid', output: 'linear', loss: 'mse' } },
  ] as const) {
    it(`backpropagation confere com diferenças finitas (${variant.name})`, () => {
      const cfg: NetworkConfig = { ...base, ...variant.cfg, hidden: [3, 2] };
      const xs = [
        [0.2, -0.4],
        [-0.7, 0.5],
        [0.9, 0.1],
      ];
      const ys = [1, 0, 1];
      const meanLoss = (net: Mlp) => xs.reduce((s, x, i) => s + lossOf(cfg.loss, net.predict(x), ys[i]), 0) / xs.length;
      const trained = new Mlp(cfg);
      const before = trained.weights.map((l) => l.map((r) => [...r]));
      const biasesBefore = trained.biases.map((l) => [...l]);
      trained.trainBatch(xs, ys);
      // SGD com lr = 1: Δθ = −∇θ
      const eps = 1e-5;
      for (let l = 0; l < before.length; l++) {
        for (let j = 0; j < before[l].length; j++) {
          for (let i = 0; i < before[l][j].length; i++) {
            const probe = new Mlp(cfg);
            probe.weights[l][j][i] += eps;
            const up = meanLoss(probe);
            probe.weights[l][j][i] -= 2 * eps;
            const down = meanLoss(probe);
            const numeric = (up - down) / (2 * eps);
            const analytic = before[l][j][i] - trained.weights[l][j][i];
            expect(Math.abs(numeric - analytic)).toBeLessThan(1e-6);
          }
          const probe = new Mlp(cfg);
          probe.biases[l][j] += eps;
          const up = meanLoss(probe);
          probe.biases[l][j] -= 2 * eps;
          const numeric = (up - meanLoss(probe)) / (2 * eps);
          expect(Math.abs(numeric - (biasesBefore[l][j] - trained.biases[l][j]))).toBeLessThan(1e-6);
        }
      }
    });
  }

  it('evaluate devolve acurácia na classificação e R² na regressão', () => {
    const net = new Mlp(base);
    const m = evaluate(net, [[0, 0], [1, 1]], [0, 1], true);
    expect(m.accuracy).not.toBeNull();
    expect(m.r2).toBeNull();
    const reg = new Mlp({ ...base, inputs: 1, output: 'linear', loss: 'mse' });
    const r = evaluate(reg, [[0], [1]], [0, 1], false);
    expect(r.accuracy).toBeNull();
    expect(r.r2).not.toBeNull();
    expect(evaluate(net, [], [], true)).toEqual({ loss: 0, accuracy: null, r2: null });
  });

  it('datasets: determinísticos, divididos 80/20 e com rótulos válidos', () => {
    for (const { id, classification } of DATASETS) {
      const d = makeDataset(id, 100, 0.1, 9);
      expect(makeDataset(id, 100, 0.1, 9)).toEqual(d);
      expect(d.train.length).toBe(80);
      expect(d.validation.length).toBe(20);
      expect(d.classification).toBe(classification);
      expect(d.train.every((p) => p.x.length === d.inputs)).toBeTrue();
      if (classification) expect([...d.train, ...d.validation].every((p) => p.y === 0 || p.y === 1)).toBeTrue();
    }
    expect(makeDataset('xor', 100, 0.1, 10)).not.toEqual(makeDataset('xor', 100, 0.1, 9));
    const circle = makeDataset('circle', 100, 0, 1);
    const all = [...circle.train, ...circle.validation];
    expect(all.filter((p) => p.y === 1).length).toBe(50);
    expect(all.every((p) => (Math.hypot(p.x[0], p.x[1]) < 0.5) === (p.y === 1))).toBeTrue();
  });
});

describe('Núcleo matemático: PCA densa', () => {
  it('lista vazia não quebra', () => {
    expect(pca2dDense([])).toEqual({ points: [], explained: [0, 0] });
  });

  it('pontos colineares: o primeiro eixo explica toda a variância', () => {
    const p = pca2dDense([
      [0, 0, 0],
      [1, 2, 3],
      [2, 4, 6],
      [3, 6, 9],
    ]);
    close(p.explained[0], 1, 1e-9);
    close(p.explained[1], 0, 1e-9);
    expect(p.points.every((pt) => Math.abs(pt.y) < 1e-9)).toBeTrue();
  });

  it('dados 2D: a projeção preserva as distâncias entre os pontos', () => {
    const v = [
      [0, 0],
      [2, 1],
      [-1, 3],
      [4, -2],
      [1, 1],
    ];
    const p = pca2dDense(v);
    close(p.explained[0] + p.explained[1], 1, 1e-9);
    expect(p.explained[0]).toBeGreaterThanOrEqual(p.explained[1]);
    for (let i = 0; i < v.length; i++)
      for (let j = i + 1; j < v.length; j++) close(Math.hypot(p.points[i].x - p.points[j].x, p.points[i].y - p.points[j].y), euclidean(v[i], v[j]), 1e-6);
    expect(pca2dDense(v)).toEqual(p);
  });
});
