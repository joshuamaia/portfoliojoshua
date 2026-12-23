/** Perceptron multicamadas com backpropagation, implementado em TypeScript (sem bibliotecas) */
import { rng } from '../sampling';

export type Activation = 'relu' | 'sigmoid' | 'tanh' | 'linear';
export type LossFn = 'mse' | 'bce';
export type Optimizer = 'sgd' | 'momentum' | 'adam';
export type InitScheme = 'xavier' | 'he' | 'small';

export interface NetworkConfig {
  inputs: number;
  /** Neurônios por camada oculta */
  hidden: number[];
  activation: Activation;
  /** Ativação da saída: sigmoid na classificação binária, linear na regressão */
  output: 'sigmoid' | 'linear';
  loss: LossFn;
  optimizer: Optimizer;
  learningRate: number;
  batchSize: number;
  init: InitScheme;
  seed: number;
}

/** Limites que mantêm o treino leve no navegador */
export const NN_LIMITS = { layers: 4, neurons: 16, epochs: 5000, points: 600, minLr: 0.0001, maxLr: 1, batch: 128 } as const;

export type ConfigError = 'layers' | 'neurons' | 'learning-rate' | 'batch' | 'loss-output' | 'inputs';

export function validateConfig(c: NetworkConfig): ConfigError[] {
  const errors: ConfigError[] = [];
  if (!Number.isInteger(c.inputs) || c.inputs < 1 || c.inputs > 8) errors.push('inputs');
  if (c.hidden.length > NN_LIMITS.layers) errors.push('layers');
  if (c.hidden.some((n) => !Number.isInteger(n) || n < 1 || n > NN_LIMITS.neurons)) errors.push('neurons');
  if (!(c.learningRate >= NN_LIMITS.minLr && c.learningRate <= NN_LIMITS.maxLr)) errors.push('learning-rate');
  if (!Number.isInteger(c.batchSize) || c.batchSize < 1 || c.batchSize > NN_LIMITS.batch) errors.push('batch');
  if (c.loss === 'bce' && c.output !== 'sigmoid') errors.push('loss-output');
  return errors;
}

// #region snippet:activations
const ACT: Record<Activation, { f: (z: number) => number; df: (z: number, a: number) => number }> = {
  relu: { f: (z) => (z > 0 ? z : 0), df: (z) => (z > 0 ? 1 : 0) },
  sigmoid: { f: (z) => 1 / (1 + Math.exp(-z)), df: (_, a) => a * (1 - a) },
  tanh: { f: (z) => Math.tanh(z), df: (_, a) => 1 - a * a },
  linear: { f: (z) => z, df: () => 1 },
};
// #endregion

export interface ForwardPass {
  /** Ativações por camada (a[0] = entrada) */
  a: number[][];
  /** Pré-ativações por camada (z[0] vazio) */
  z: number[][];
}

export class Mlp {
  /** weights[l][j][i]: peso da conexão do neurônio i (camada l) para o j (camada l + 1) */
  readonly weights: number[][][];
  readonly biases: number[][];
  readonly sizes: number[];
  private readonly m: { w: number[][][]; b: number[][] };
  private readonly v: { w: number[][][]; b: number[][] };
  private step = 0;

  constructor(readonly config: NetworkConfig) {
    const errors = validateConfig(config);
    if (errors.length) throw new Error(`config:${errors.join(',')}`);
    this.sizes = [config.inputs, ...config.hidden, 1];
    const random = rng(config.seed);
    const gauss = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
    this.weights = [];
    this.biases = [];
    for (let l = 0; l < this.sizes.length - 1; l++) {
      const fanIn = this.sizes[l];
      const fanOut = this.sizes[l + 1];
      // Xavier/Glorot: Var = 2/(in+out); He: Var = 2/in (ReLU); small: N(0, 0,1²)
      const std = config.init === 'xavier' ? Math.sqrt(2 / (fanIn + fanOut)) : config.init === 'he' ? Math.sqrt(2 / fanIn) : 0.1;
      this.weights.push(Array.from({ length: fanOut }, () => Array.from({ length: fanIn }, () => gauss() * std)));
      this.biases.push(new Array<number>(fanOut).fill(0));
    }
    const zeros = () => ({ w: this.weights.map((l) => l.map((r) => r.map(() => 0))), b: this.biases.map((l) => l.map(() => 0)) });
    this.m = zeros();
    this.v = zeros();
  }

  // #region snippet:forward
  forward(x: readonly number[]): ForwardPass {
    const a: number[][] = [[...x]];
    const z: number[][] = [[]];
    const last = this.weights.length - 1;
    for (let l = 0; l <= last; l++) {
      const act = ACT[l === last ? this.config.output : this.config.activation];
      const zl = this.weights[l].map((row, j) => row.reduce((s, w, i) => s + w * a[l][i], this.biases[l][j]));
      z.push(zl);
      a.push(zl.map(act.f));
    }
    return { a, z };
  }
  // #endregion

  predict(x: readonly number[]): number {
    const { a } = this.forward(x);
    return a[a.length - 1][0];
  }

  // #region snippet:backprop
  /** Um passo de gradiente num lote: backpropagation + atualização do otimizador. Devolve a perda média do lote */
  trainBatch(xs: readonly (readonly number[])[], ys: readonly number[]): number {
    const gw = this.weights.map((l) => l.map((r) => r.map(() => 0)));
    const gb = this.biases.map((l) => l.map(() => 0));
    let loss = 0;
    const last = this.weights.length - 1;
    for (let s = 0; s < xs.length; s++) {
      const { a, z } = this.forward(xs[s]);
      const yhat = a[last + 1][0];
      const y = ys[s];
      loss += lossOf(this.config.loss, yhat, y);
      // δ da saída: BCE + sigmoid simplifica para (ŷ − y); MSE: 2(ŷ − y)·f'(z)
      let delta = [this.config.loss === 'bce' ? yhat - y : 2 * (yhat - y) * ACT[this.config.output].df(z[last + 1][0], yhat)];
      for (let l = last; l >= 0; l--) {
        for (let j = 0; j < delta.length; j++) {
          gb[l][j] += delta[j];
          for (let i = 0; i < a[l].length; i++) gw[l][j][i] += delta[j] * a[l][i];
        }
        if (l === 0) break;
        const act = ACT[this.config.activation];
        delta = a[l].map((al, i) => {
          let sum = 0;
          for (let j = 0; j < delta.length; j++) sum += this.weights[l][j][i] * delta[j];
          return sum * act.df(z[l][i], al);
        });
      }
    }
    const n = xs.length || 1;
    this.apply(gw, gb, n);
    return loss / n;
  }
  // #endregion

  private apply(gw: number[][][], gb: number[][], n: number): void {
    const lr = this.config.learningRate;
    const opt = this.config.optimizer;
    this.step++;
    const b1 = 0.9;
    const b2 = 0.999;
    const update = (param: number[], grad: number[], m: number[], v: number[]) => {
      for (let k = 0; k < param.length; k++) {
        const g = grad[k] / n;
        if (opt === 'sgd') param[k] -= lr * g;
        else if (opt === 'momentum') {
          m[k] = b1 * m[k] + g;
          param[k] -= lr * m[k];
        } else {
          m[k] = b1 * m[k] + (1 - b1) * g;
          v[k] = b2 * v[k] + (1 - b2) * g * g;
          const mh = m[k] / (1 - b1 ** this.step);
          const vh = v[k] / (1 - b2 ** this.step);
          param[k] -= (lr * mh) / (Math.sqrt(vh) + 1e-8);
        }
      }
    };
    for (let l = 0; l < this.weights.length; l++) {
      for (let j = 0; j < this.weights[l].length; j++) update(this.weights[l][j], gw[l][j], this.m.w[l][j], this.v.w[l][j]);
      update(this.biases[l], gb[l], this.m.b[l], this.v.b[l]);
    }
  }

  /** Total de pesos e vieses treináveis */
  get parameters(): number {
    return this.weights.reduce((s, l, i) => s + l.length * l[0].length + this.biases[i].length, 0);
  }
}

export function lossOf(fn: LossFn, yhat: number, y: number): number {
  if (fn === 'mse') return (yhat - y) ** 2;
  const p = Math.min(1 - 1e-7, Math.max(1e-7, yhat));
  return -(y * Math.log(p) + (1 - y) * Math.log(1 - p));
}

export interface Metrics {
  loss: number;
  /** Classificação: acerto com limiar 0,5; regressão: null */
  accuracy: number | null;
  /** Regressão: coeficiente de determinação */
  r2: number | null;
}

export function evaluate(net: Mlp, xs: readonly (readonly number[])[], ys: readonly number[], classification: boolean): Metrics {
  if (!xs.length) return { loss: 0, accuracy: null, r2: null };
  let loss = 0;
  let hits = 0;
  const preds = xs.map((x) => net.predict(x));
  preds.forEach((p, i) => {
    loss += lossOf(net.config.loss, p, ys[i]);
    if ((p >= 0.5 ? 1 : 0) === ys[i]) hits++;
  });
  let r2: number | null = null;
  if (!classification) {
    const mean = ys.reduce((s, y) => s + y, 0) / ys.length;
    const ssTot = ys.reduce((s, y) => s + (y - mean) ** 2, 0);
    const ssRes = preds.reduce((s, p, i) => s + (ys[i] - p) ** 2, 0);
    r2 = ssTot ? 1 - ssRes / ssTot : 0;
  }
  return { loss: loss / xs.length, accuracy: classification ? hits / xs.length : null, r2 };
}
