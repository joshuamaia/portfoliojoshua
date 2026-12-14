import { ARCHITECTURE, FLAP_THRESHOLD, PARAMETER_COUNT } from './neural-flight.config';

/** Fonte de aleatoriedade (fluxo da evolução) */
export type Random = () => number;

// #region snippet:matrix
/**
 * Multiplicação matriz × vetor com viés: out = W · x + b.
 * W fica em um Float64Array linearizado por linhas (rows × cols), sem alocação por chamada.
 */
export function matVecAdd(weights: Float64Array, offset: number, rows: number, cols: number, input: ArrayLike<number>, bias: Float64Array, biasOffset: number, out: Float64Array): Float64Array {
  for (let r = 0; r < rows; r++) {
    let sum = bias[biasOffset + r];
    const row = offset + r * cols;
    for (let c = 0; c < cols; c++) sum += weights[row + c] * input[c];
    out[r] = sum;
  }
  return out;
}

export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
// #endregion

/**
 * Layout do genoma (57 números): pesos da camada oculta (8 × 5), vieses ocultos (8),
 * pesos da saída (1 × 8) e viés da saída (1). O genoma é a própria rede: o algoritmo
 * genético opera sobre este vetor, sem retropropagação.
 */
const [INPUTS, HIDDEN, OUTPUTS] = ARCHITECTURE;
export const LAYOUT = {
  w1: 0,
  b1: INPUTS * HIDDEN,
  w2: INPUTS * HIDDEN + HIDDEN,
  b2: INPUTS * HIDDEN + HIDDEN + HIDDEN * OUTPUTS,
} as const;

// #region snippet:network
export class NeuralNetwork {
  /** Ativações da última avaliação (para a visualização ao vivo) */
  readonly hidden = new Float64Array(HIDDEN);
  readonly output = new Float64Array(OUTPUTS);

  constructor(readonly genome: Float64Array) {
    if (genome.length !== PARAMETER_COUNT) throw new Error(`Genoma com ${genome.length} parâmetros (esperado ${PARAMETER_COUNT})`);
  }

  /** Inicialização de Xavier/Glorot uniforme: U(−√(6/(n_in+n_out)), +√(6/(n_in+n_out))); vieses em zero */
  static random(random: Random): NeuralNetwork {
    const genome = new Float64Array(PARAMETER_COUNT);
    const limit1 = Math.sqrt(6 / (INPUTS + HIDDEN));
    const limit2 = Math.sqrt(6 / (HIDDEN + OUTPUTS));
    for (let i = LAYOUT.w1; i < LAYOUT.b1; i++) genome[i] = (random() * 2 - 1) * limit1;
    for (let i = LAYOUT.w2; i < LAYOUT.b2; i++) genome[i] = (random() * 2 - 1) * limit2;
    return new NeuralNetwork(genome);
  }

  /** Propagação: tanh na camada oculta, sigmoide na saída */
  forward(input: ArrayLike<number>): number {
    const g = this.genome;
    matVecAdd(g, LAYOUT.w1, HIDDEN, INPUTS, input, g, LAYOUT.b1, this.hidden);
    for (let i = 0; i < HIDDEN; i++) this.hidden[i] = Math.tanh(this.hidden[i]);
    matVecAdd(g, LAYOUT.w2, OUTPUTS, HIDDEN, this.hidden, g, LAYOUT.b2, this.output);
    this.output[0] = sigmoid(this.output[0]);
    return this.output[0];
  }

  /** Decisão: impulso quando a saída passa do limiar */
  decide(input: ArrayLike<number>): boolean {
    return this.forward(input) > FLAP_THRESHOLD;
  }

  clone(): NeuralNetwork {
    return new NeuralNetwork(new Float64Array(this.genome));
  }

  /** Pesos e vieses por camada, como arrays simples (formato de exportação) */
  serialize(): { weights: number[][]; biases: number[][] } {
    const g = Array.from(this.genome);
    return {
      weights: [g.slice(LAYOUT.w1, LAYOUT.b1), g.slice(LAYOUT.w2, LAYOUT.b2)],
      biases: [g.slice(LAYOUT.b1, LAYOUT.w2), g.slice(LAYOUT.b2)],
    };
  }

  static deserialize(data: { weights: number[][]; biases: number[][] }): NeuralNetwork {
    const genome = new Float64Array(PARAMETER_COUNT);
    genome.set(data.weights[0], LAYOUT.w1);
    genome.set(data.biases[0], LAYOUT.b1);
    genome.set(data.weights[1], LAYOUT.w2);
    genome.set(data.biases[1], LAYOUT.b2);
    return new NeuralNetwork(genome);
  }
}
// #endregion

/** Peso da ligação entrada i → oculto h, e oculto h → saída (para desenhar a rede) */
export const weightInputHidden = (genome: Float64Array, h: number, i: number) => genome[LAYOUT.w1 + h * INPUTS + i];
export const weightHiddenOutput = (genome: Float64Array, h: number) => genome[LAYOUT.w2 + h];
