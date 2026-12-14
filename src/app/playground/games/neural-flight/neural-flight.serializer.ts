import { ARCHITECTURE, EvolutionConfig, PARAMETER_COUNT, isValidConfig } from './neural-flight.config';
import { NeuralNetwork } from './neural-flight.network';

export const FORMAT = 'neural-flight-network';
export const FORMAT_VERSION = 1;
/** Tamanho máximo aceito na importação (bytes) */
export const MAX_FILE_SIZE = 100 * 1024;
/** Maior valor absoluto aceito em um peso importado */
export const MAX_ABS_WEIGHT = 1000;

export interface NetworkFile {
  format: typeof FORMAT;
  version: typeof FORMAT_VERSION;
  architecture: { layers: number[]; activations: string[] };
  weights: number[][];
  biases: number[][];
  config: EvolutionConfig;
  fitness: number;
  score: number;
  generation: number;
  seed: number;
  date: string;
}

export type ImportError = 'size' | 'json' | 'format' | 'version' | 'architecture' | 'dimensions' | 'values' | 'metadata';

export type ImportResult = { ok: true; file: NetworkFile; network: NeuralNetwork } | { ok: false; error: ImportError };

const ACTIVATIONS = ['tanh', 'sigmoid'];

export function toFile(network: NeuralNetwork, meta: { config: EvolutionConfig; fitness: number; score: number; generation: number; date: Date }): NetworkFile {
  const { weights, biases } = network.serialize();
  return {
    format: FORMAT,
    version: FORMAT_VERSION,
    architecture: { layers: [...ARCHITECTURE], activations: [...ACTIVATIONS] },
    weights,
    biases,
    config: { ...meta.config },
    fitness: meta.fitness,
    score: meta.score,
    generation: meta.generation,
    seed: meta.config.seed,
    date: meta.date.toISOString(),
  };
}

const isFiniteNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isNumberArray = (v: unknown, length: number) => Array.isArray(v) && v.length === length;

// #region snippet:import-validation
/**
 * Importação segura: o texto é tratado só como dados (JSON.parse, nunca eval).
 * Verifica tamanho, formato, versão, arquitetura, dimensões, total de parâmetros,
 * tipos, valores finitos e metadados antes de criar a rede.
 */
export function parseNetworkFile(text: string): ImportResult {
  if (new Blob([text]).size > MAX_FILE_SIZE) return { ok: false, error: 'size' };
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'json' };
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return { ok: false, error: 'format' };
  const file = data as Record<string, unknown>;
  if (file['format'] !== FORMAT) return { ok: false, error: 'format' };
  if (file['version'] !== FORMAT_VERSION) return { ok: false, error: 'version' };

  const architecture = file['architecture'] as { layers?: unknown; activations?: unknown } | undefined;
  if (
    !architecture ||
    JSON.stringify(architecture.layers) !== JSON.stringify(ARCHITECTURE) ||
    JSON.stringify(architecture.activations) !== JSON.stringify(ACTIVATIONS)
  ) {
    return { ok: false, error: 'architecture' };
  }

  const [inputs, hidden, outputs] = ARCHITECTURE;
  const weights = file['weights'] as unknown[];
  const biases = file['biases'] as unknown[];
  if (
    !isNumberArray(weights, 2) ||
    !isNumberArray(biases, 2) ||
    !isNumberArray(weights[0], inputs * hidden) ||
    !isNumberArray(weights[1], hidden * outputs) ||
    !isNumberArray(biases[0], hidden) ||
    !isNumberArray(biases[1], outputs)
  ) {
    return { ok: false, error: 'dimensions' };
  }
  const values = [...(weights as unknown[][]).flat(), ...(biases as unknown[][]).flat()];
  if (values.length !== PARAMETER_COUNT) return { ok: false, error: 'dimensions' };
  if (!values.every((v) => isFiniteNumber(v) && Math.abs(v) <= MAX_ABS_WEIGHT)) return { ok: false, error: 'values' };

  const metadataOk =
    isValidConfig(file['config']) &&
    isFiniteNumber(file['fitness']) &&
    isFiniteNumber(file['score']) &&
    Number.isInteger(file['generation']) &&
    (file['generation'] as number) >= 0 &&
    Number.isInteger(file['seed']) &&
    typeof file['date'] === 'string' &&
    !Number.isNaN(Date.parse(file['date'] as string));
  if (!metadataOk) return { ok: false, error: 'metadata' };

  const network = NeuralNetwork.deserialize({ weights: weights as number[][], biases: biases as number[][] });
  return { ok: true, file: file as unknown as NetworkFile, network };
}
// #endregion
