import { makeDataset } from '../../core/nn/datasets';
import { Metrics, NetworkConfig } from '../../core/nn/mlp';
import { DOMAIN, EpochRecord, Trainer, downsample, fitDiagnosis, predictionGrid } from './neural.trainer';

const XOR_CONFIG: NetworkConfig = {
  inputs: 2,
  hidden: [8, 8],
  activation: 'tanh',
  output: 'sigmoid',
  loss: 'bce',
  optimizer: 'adam',
  learningRate: 0.03,
  batchSize: 16,
  init: 'xavier',
  seed: 1,
};
const xor = () => makeDataset('xor', 200, 0.05, 7);

const m = (loss: number, accuracy: number | null, r2: number | null = null): Metrics => ({ loss, accuracy, r2 });
const history = (n: number, f: (i: number) => [Metrics, Metrics]): EpochRecord[] =>
  Array.from({ length: n }, (_, i) => {
    const [train, validation] = f(i);
    return { epoch: i, train, validation };
  });

describe('Neural Lab: treinamento', () => {
  it('registra a época 0 ao criar e uma entrada por época', () => {
    const t = new Trainer(XOR_CONFIG, xor());
    expect(t.history.length).toBe(1);
    expect(t.history[0].epoch).toBe(0);
    const rec = t.runEpoch();
    expect(rec.epoch).toBe(1);
    expect(t.epoch).toBe(1);
    expect(t.history.length).toBe(2);
    expect(t.lastUpdate.length).toBe(3);
    expect(t.lastUpdate.every((u) => u > 0)).toBeTrue();
  });

  it('aprende XOR (acurácia de treino ≥ 0,9) em até 300 épocas com semente fixa', () => {
    const t = new Trainer(XOR_CONFIG, xor());
    const initialLoss = t.history[0].train.loss;
    while (t.epoch < 300 && (t.history[t.history.length - 1].train.accuracy ?? 0) < 0.9) t.runEpoch();
    const last = t.history[t.history.length - 1];
    expect(last.train.accuracy!).toBeGreaterThanOrEqual(0.9);
    expect(last.validation.accuracy!).toBeGreaterThanOrEqual(0.8);
    expect(last.train.loss).toBeLessThan(initialLoss);
  });

  it('é determinístico: duas execuções com a mesma semente produzem o mesmo histórico', () => {
    const a = new Trainer(XOR_CONFIG, xor());
    const b = new Trainer(XOR_CONFIG, xor());
    for (let i = 0; i < 15; i++) {
      a.runEpoch();
      b.runEpoch();
    }
    expect(b.history).toEqual(a.history);
    expect(b.net.weights).toEqual(a.net.weights);
    const c = new Trainer({ ...XOR_CONFIG, seed: 2 }, xor());
    c.runEpoch();
    expect(c.history[1]).not.toEqual(a.history[1]);
  });

  it('predictionGrid devolve cells × cells probabilidades', () => {
    const t = new Trainer(XOR_CONFIG, xor());
    const grid = predictionGrid(t.net, 6);
    expect(grid.length).toBe(6);
    expect(grid.every((r) => r.length === 6 && r.every((p) => p > 0 && p < 1))).toBeTrue();
    // célula do canto superior esquerdo = ponto (min + meio passo, max − meio passo)
    const step = (DOMAIN.max - DOMAIN.min) / 6;
    expect(grid[0][0]).toBe(t.net.predict([DOMAIN.min + step / 2, DOMAIN.max - step / 2]));
  });
});

describe('Neural Lab: utilidades', () => {
  it('downsample limita o tamanho, mantém o primeiro e o último', () => {
    const items = Array.from({ length: 1000 }, (_, i) => i);
    const out = downsample(items, 50);
    expect(out.length).toBe(50);
    expect(out[0]).toBe(0);
    expect(out[49]).toBe(999);
    expect(out).toEqual([...out].sort((a, b) => a - b));
    const short = [1, 2, 3];
    const copy = downsample(short, 10);
    expect(copy).toEqual(short);
    expect(copy).not.toBe(short);
  });

  it('fitDiagnosis: early, underfit, overfit, gap e good', () => {
    expect(fitDiagnosis(history(10, () => [m(0.1, 1), m(0.1, 1)]))).toBe('early');
    expect(fitDiagnosis(history(40, () => [m(0.6, 0.6), m(0.65, 0.6)]))).toBe('underfit');
    expect(fitDiagnosis(history(40, () => [m(0.3, null, 0.4), m(0.3, null, 0.4)]))).toBe('underfit');
    expect(fitDiagnosis(history(40, (i) => [m(0.3 - i * 0.007, 0.99), m(i < 20 ? 0.3 - i * 0.005 : 0.2 + (i - 20) * 0.02, 0.9)]))).toBe('overfit');
    expect(fitDiagnosis(history(40, () => [m(0.1, 1), m(0.12, 0.88)]))).toBe('gap');
    expect(fitDiagnosis(history(40, () => [m(0.1, null, 0.95), m(0.12, null, 0.8)]))).toBe('gap');
    expect(fitDiagnosis(history(40, () => [m(0.1, 0.95), m(0.12, 0.93)]))).toBe('good');
    expect(fitDiagnosis(history(40, () => [m(0.1, null, 0.9), m(0.12, null, 0.88)]))).toBe('good');
  });
});
