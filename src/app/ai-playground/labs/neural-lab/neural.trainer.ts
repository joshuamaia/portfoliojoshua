import { Dataset, Point } from '../../core/nn/datasets';
import { Metrics, Mlp, NetworkConfig, evaluate } from '../../core/nn/mlp';
import { rng } from '../../core/sampling';

export interface EpochRecord {
  epoch: number;
  train: Metrics;
  validation: Metrics;
}

/** Domínio fixo dos gráficos e da fronteira de decisão */
export const DOMAIN = { min: -1.2, max: 1.2 } as const;

// #region snippet:trainer
/**
 * Treino por épocas: embaralha (com semente) o conjunto de treino, percorre em lotes, chama trainBatch
 * (backpropagation real) e mede perda e acurácia/R² em treino e validação ao fim de cada época.
 */
export class Trainer {
  readonly net: Mlp;
  readonly history: EpochRecord[] = [];
  epoch = 0;
  /** Média de |Δw| por camada no último passo (efeito do gradiente × taxa de aprendizado) */
  lastUpdate: number[] = [];
  private readonly random: () => number;

  constructor(
    readonly config: NetworkConfig,
    readonly data: Dataset,
  ) {
    this.net = new Mlp(config);
    this.random = rng(config.seed + 1);
    this.record();
  }

  runEpoch(): EpochRecord {
    const order = this.data.train.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const before = this.net.weights.map((l) => l.map((r) => [...r]));
    const size = this.config.batchSize;
    for (let s = 0; s < order.length; s += size) {
      const batch = order.slice(s, s + size).map((i) => this.data.train[i]);
      this.net.trainBatch(
        batch.map((p) => p.x),
        batch.map((p) => p.y),
      );
    }
    this.lastUpdate = this.net.weights.map((l, li) => {
      let sum = 0;
      let n = 0;
      l.forEach((row, j) => row.forEach((w, i) => ((sum += Math.abs(w - before[li][j][i])), n++)));
      return n ? sum / n : 0;
    });
    this.epoch++;
    return this.record();
  }

  private record(): EpochRecord {
    const m = (pts: Point[]) => evaluate(this.net, pts.map((p) => p.x), pts.map((p) => p.y), this.data.classification);
    const rec = { epoch: this.epoch, train: m(this.data.train), validation: m(this.data.validation) };
    this.history.push(rec);
    return rec;
  }
}
// #endregion

/** Grade de previsões para a fronteira de decisão (classificação) */
export function predictionGrid(net: Mlp, cells: number): number[][] {
  const step = (DOMAIN.max - DOMAIN.min) / cells;
  return Array.from({ length: cells }, (_, r) => Array.from({ length: cells }, (_, c) => net.predict([DOMAIN.min + (c + 0.5) * step, DOMAIN.max - (r + 0.5) * step])));
}

/** Reduz uma série longa para no máximo `max` pontos (para o gráfico), mantendo o último */
export function downsample<T>(items: readonly T[], max: number): T[] {
  if (items.length <= max) return [...items];
  const step = items.length / max;
  const out = Array.from({ length: max - 1 }, (_, i) => items[Math.floor(i * step)]);
  out.push(items[items.length - 1]);
  return out;
}

/** Diagnóstico simples e documentado: compara perdas de treino e validação */
export function fitDiagnosis(history: readonly EpochRecord[]): 'early' | 'underfit' | 'overfit' | 'gap' | 'good' {
  if (history.length < 30) return 'early';
  const last = history[history.length - 1];
  const best = Math.min(...history.map((h) => h.validation.loss));
  if (last.validation.loss > best * 1.25 && last.train.loss < last.validation.loss * 0.6) return 'overfit';
  const acc = last.validation.accuracy;
  if ((acc !== null && acc < 0.8) || (last.validation.r2 !== null && last.validation.r2 < 0.6)) return 'underfit';
  const accGap = (last.train.accuracy ?? 0) - (last.validation.accuracy ?? 0);
  const r2Gap = (last.train.r2 ?? 0) - (last.validation.r2 ?? 0);
  if (accGap > 0.08 || r2Gap > 0.1) return 'gap';
  return 'good';
}
